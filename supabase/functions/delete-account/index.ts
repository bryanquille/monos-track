import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const RECEIPTS_BUCKET = 'receipts'
const REMOVE_BATCH_SIZE = 100
const DEFAULT_API_KEY_NAME = 'default'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

// Supabase inyecta las nuevas API keys como un objeto JSON por nombre:
// { "default": "..." }. Se prioriza la key nueva y se usa la legacy como
// fallback temporal mientras se desactivan las claves antiguas.
const parseApiKeys = (raw: string | undefined): Record<string, unknown> => {
  if (!raw) return {}

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as Record<string, unknown>
  } catch {
    return {}
  }
}

const readApiKey = (
  jsonVar: 'SUPABASE_PUBLISHABLE_KEYS' | 'SUPABASE_SECRET_KEYS',
  legacyVar: 'SUPABASE_ANON_KEY' | 'SUPABASE_SERVICE_ROLE_KEY',
): string | undefined => {
  const key = parseApiKeys(Deno.env.get(jsonVar))[DEFAULT_API_KEY_NAME]

  if (typeof key === 'string' && key.length > 0) return key

  const legacyKey = Deno.env.get(legacyVar)
  if (legacyKey) {
    console.warn(`Usando ${legacyVar} legacy: falta ${jsonVar}.${DEFAULT_API_KEY_NAME}`)
  }

  return legacyKey
}

const removeUserReceipts = async (
  admin: ReturnType<typeof createClient>,
  userId: string,
): Promise<boolean> => {
  const paths: string[] = []
  const limit = 100
  let offset = 0

  while (true) {
    const { data: objects, error: listError } = await admin.storage
      .from(RECEIPTS_BUCKET)
      .list(userId, { limit, offset })

    if (listError) {
      console.error('No se pudieron listar los recibos del usuario:', listError.message)
      return false
    }

    if (!objects || objects.length === 0) break

    paths.push(...objects.map((object) => `${userId}/${object.name}`))

    if (objects.length < limit) break
    offset += limit
  }

  for (let index = 0; index < paths.length; index += REMOVE_BATCH_SIZE) {
    const batch = paths.slice(index, index + REMOVE_BATCH_SIZE)
    const { error: removeError } = await admin.storage.from(RECEIPTS_BUCKET).remove(batch)

    if (removeError) {
      console.error('No se pudieron borrar los recibos del usuario:', removeError.message)
      return false
    }
  }

  return true
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return json({ error: 'Método no permitido' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const publishableKey = readApiKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY')
  const secretKey = readApiKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !publishableKey || !secretKey) {
    return json({ error: 'Configuración incompleta' }, 500)
  }

  const authHeader = req.headers.get('Authorization')

  if (!authHeader) {
    return json({ error: 'No autorizado' }, 401)
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: authHeader } },
  })

  const {
    data: { user },
    error: userError,
  } = await userClient.auth.getUser()

  if (userError || !user?.email) {
    return json({ error: 'No autorizado' }, 401)
  }

  let confirmation: unknown

  try {
    const body = await req.json()
    confirmation = body?.confirmation
  } catch {
    return json({ error: 'Solicitud inválida' }, 400)
  }

  const expectedPhrase = `ELIMINAR MI CUENTA ${user.email}`

  if (typeof confirmation !== 'string' || confirmation.trim() !== expectedPhrase) {
    return json({ error: 'Frase de confirmación inválida' }, 400)
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  // 1. Borrar la cuenta de autenticación. Las filas de movements y
  // user_categories se eliminan en cascada, así que este paso es el punto
  // de no retorno: si falla, no se borró nada y el cliente puede reintentar.
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id)

  if (deleteUserError) {
    console.error('No se pudo eliminar la cuenta:', deleteUserError.message)
    return json({ error: 'No se pudo eliminar la cuenta' }, 500)
  }

  // 2. Limpiar los recibos después de borrar la cuenta. Es best-effort:
  // la cuenta ya no existe y los archivos son privados e inaccesibles, así
  // que un fallo aquí no debe convertir una eliminación exitosa en un error.
  const storageCleanup = await removeUserReceipts(admin, user.id)

  return json({ ok: true, storageCleanup })
})
