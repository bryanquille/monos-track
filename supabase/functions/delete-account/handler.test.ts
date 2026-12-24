import { describe, expect, it, vi } from 'vitest'
import { createDeleteAccountHandler, parseApiKeys } from './handler'

const BASE_ENV: Record<string, string> = {
  SUPABASE_URL: 'http://127.0.0.1:54321',
  SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: 'publishable-key' }),
  SUPABASE_SECRET_KEYS: JSON.stringify({ default: 'secret-key' }),
}

const USER = { id: 'user-1', email: 'demo@monos-track.dev' }
const VALID_CONFIRMATION = `ELIMINAR MI CUENTA ${USER.email}`

type GetUserResult = {
  data: { user: { id: string; email?: string | null } | null } | null
  error: unknown
}

type StorageListResult = {
  data: Array<{ name: string }> | null
  error: { message?: string } | null
}

type SetupOptions = {
  env?: Record<string, string | undefined>
  getUser?: () => Promise<GetUserResult>
  deleteUser?: (id: string) => Promise<{ error: { message?: string } | null }>
  list?: (path: string, options: { limit: number; offset: number }) => Promise<StorageListResult>
  remove?: (paths: string[]) => Promise<{ error: { message?: string } | null }>
}

const readDefaultKey = (raw: string | undefined) => {
  try {
    const parsed = JSON.parse(raw ?? '{}') as { default?: string }
    return parsed.default
  } catch {
    return undefined
  }
}

const setup = (options: SetupOptions = {}) => {
  const env = { ...BASE_ENV, ...options.env }
  const publishableKey = readDefaultKey(env.SUPABASE_PUBLISHABLE_KEYS) ?? env.SUPABASE_ANON_KEY
  const secretKey = readDefaultKey(env.SUPABASE_SECRET_KEYS) ?? env.SUPABASE_SERVICE_ROLE_KEY

  const getUser = vi.fn(options.getUser ?? (async () => ({ data: { user: USER }, error: null })))
  const deleteUser = vi.fn(options.deleteUser ?? (async () => ({ error: null })))
  const list = vi.fn(options.list ?? (async () => ({ data: [], error: null })))
  const remove = vi.fn(options.remove ?? (async () => ({ error: null })))
  const from = vi.fn(() => ({ list, remove }))

  const userClient = { auth: { getUser } }
  const adminClient = { auth: { admin: { deleteUser } }, storage: { from } }

  const createClient = vi.fn((...args: unknown[]) => {
    const key = args[1]

    if (key === secretKey) return adminClient
    if (key === publishableKey) return userClient
    throw new Error(`Unexpected API key: ${String(key)}`)
  })

  const logError = vi.fn()
  const logWarn = vi.fn()
  const handler = createDeleteAccountHandler({
    getEnv: (name) => env[name],
    createClient,
    logError,
    logWarn,
  })

  return { handler, env, createClient, getUser, deleteUser, list, remove, from, logError, logWarn }
}

const makeRequest = (
  overrides: { method?: string; body?: unknown; rawBody?: string; auth?: string | null } = {},
) => {
  const method = overrides.method ?? 'POST'
  const auth = overrides.auth === undefined ? 'Bearer token' : overrides.auth
  const headers = new Headers()

  if (auth) headers.set('Authorization', auth)

  let body: string | undefined

  if (overrides.rawBody !== undefined) {
    body = overrides.rawBody
    headers.set('Content-Type', 'application/json')
  } else if (overrides.body !== undefined) {
    body = JSON.stringify(overrides.body)
    headers.set('Content-Type', 'application/json')
  }

  return new Request('http://localhost/functions/v1/delete-account', {
    method,
    headers,
    body,
  })
}

describe('parseApiKeys', () => {
  it('devuelve un objeto vacío para entradas inválidas', () => {
    expect(parseApiKeys(undefined)).toEqual({})
    expect(parseApiKeys('')).toEqual({})
    expect(parseApiKeys('no-json')).toEqual({})
    expect(parseApiKeys('[]')).toEqual({})
    expect(parseApiKeys('"texto"')).toEqual({})
    expect(parseApiKeys('null')).toEqual({})
  })

  it('parsea un objeto JSON de claves', () => {
    expect(parseApiKeys('{"default":"key"}')).toEqual({ default: 'key' })
  })
})

describe('delete-account handler', () => {
  it('responde ok a OPTIONS con cabeceras CORS', async () => {
    const { handler, createClient } = setup()

    const response = await handler(makeRequest({ method: 'OPTIONS' }))

    expect(response.status).toBe(200)
    expect(await response.text()).toBe('ok')
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(response.headers.get('Access-Control-Allow-Methods')).toBe('POST, OPTIONS')
    expect(createClient).not.toHaveBeenCalled()
  })

  it('rechaza métodos distintos de POST', async () => {
    const { handler, createClient } = setup()

    const response = await handler(makeRequest({ method: 'GET' }))

    expect(response.status).toBe(405)
    expect(await response.json()).toEqual({ error: 'Método no permitido' })
    expect(response.headers.get('Content-Type')).toBe('application/json')
    expect(createClient).not.toHaveBeenCalled()
  })

  it.each([
    ['SUPABASE_URL', { SUPABASE_URL: undefined }],
    ['la publishable key', { SUPABASE_PUBLISHABLE_KEYS: undefined }],
    ['la secret key', { SUPABASE_SECRET_KEYS: undefined }],
  ])('responde 500 si falta %s', async (_label, envOverride) => {
    const { handler, createClient } = setup({ env: envOverride })

    const response = await handler(makeRequest())

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: 'Configuración incompleta' })
    expect(createClient).not.toHaveBeenCalled()
  })

  it('responde 401 si falta la cabecera Authorization', async () => {
    const { handler, createClient } = setup()

    const response = await handler(makeRequest({ auth: null }))

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'No autorizado' })
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(createClient).not.toHaveBeenCalled()
  })

  it.each([
    ['error de Auth', async () => ({ data: { user: null }, error: { message: 'token inválido' } })],
    [
      'usuario sin email',
      async () => ({ data: { user: { id: 'user-1', email: null } }, error: null }),
    ],
    ['sin usuario', async () => ({ data: { user: null }, error: null })],
    ['data nula', async () => ({ data: null, error: null })],
  ])('responde 401 con %s', async (_label, getUser) => {
    const { handler, createClient, deleteUser } = setup({ getUser })

    const response = await handler(makeRequest())

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'No autorizado' })
    expect(createClient).toHaveBeenCalledWith(BASE_ENV.SUPABASE_URL, 'publishable-key', {
      global: { headers: { Authorization: 'Bearer token' } },
    })
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it('responde 400 si el cuerpo no es JSON', async () => {
    const { handler, deleteUser } = setup()

    const response = await handler(makeRequest({ rawBody: '{' }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Solicitud inválida' })
    expect(deleteUser).not.toHaveBeenCalled()
  })

  it.each([
    ['sin frase', {}],
    ['frase vacía', { confirmation: '' }],
    ['frase de otro email', { confirmation: 'ELIMINAR MI CUENTA otro@email.com' }],
    ['frase no textual', { confirmation: 123 }],
  ])('responde 400 y no borra nada con %s', async (_label, body) => {
    const { handler, deleteUser, list, remove } = setup()

    const response = await handler(makeRequest({ body }))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Frase de confirmación inválida' })
    expect(deleteUser).not.toHaveBeenCalled()
    expect(list).not.toHaveBeenCalled()
    expect(remove).not.toHaveBeenCalled()
  })

  it('acepta la frase con espacios alrededor', async () => {
    const { handler, deleteUser } = setup()

    const response = await handler(
      makeRequest({ body: { confirmation: `  ${VALID_CONFIRMATION}  ` } }),
    )

    expect(response.status).toBe(200)
    expect(deleteUser).toHaveBeenCalledWith(USER.id)
  })

  it('responde 500 si falla el borrado de la cuenta y no toca Storage', async () => {
    const { handler, logError, list, remove } = setup({
      deleteUser: async () => ({ error: { message: 'fallo de auth' } }),
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: 'No se pudo eliminar la cuenta' })
    expect(logError).toHaveBeenCalledWith('No se pudo eliminar la cuenta: fallo de auth')
    expect(list).not.toHaveBeenCalled()
    expect(remove).not.toHaveBeenCalled()
  })

  it('elimina la cuenta, limpia los recibos y responde ok', async () => {
    const { handler, createClient, deleteUser, from, list, remove, logError } = setup({
      list: async () => ({
        data: [{ name: 'recibo-1.png' }, { name: 'recibo-2.webp' }],
        error: null,
      }),
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, storageCleanup: true })
    expect(createClient).toHaveBeenNthCalledWith(1, BASE_ENV.SUPABASE_URL, 'publishable-key', {
      global: { headers: { Authorization: 'Bearer token' } },
    })
    expect(createClient).toHaveBeenNthCalledWith(2, BASE_ENV.SUPABASE_URL, 'secret-key', {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    expect(deleteUser).toHaveBeenCalledWith(USER.id)
    expect(from).toHaveBeenCalledWith('receipts')
    expect(list).toHaveBeenCalledWith(USER.id, { limit: 100, offset: 0 })
    expect(remove).toHaveBeenCalledWith([`${USER.id}/recibo-1.png`, `${USER.id}/recibo-2.webp`])
    expect(logError).not.toHaveBeenCalled()
  })

  it('no llama a remove si el usuario no tiene recibos', async () => {
    const { handler, list, remove } = setup()

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(await response.json()).toEqual({ ok: true, storageCleanup: true })
    expect(list).toHaveBeenCalledTimes(1)
    expect(remove).not.toHaveBeenCalled()
  })

  it('pagina los recibos y los borra en lotes de 100', async () => {
    const { handler, list, remove } = setup({
      list: async (_path, { offset }) => ({
        data: Array.from({ length: offset === 0 ? 100 : 50 }, (_, index) => ({
          name: `recibo-${offset + index}.png`,
        })),
        error: null,
      }),
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(await response.json()).toEqual({ ok: true, storageCleanup: true })
    expect(list).toHaveBeenNthCalledWith(1, USER.id, { limit: 100, offset: 0 })
    expect(list).toHaveBeenNthCalledWith(2, USER.id, { limit: 100, offset: 100 })
    expect(list).toHaveBeenCalledTimes(2)
    expect(remove).toHaveBeenCalledTimes(2)
    expect(remove.mock.calls[0][0]).toHaveLength(100)
    expect(remove.mock.calls[0][0][0]).toBe(`${USER.id}/recibo-0.png`)
    expect(remove.mock.calls[0][0][99]).toBe(`${USER.id}/recibo-99.png`)
    expect(remove.mock.calls[1][0]).toHaveLength(50)
    expect(remove.mock.calls[1][0][0]).toBe(`${USER.id}/recibo-100.png`)
  })

  it('responde ok con storageCleanup false si falla el listado de recibos', async () => {
    const { handler, logError, remove } = setup({
      list: async () => ({ data: null, error: { message: 'storage caído' } }),
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, storageCleanup: false })
    expect(logError).toHaveBeenCalledWith(
      'No se pudieron listar los recibos del usuario: storage caído',
    )
    expect(remove).not.toHaveBeenCalled()
  })

  it('responde ok con storageCleanup false si falla el borrado de recibos', async () => {
    const { handler, logError } = setup({
      list: async () => ({ data: [{ name: 'a.png' }], error: null }),
      remove: async () => ({ error: { message: 'permiso denegado' } }),
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true, storageCleanup: false })
    expect(logError).toHaveBeenCalledWith(
      'No se pudieron borrar los recibos del usuario: permiso denegado',
    )
  })

  it('usa las API keys legacy como fallback y avisa por consola', async () => {
    const { handler, createClient, logWarn } = setup({
      env: {
        SUPABASE_PUBLISHABLE_KEYS: undefined,
        SUPABASE_SECRET_KEYS: undefined,
        SUPABASE_ANON_KEY: 'legacy-anon',
        SUPABASE_SERVICE_ROLE_KEY: 'legacy-service',
      },
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(200)
    expect(createClient).toHaveBeenNthCalledWith(1, BASE_ENV.SUPABASE_URL, 'legacy-anon', {
      global: { headers: { Authorization: 'Bearer token' } },
    })
    expect(createClient).toHaveBeenNthCalledWith(2, BASE_ENV.SUPABASE_URL, 'legacy-service', {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    expect(logWarn).toHaveBeenCalledWith(
      'Usando SUPABASE_ANON_KEY legacy: falta SUPABASE_PUBLISHABLE_KEYS.default',
    )
    expect(logWarn).toHaveBeenCalledWith(
      'Usando SUPABASE_SERVICE_ROLE_KEY legacy: falta SUPABASE_SECRET_KEYS.default',
    )
  })

  it('prioriza las API keys nuevas sobre las legacy si ambas existen', async () => {
    const { handler, createClient, logWarn } = setup({
      env: {
        SUPABASE_ANON_KEY: 'legacy-anon',
        SUPABASE_SERVICE_ROLE_KEY: 'legacy-service',
      },
    })

    const response = await handler(makeRequest({ body: { confirmation: VALID_CONFIRMATION } }))

    expect(response.status).toBe(200)
    expect(createClient).toHaveBeenNthCalledWith(1, BASE_ENV.SUPABASE_URL, 'publishable-key', {
      global: { headers: { Authorization: 'Bearer token' } },
    })
    expect(createClient).toHaveBeenNthCalledWith(2, BASE_ENV.SUPABASE_URL, 'secret-key', {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    expect(logWarn).not.toHaveBeenCalled()
  })
})
