import { expect, test, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, submitLoginForm, type TestUser } from './support/auth'
import { waitForPath } from './support/navigation'

async function openSettings(page: Page, user: TestUser): Promise<void> {
  await loginByUi(page, user)
  await page.getByRole('link', { name: 'Perfil', exact: true }).click()
  await waitForPath(page, '/dashboard/settings')
  await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
}

test.describe('Seguridad: cambio de contraseña', () => {
  test('valida contraseña débil, confirmación distinta y contraseña actual incorrecta', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await openSettings(page, user)

    const currentPasswordInput = page.getByLabel('Contraseña actual', { exact: true })
    const newPasswordInput = page.getByLabel('Nueva contraseña', { exact: true })
    const confirmPasswordInput = page.getByLabel('Confirmar nueva contraseña', { exact: true })
    const submitButton = page.getByRole('button', { name: 'Cambiar contraseña', exact: true })

    await currentPasswordInput.fill(user.password)
    await newPasswordInput.fill('contrasena')
    await confirmPasswordInput.fill('distinta')
    await submitButton.click()

    await expect(
      page.getByRole('alert').filter({
        hasText:
          'La contraseña debe incluir al menos una mayúscula, un número y un carácter especial',
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('alert').filter({ hasText: 'Las contraseñas no coinciden' }),
    ).toBeVisible()
    await expect(
      page.getByRole('status').filter({ hasText: 'Contraseña actualizada' }),
    ).toHaveCount(0)

    await currentPasswordInput.fill('PasswordIncorrecta123!')
    await newPasswordInput.fill('NuevaClave456!')
    await confirmPasswordInput.fill('NuevaClave456!')
    await submitButton.click()

    await expect(
      page.getByRole('alert').filter({ hasText: 'La contraseña actual es incorrecta' }),
    ).toBeVisible()
    await expect(currentPasswordInput).toHaveAttribute('aria-invalid', 'true')
    await expect(submitButton).toBeEnabled()
    await expect(
      page.getByRole('status').filter({ hasText: 'Contraseña actualizada' }),
    ).toHaveCount(0)
    await waitForPath(page, '/dashboard/settings')
  })

  test('cambia la contraseña, cierra sesión y rechaza la anterior y acepta la nueva', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    const newPassword = 'NuevaClave456!'
    await openSettings(page, user)

    const currentPasswordInput = page.getByLabel('Contraseña actual', { exact: true })
    const newPasswordInput = page.getByLabel('Nueva contraseña', { exact: true })
    const confirmPasswordInput = page.getByLabel('Confirmar nueva contraseña', { exact: true })

    await currentPasswordInput.fill(user.password)
    await newPasswordInput.fill(newPassword)
    await confirmPasswordInput.fill(newPassword)
    await page.getByRole('button', { name: 'Cambiar contraseña', exact: true }).click()

    const successToast = page.getByRole('status').filter({ hasText: 'Contraseña actualizada' })
    await expect(successToast).toContainText('También cerramos tus otras sesiones activas.')
    await expect(currentPasswordInput).toHaveValue('')
    await expect(newPasswordInput).toHaveValue('')
    await expect(confirmPasswordInput).toHaveValue('')

    await page.getByRole('button', { name: 'Cerrar notificación: Contraseña actualizada' }).click()
    await expect(successToast).toHaveCount(0)

    await page.getByRole('button', { name: 'Cerrar sesión' }).click()
    await waitForPath(page, '/')
    await expect(page.getByRole('heading', { name: 'Monos Track', level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Iniciar Sesión', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0)

    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible()

    await submitLoginForm(page, { email: user.email, password: user.password })

    const errorToast = page.getByRole('alert').filter({ hasText: 'Error al iniciar sesión.' })
    await expect(errorToast).toContainText('Correo o contraseña incorrectos.')
    await waitForPath(page, '/login')
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0)

    await page
      .getByRole('button', { name: 'Cerrar notificación: Error al iniciar sesión.' })
      .click()
    await expect(errorToast).toHaveCount(0)

    await submitLoginForm(page, { email: user.email, password: newPassword })
    await waitForPath(page, '/dashboard')
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(page.locator('p').filter({ hasText: 'Bienvenido,' })).toContainText(
      `${user.firstName} ${user.lastName}`,
    )
  })
})
