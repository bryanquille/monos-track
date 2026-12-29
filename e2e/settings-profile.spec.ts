import { expect, test, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, type TestUser } from './support/auth'
import { waitForPath } from './support/navigation'

async function openSettings(page: Page, user: TestUser): Promise<void> {
  await loginByUi(page, user)
  await page.getByRole('link', { name: 'Perfil', exact: true }).click()
  await waitForPath(page, '/dashboard/settings')
  await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
}

test.describe('Settings: perfil y preferencias', () => {
  test('muestra el email de solo lectura y persiste nombre y apellido tras recargar', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request, {
      firstName: 'Ana',
      lastName: 'Pérez',
    })
    const updatedFirstName = 'Ana María'
    const updatedLastName = 'Gómez Ruiz'

    await openSettings(page, user)

    const firstNameInput = page.getByLabel('Nombre', { exact: true })
    const lastNameInput = page.getByLabel('Apellido', { exact: true })
    const emailInput = page.getByLabel('Correo electrónico', { exact: true })

    await expect(firstNameInput).toHaveValue(user.firstName)
    await expect(lastNameInput).toHaveValue(user.lastName)
    await expect(emailInput).toHaveValue(user.email)
    await expect(emailInput).toHaveAttribute('readonly', '')
    await expect(emailInput).toHaveAttribute('aria-readonly', 'true')
    await expect(emailInput).not.toBeEditable()
    await expect(
      page.getByText('El email se usa para iniciar sesión y no se puede cambiar aquí.'),
    ).toBeVisible()

    await firstNameInput.fill(updatedFirstName)
    await lastNameInput.fill(updatedLastName)
    await page.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect(page.getByRole('status').filter({ hasText: 'Perfil actualizado' })).toContainText(
      'Tus datos se guardaron correctamente.',
    )
    await page.getByRole('button', { name: 'Cerrar notificación: Perfil actualizado' }).click()
    await expect(firstNameInput).toHaveValue(updatedFirstName)
    await expect(lastNameInput).toHaveValue(updatedLastName)
    await expect(emailInput).toHaveValue(user.email)

    await page.getByRole('link', { name: 'Panel principal', exact: true }).click()
    await waitForPath(page, '/dashboard')
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()

    const welcomeMessage = page.locator('p').filter({ hasText: 'Bienvenido,' })
    await expect(welcomeMessage).toContainText(`${updatedFirstName} ${updatedLastName}`)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(welcomeMessage).toContainText(`${updatedFirstName} ${updatedLastName}`)

    await page.getByRole('link', { name: 'Perfil', exact: true }).click()
    await waitForPath(page, '/dashboard/settings')
    await expect(firstNameInput).toHaveValue(updatedFirstName)
    await expect(lastNameInput).toHaveValue(updatedLastName)
    await expect(emailInput).toHaveValue(user.email)
  })

  test('persiste el tema claro/oscuro tras recargar', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    await openSettings(page, user)

    const themeGroup = page.getByRole('group', { name: 'Tema de la aplicación' })
    const lightButton = themeGroup.getByRole('button', { name: 'Claro', exact: true })
    const darkButton = themeGroup.getByRole('button', { name: 'Oscuro', exact: true })
    const root = page.locator('html')

    await expect(lightButton).toHaveAttribute('aria-pressed', 'true')
    await expect(darkButton).toHaveAttribute('aria-pressed', 'false')
    await expect(root).not.toHaveClass(/\bdark\b/)

    await darkButton.click()
    await expect(darkButton).toHaveAttribute('aria-pressed', 'true')
    await expect(lightButton).toHaveAttribute('aria-pressed', 'false')
    await expect(root).toHaveClass(/\bdark\b/)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(darkButton).toHaveAttribute('aria-pressed', 'true')
    await expect(lightButton).toHaveAttribute('aria-pressed', 'false')
    await expect(root).toHaveClass(/\bdark\b/)

    await lightButton.click()
    await expect(lightButton).toHaveAttribute('aria-pressed', 'true')
    await expect(darkButton).toHaveAttribute('aria-pressed', 'false')
    await expect(root).not.toHaveClass(/\bdark\b/)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(lightButton).toHaveAttribute('aria-pressed', 'true')
    await expect(root).not.toHaveClass(/\bdark\b/)
  })

  test('persiste el arrastre automático de balance con badge Próximamente', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await openSettings(page, user)

    const heading = page.getByRole('heading', { name: 'Arrastre automático de balance' })
    const switchControl = page.getByRole('switch', {
      name: 'Agregar el balance del mes anterior al mes actual',
    })

    await expect(heading).toBeVisible()
    await expect(page.getByText('Próximamente', { exact: true })).toBeVisible()
    await expect(switchControl).toHaveAttribute('aria-checked', 'false')

    await switchControl.click()
    await expect(
      page.getByRole('status').filter({ hasText: 'Preferencia guardada' }),
    ).toContainText('La automatización se activará próximamente.')
    await expect(switchControl).toHaveAttribute('aria-checked', 'true')

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(heading).toBeVisible()
    await expect(page.getByText('Próximamente', { exact: true })).toBeVisible()
    await expect(switchControl).toHaveAttribute('aria-checked', 'true')
  })
})
