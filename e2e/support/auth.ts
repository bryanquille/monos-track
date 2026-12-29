import { randomUUID } from 'node:crypto'
import { expect, type APIRequestContext, type Page } from '@playwright/test'
import { waitForPath } from './navigation'
import { getStackEnv } from './stack-env'

export interface TestCredentials {
  email: string
  password: string
}

export interface TestUser extends TestCredentials {
  firstName: string
  lastName: string
}

export const DEFAULT_TEST_PASSWORD = 'E2ePassword123!'

/** Usuario fijo creado por `supabase/seed.e2e.sql`. */
export const SEED_USER = {
  email: 'e2e@monos-track.test',
  password: DEFAULT_TEST_PASSWORD,
  firstName: 'E2E',
  lastName: 'Test',
} as const satisfies TestUser

/**
 * Crea un usuario desechable mediante el signup del Supabase local
 * (confirmaciones desactivadas en `supabase/config.jsonc`).
 */
export async function createDisposableUser(
  request: APIRequestContext,
  overrides: Partial<TestUser> = {},
): Promise<TestUser & { id: string; accessToken: string }> {
  const stack = getStackEnv()
  const suffix = randomUUID()
  const user: TestUser = {
    email: `e2e-${suffix}@monos-track.test`,
    password: DEFAULT_TEST_PASSWORD,
    firstName: 'E2E',
    lastName: `Desechable ${suffix.slice(0, 8)}`,
    ...overrides,
  }

  const response = await request.post(`${stack.apiUrl}/auth/v1/signup`, {
    headers: {
      apikey: stack.publishableKey,
      'Content-Type': 'application/json',
    },
    data: {
      email: user.email,
      password: user.password,
      data: {
        first_name: user.firstName,
        last_name: user.lastName,
      },
    },
  })

  if (!response.ok()) {
    throw new Error(
      `No se pudo crear el usuario desechable (${response.status()}): ${await response.text()}`,
    )
  }

  const body = (await response.json()) as {
    user?: { id?: string }
    access_token?: string
    session?: { access_token?: string }
    error_description?: string
    msg?: string
  }
  const accessToken = body.session?.access_token ?? body.access_token

  if (!body.user?.id || !accessToken) {
    throw new Error(
      `El signup local no devolvió sesión (${body.error_description ?? body.msg ?? 'sin detalle'}). Revisa enable_confirmations en la configuración E2E.`,
    )
  }

  return { ...user, id: body.user.id, accessToken }
}

/** Completa y envía el formulario de login usando selectores accesibles. */
export async function submitLoginForm(
  page: Page,
  credentials: TestCredentials = SEED_USER,
): Promise<void> {
  await page.getByLabel('Correo electrónico').fill(credentials.email)
  await page.getByLabel('Contraseña', { exact: true }).fill(credentials.password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}

/**
 * Abre /login, inicia sesión por UI y espera a que la app navegue a la ruta
 * esperada (por defecto /dashboard).
 */
export async function loginByUi(
  page: Page,
  credentials: TestCredentials = SEED_USER,
  options: { expectedPath?: string } = {},
): Promise<void> {
  const { expectedPath = '/dashboard' } = options

  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible()
  await submitLoginForm(page, credentials)
  await waitForPath(page, expectedPath)
}
