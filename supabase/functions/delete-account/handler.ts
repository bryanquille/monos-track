export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const RECEIPTS_BUCKET = 'receipts'
const REMOVE_BATCH_SIZE = 100
const DEFAULT_API_KEY_NAME = 'default'
const DELETE_ACCOUNT_PHRASE_PREFIX = 'ELIMINAR MI CUENTA'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

export const parseApiKeys = (raw: string | undefined): Record<string, unknown> => {
  if (!raw) return {}

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as Record<string, unknown>
  } catch {
    return {}
  }
}

type EnvReader = (name: string) => string | undefined

export type SupabaseClientOptions = {
  global?: { headers?: Record<string, string> }
  auth?: { autoRefreshToken?: boolean; persistSession?: boolean }
}

type StorageError = { message?: string } | null

type UserAuthClient = {
  auth: {
    getUser: () => Promise<{
      data: { user: { id: string; email?: string | null } | null } | null
      error: unknown
    }>
  }
}

type AdminClient = {
  auth: {
    admin: {
      deleteUser: (id: string) => Promise<{ error: StorageError }>
    }
  }
  storage: {
    from: (bucket: string) => {
      list: (
        path: string,
        options: { limit: number; offset: number },
      ) => Promise<{ data: Array<{ name: string }> | null; error: StorageError }>
      remove: (paths: string[]) => Promise<{ error: StorageError }>
    }
  }
}

export interface DeleteAccountDeps {
  getEnv: EnvReader
  createClient: (url: string, key: string, options?: SupabaseClientOptions) => unknown
  logError?: (message: string) => void
  logWarn?: (message: string) => void
}

const errorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string') return message
  }

  return String(error)
}

const readApiKey = (
  getEnv: EnvReader,
  jsonVar: 'SUPABASE_PUBLISHABLE_KEYS' | 'SUPABASE_SECRET_KEYS',
  legacyVar: 'SUPABASE_ANON_KEY' | 'SUPABASE_SERVICE_ROLE_KEY',
  logWarn: (message: string) => void,
): string | undefined => {
  const key = parseApiKeys(getEnv(jsonVar))[DEFAULT_API_KEY_NAME]

  if (typeof key === 'string' && key.length > 0) return key

  const legacyKey = getEnv(legacyVar)
  if (legacyKey) {
    logWarn(`Usando ${legacyVar} legacy: falta ${jsonVar}.${DEFAULT_API_KEY_NAME}`)
  }

  return legacyKey
}

const removeUserReceipts = async (
  admin: AdminClient,
  userId: string,
  logError: (message: string) => void,
): Promise<boolean> => {
  const paths: string[] = []
  const limit = 100
  let offset = 0

  while (true) {
    const { data: objects, error: listError } = await admin.storage
      .from(RECEIPTS_BUCKET)
      .list(userId, { limit, offset })

    if (listError) {
      logError(`No se pudieron listar los recibos del usuario: ${errorMessage(listError)}`)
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
      logError(`No se pudieron borrar los recibos del usuario: ${errorMessage(removeError)}`)
      return false
    }
  }

  return true
}

export const createDeleteAccountHandler =
  ({
    getEnv,
    createClient,
    logError = (message) => console.error(message),
    logWarn = (message) => console.warn(message),
  }: DeleteAccountDeps) =>
  async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') {
      return new Response('ok', { headers: corsHeaders })
    }

    if (req.method !== 'POST') {
      return json({ error: 'Método no permitido' }, 405)
    }

    const supabaseUrl = getEnv('SUPABASE_URL')
    const publishableKey = readApiKey(
      getEnv,
      'SUPABASE_PUBLISHABLE_KEYS',
      'SUPABASE_ANON_KEY',
      logWarn,
    )
    const secretKey = readApiKey(
      getEnv,
      'SUPABASE_SECRET_KEYS',
      'SUPABASE_SERVICE_ROLE_KEY',
      logWarn,
    )

    if (!supabaseUrl || !publishableKey || !secretKey) {
      return json({ error: 'Configuración incompleta' }, 500)
    }

    const authHeader = req.headers.get('Authorization')

    if (!authHeader) {
      return json({ error: 'No autorizado' }, 401)
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
    }) as UserAuthClient

    const { data, error: userError } = await userClient.auth.getUser()
    const user = data?.user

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

    const expectedPhrase = `${DELETE_ACCOUNT_PHRASE_PREFIX} ${user.email}`

    if (typeof confirmation !== 'string' || confirmation.trim() !== expectedPhrase) {
      return json({ error: 'Frase de confirmación inválida' }, 400)
    }

    const admin = createClient(supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }) as AdminClient

    // 1. Borrar la cuenta de autenticación. Las filas de movements y
    // user_categories se eliminan en cascada, así que este paso es el punto
    // de no retorno: si falla, no se borró nada y el cliente puede reintentar.
    const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id)

    if (deleteUserError) {
      logError(`No se pudo eliminar la cuenta: ${errorMessage(deleteUserError)}`)
      return json({ error: 'No se pudo eliminar la cuenta' }, 500)
    }

    // 2. Limpiar los recibos después de borrar la cuenta. Es best-effort:
    // la cuenta ya no existe y los archivos son privados e inaccesibles, así
    // que un fallo aquí no debe convertir una eliminación exitosa en un error.
    const storageCleanup = await removeUserReceipts(admin, user.id, logError)

    return json({ ok: true, storageCleanup })
  }
