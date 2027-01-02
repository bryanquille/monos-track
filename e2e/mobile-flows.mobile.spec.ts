import { expect, test, type Locator, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, submitLoginForm } from './support/auth'
import { seedMovements } from './support/movements'
import { waitForPath } from './support/navigation'

function getMobileMovementCard(page: Page, description: string): Locator {
  return page.locator('p').filter({ hasText: description }).locator('..')
}

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const viewportWidth = page.viewportSize()?.width

  if (!viewportWidth) {
    throw new Error('El proyecto móvil debe definir un viewport.')
  }

  await expect
    .poll(
      () =>
        page.evaluate(() =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
        ),
      { message: `La vista no debe superar los ${viewportWidth}px de ancho` },
    )
    .toBeLessThanOrEqual(viewportWidth)
}

async function navigateFromMobileMenu(page: Page, linkName: string): Promise<void> {
  await page.getByRole('button', { name: 'Abrir menú de navegación' }).click()

  const navigation = page.getByRole('navigation', { name: 'Navegación principal' })
  await expect(navigation).toBeVisible()
  await navigation.getByRole('link', { name: linkName, exact: true }).click()
}

function currentMonthDate(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${now.getFullYear()}-${month}-15`
}

test.describe('Experiencia móvil 375 px', () => {
  test('inicia sesión desde /login sin scroll horizontal', async ({ page, request }) => {
    const user = await createDisposableUser(request)

    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
    await expectNoHorizontalScroll(page)

    await submitLoginForm(page, user)
    await waitForPath(page, '/dashboard')
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(page.locator('p').filter({ hasText: 'Bienvenido,' })).toContainText(
      `${user.firstName} ${user.lastName}`,
    )
    await expectNoHorizontalScroll(page)
  })

  test('abre y cierra el menú móvil con el botón y con Escape', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    await loginByUi(page, user)

    const navigation = page.getByRole('navigation', { name: 'Navegación principal' })
    const openButton = page.getByRole('button', { name: 'Abrir menú de navegación' })
    const closeButton = page.getByRole('button', { name: 'Cerrar menú de navegación' })

    await expect(navigation).toBeHidden()
    await expect(openButton).toHaveAttribute('aria-expanded', 'false')

    await openButton.click()
    await expect(closeButton).toHaveAttribute('aria-expanded', 'true')
    await expect(navigation).toBeVisible()
    await expect(
      navigation.getByRole('link', { name: 'Panel principal', exact: true }),
    ).toBeVisible()
    await expect(
      navigation.getByRole('link', { name: 'Registrar Movimientos', exact: true }),
    ).toBeVisible()
    await expect(navigation.getByRole('link', { name: 'Perfil', exact: true })).toBeVisible()
    await expect(navigation.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
    await expect(page.locator('body')).toHaveClass(/\bno-scroll\b/)
    await expectNoHorizontalScroll(page)

    await closeButton.click()
    await expect(openButton).toHaveAttribute('aria-expanded', 'false')
    await expect(navigation).toBeHidden()
    await expect(page.locator('body')).not.toHaveClass(/\bno-scroll\b/)

    await openButton.click()
    await expect(closeButton).toHaveAttribute('aria-expanded', 'true')
    await expect(navigation).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(openButton).toHaveAttribute('aria-expanded', 'false')
    await expect(navigation).toBeHidden()
    await expect(page.locator('body')).not.toHaveClass(/\bno-scroll\b/)
  })

  test('registra, edita y elimina un movimiento en la vista móvil', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    await loginByUi(page, user)
    await expectNoHorizontalScroll(page)

    await navigateFromMobileMenu(page, 'Registrar Movimientos')
    await waitForPath(page, '/dashboard/movements')
    await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden()
    await expectNoHorizontalScroll(page)

    await page.getByRole('button', { name: 'Cambiar el formulario a gasto' }).click()
    await expect(
      page.getByRole('button', { name: 'Cambiar el formulario a ingreso' }),
    ).toBeVisible()
    await page.getByLabel('Monto', { exact: true }).fill('85.50')
    await page.getByLabel('Fecha', { exact: true }).fill('2026-12-12')
    await page.getByLabel('Categoría', { exact: true }).selectOption('food')
    await page.getByLabel('Método de Pago', { exact: true }).selectOption('transfer')
    await page.getByLabel('Descripción', { exact: true }).fill('Almuerzo móvil E2E')
    await page.getByRole('button', { name: 'Confirmar Movimiento' }).click()

    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento registrado con éxito!' }),
    ).toBeVisible()

    const createdCard = getMobileMovementCard(page, 'Almuerzo móvil E2E')
    await expect(createdCard).toContainText('Almuerzo móvil E2E')
    await expect(createdCard).toContainText('-$85.50')
    await expect(createdCard).toContainText('Fecha: 12-Dic-2026')
    await expect(
      createdCard.getByRole('button', { name: 'Editar Alimentación del 12-Dic-2026' }),
    ).toBeVisible()
    await expect(page.locator('table')).toBeHidden()
    await expectNoHorizontalScroll(page)

    await createdCard.getByRole('button', { name: 'Editar Alimentación del 12-Dic-2026' }).click()
    const editDialog = page.getByRole('dialog', { name: 'Editar Movimiento' })
    await expect(editDialog).toBeVisible()
    await expect(editDialog.getByLabel('Monto', { exact: true })).toHaveValue('85.5')
    await editDialog.getByLabel('Monto', { exact: true }).fill('99.99')
    await editDialog.getByLabel('Categoría', { exact: true }).selectOption('transport')
    await editDialog.getByLabel('Fecha de movimiento', { exact: true }).fill('2026-11-05')
    await editDialog.getByLabel('Descripción', { exact: true }).fill('Almuerzo editado móvil')
    await expectNoHorizontalScroll(page)

    await editDialog.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(editDialog).toHaveCount(0)
    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento actualizado con éxito!' }),
    ).toBeVisible()

    const updatedCard = getMobileMovementCard(page, 'Almuerzo editado móvil')
    await expect(updatedCard).toContainText('-$99.99')
    await expect(updatedCard).toContainText('Fecha: 05-Nov-2026')
    await expect(
      updatedCard.getByRole('button', { name: 'Editar Transporte del 05-Nov-2026' }),
    ).toBeVisible()

    await page.reload()
    await expect(updatedCard).toContainText('-$99.99')
    await expect(updatedCard).toContainText('Fecha: 05-Nov-2026')
    await expect(
      updatedCard.getByRole('button', { name: 'Editar Transporte del 05-Nov-2026' }),
    ).toBeVisible()
    await expectNoHorizontalScroll(page)

    await updatedCard.getByRole('button', { name: 'Eliminar Transporte del 05-Nov-2026' }).click()
    const deleteDialog = page.getByRole('dialog', { name: 'Eliminar movimiento' })
    await expect(deleteDialog).toBeVisible()
    await expect(deleteDialog.getByText('$99.99')).toBeVisible()
    await expect(deleteDialog.getByText('Gasto', { exact: true })).toBeVisible()
    await expect(deleteDialog.getByText(/Categoría: .*Transporte/)).toBeVisible()
    await expect(deleteDialog.getByText('Fecha: 05-Nov-2026')).toBeVisible()
    await expectNoHorizontalScroll(page)

    await deleteDialog.getByRole('button', { name: 'Sí, eliminar' }).click()
    await expect(deleteDialog).toHaveCount(0)
    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento eliminado con éxito!' }),
    ).toBeVisible()
    await expect(page.getByText('No hay movimientos registrados todavía.')).toBeVisible()
    await expect(updatedCard).toHaveCount(0)

    await page.reload()
    await expect(page.getByText('No hay movimientos registrados todavía.')).toBeVisible()
    await expectNoHorizontalScroll(page)
  })

  test('no muestra scroll horizontal en inicio, dashboard, movimientos y ajustes', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    const date = currentMonthDate()

    await seedMovements(request, user, [
      {
        kind: 'income',
        amount: 3000,
        date,
        category: 'salary',
        paymentMethod: 'deposit',
        description: 'Nómina móvil',
      },
      {
        kind: 'expense',
        amount: 1200,
        date,
        category: 'housing',
        paymentMethod: 'transfer',
        description:
          'Vivienda con una descripción larga para comprobar el ajuste de línea en móvil',
      },
    ])

    await page.goto('/')
    await expect(
      page.getByRole('heading', { name: /Seguimiento de datos de alta frecuencia/ }),
    ).toBeVisible()
    await expectNoHorizontalScroll(page)

    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible()
    await expectNoHorizontalScroll(page)

    await submitLoginForm(page, user)
    await waitForPath(page, '/dashboard')
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(page.getByText('$3000.00').first()).toBeVisible()
    await expect(page.locator('canvas').first()).toBeVisible()
    await expectNoHorizontalScroll(page)

    await navigateFromMobileMenu(page, 'Registrar Movimientos')
    await waitForPath(page, '/dashboard/movements')
    await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()
    await expect(
      page
        .getByRole('paragraph')
        .filter({ hasText: 'Vivienda con una descripción larga para comprobar' }),
    ).toBeVisible()
    await expectNoHorizontalScroll(page)

    await navigateFromMobileMenu(page, 'Perfil')
    await waitForPath(page, '/dashboard/settings')
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expectNoHorizontalScroll(page)
  })
})
