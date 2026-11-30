import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return json({ error: 'Método no permitido' }, 405)
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ error: 'Configuración incompleta' }, 500)
  }

  const authHeader = req.headers.get('Authorization')

  if (!authHeader) {
    return json({ error: 'No autorizado' }, 401)
  }

  const userClient = createClient(supabaseUrl, anonKey, {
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

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  // 1. Borrar los recibos del usuario en Storage.
  const bucket = 'receipts'
  const paths: string[] = []
  const limit = 100
  let offset = 0

  while (true) {
    const { data: objects, error: listError } = await admin.storage
      .from(bucket)
      .list(user.id, { limit, offset })

    if (listError) {
      return json({ error: 'No se pudieron borrar los recibos' }, 500)
    }

    if (!objects || objects.length === 0) break

    paths.push(...objects.map((object) => `${user.id}/${object.name}`))

    if (objects.length < limit) break
    offset += limit
  }

  if (paths.length > 0) {
    const { error: removeError } = await admin.storage.from(bucket).remove(paths)

    if (removeError) {
      return json({ error: 'No se pudieron borrar los recibos' }, 500)
    }
  }

  // 2. Borrar movimientos.
  const { error: movementsError } = await admin
    .from('movements')
    .delete()
    .eq('user_id', user.id)

  if (movementsError) {
    return json({ error: 'No se pudieron borrar los movimientos' }, 500)
  }

  // 3. Borrar categorías personalizadas.
  const { error: categoriesError } = await admin
    .from('user_categories')
    .delete()
    .eq('user_id', user.id)

  if (categoriesError) {
    return json({ error: 'No se pudieron borrar las categorías' }, 500)
  }

  // 4. Borrar la cuenta de autenticación.
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id)

  if (deleteUserError) {
    return json({ error: 'No se pudo eliminar la cuenta' }, 500)
  }

  return json({ ok: true })
})
