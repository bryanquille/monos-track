import { expect, test } from '@playwright/test'
import { createDisposableUser, loginByUi, SEED_USER, submitLoginForm } from './support/auth'
import { waitForPath } from './support/navigation'

test.describe('Autenticación', () => {
  test('inicia sesión con el usuario seed y muestra el panel principal', async ({ page }) => {
    await loginByUi(page, SEED_USER)

    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(page.getByText('Bienvenido,')).toBeVisible()
    await expect(page.getByText('E2E Test')).toBeVisible()
  })

  test('muestra un error con credenciales incorrectas', async ({ page }) => {
    await page.goto('/login')
    await submitLoginForm(page, {
      email: SEED_USER.email,
      password: 'PasswordIncorrecta123!',
    })

    const alert = page.getByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toContainText('Error al iniciar sesión.')
    await expect(alert).toContainText('Correo o contraseña incorrectos.')
    await waitForPath(page, '/login')
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0)
  })

  test('redirige una ruta protegida a login y vuelve tras autenticar', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)

    await page.goto('/dashboard/settings')
    await waitForPath(page, '/login', {
      searchParams: { redirect: '/dashboard/settings' },
    })

    await submitLoginForm(page, user)
    await waitForPath(page, '/dashboard/settings')

    await expect(page.getByRole('heading', { name: 'Configuración' })).toBeVisible()
  })
})
