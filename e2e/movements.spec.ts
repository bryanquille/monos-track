import { expect, test, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, type TestCredentials } from './support/auth'
import { waitForPath } from './support/navigation'

type MovementKind = 'income' | 'expense'

interface MovementFormValues {
  kind: MovementKind
  amount: string
  date: string
  category: string
  paymentMethod: string
  description: string
}

async function loginAndOpenMovements(page: Page, user: TestCredentials): Promise<void> {
  await loginByUi(page, user)
  await page.getByRole('link', { name: 'Registrar Movimientos' }).click()
  await waitForPath(page, '/dashboard/movements')
  await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()
}

function getMovementsTable(page: Page) {
  return page.getByRole('table')
}

function getMovementRow(page: Page, description: string) {
  return getMovementsTable(page).getByRole('row').filter({ hasText: description })
}

async function fillMovementForm(page: Page, values: MovementFormValues): Promise<void> {
  const typeToggle = page.getByRole('button', {
    name: /^Cambiar el formulario a (gasto|ingreso)$/,
  })
  const currentLabel = await typeToggle.getAttribute('aria-label')
  const isIncome = currentLabel === 'Cambiar el formulario a gasto'
  const shouldBeIncome = values.kind === 'income'

  if (isIncome !== shouldBeIncome) {
    await typeToggle.click()
    await expect(
      page.getByRole('button', {
        name: shouldBeIncome ? 'Cambiar el formulario a gasto' : 'Cambiar el formulario a ingreso',
      }),
    ).toBeVisible()
  }

  await page.getByLabel('Monto', { exact: true }).fill(values.amount)
  await page.getByLabel('Fecha', { exact: true }).fill(values.date)
  await page.getByLabel('Categoría', { exact: true }).selectOption(values.category)
  await page.getByLabel('Método de Pago', { exact: true }).selectOption(values.paymentMethod)
  await page.getByLabel('Descripción', { exact: true }).fill(values.description)
}

async function createMovementByUi(page: Page, values: MovementFormValues): Promise<void> {
  await fillMovementForm(page, values)
  await page.getByRole('button', { name: 'Confirmar Movimiento' }).click()

  await expect(
    page.getByRole('status').filter({ hasText: '¡Movimiento registrado con éxito!' }),
  ).toBeVisible()
  await expect(getMovementRow(page, values.description)).toBeVisible()
}

test.describe('Movimientos sin recibo', () => {
  test('registra un gasto sin recibo y persiste tras recargar', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    await loginAndOpenMovements(page, user)

    await createMovementByUi(page, {
      kind: 'expense',
      amount: '85.50',
      date: '2026-12-12',
      category: 'food',
      paymentMethod: 'transfer',
      description: 'Almuerzo E2E',
    })

    const row = getMovementRow(page, 'Almuerzo E2E')
    await expect(row).toContainText('12-Dic-2026')
    await expect(row).toContainText('Alimentación')
    await expect(row).toContainText('Transferencia')
    await expect(row).toContainText('-$85.50')

    await page.reload()

    const reloadedRow = getMovementRow(page, 'Almuerzo E2E')
    await expect(reloadedRow).toBeVisible()
    await expect(reloadedRow).toContainText('12-Dic-2026')
    await expect(reloadedRow).toContainText('Alimentación')
    await expect(reloadedRow).toContainText('Transferencia')
    await expect(reloadedRow).toContainText('-$85.50')
  })

  test('registra un ingreso sin recibo y persiste tras recargar', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    await loginAndOpenMovements(page, user)

    await createMovementByUi(page, {
      kind: 'income',
      amount: '1500.00',
      date: '2026-12-11',
      category: 'salary',
      paymentMethod: 'deposit',
      description: 'Nómina E2E',
    })

    const row = getMovementRow(page, 'Nómina E2E')
    await expect(row).toContainText('11-Dic-2026')
    await expect(row).toContainText('Salario / Nómina')
    await expect(row).toContainText('Deposito')
    await expect(row).toContainText('+$1500.00')

    await page.reload()

    const reloadedRow = getMovementRow(page, 'Nómina E2E')
    await expect(reloadedRow).toBeVisible()
    await expect(reloadedRow).toContainText('11-Dic-2026')
    await expect(reloadedRow).toContainText('Salario / Nómina')
    await expect(reloadedRow).toContainText('Deposito')
    await expect(reloadedRow).toContainText('+$1500.00')
  })

  test('edita importe, categoría y fecha de un movimiento sin recibo', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await loginAndOpenMovements(page, user)

    await createMovementByUi(page, {
      kind: 'expense',
      amount: '42.50',
      date: '2026-12-12',
      category: 'food',
      paymentMethod: 'cash',
      description: 'Gasto a editar',
    })

    const rowBefore = getMovementRow(page, 'Gasto a editar')
    await rowBefore.getByRole('button', { name: 'Editar Alimentación del 12-Dic-2026' }).click()

    const dialog = page.getByRole('dialog', { name: 'Editar Movimiento' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByLabel('Monto', { exact: true })).toHaveValue('42.5')
    await expect(dialog.getByLabel('Categoría', { exact: true })).toHaveValue('food')
    await expect(dialog.getByLabel('Fecha de movimiento', { exact: true })).toHaveValue(
      '2026-12-12',
    )

    await dialog.getByLabel('Monto', { exact: true }).fill('99.99')
    await dialog.getByLabel('Categoría', { exact: true }).selectOption('transport')
    await dialog.getByLabel('Fecha de movimiento', { exact: true }).fill('2026-11-05')
    await dialog.getByRole('button', { name: 'Guardar cambios' }).click()

    await expect(dialog).toHaveCount(0)
    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento actualizado con éxito!' }),
    ).toBeVisible()

    const updatedRow = getMovementRow(page, 'Gasto a editar')
    await expect(updatedRow).toContainText('05-Nov-2026')
    await expect(updatedRow).toContainText('Transporte')
    await expect(updatedRow).toContainText('-$99.99')
    await expect(getMovementsTable(page).getByText('Alimentación')).toHaveCount(0)
    await expect(getMovementsTable(page).getByText('12-Dic-2026')).toHaveCount(0)

    await page.reload()

    const reloadedRow = getMovementRow(page, 'Gasto a editar')
    await expect(reloadedRow).toContainText('05-Nov-2026')
    await expect(reloadedRow).toContainText('Transporte')
    await expect(reloadedRow).toContainText('-$99.99')
  })

  test('elimina un movimiento sin recibo comprobando la fecha en el modal', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await loginAndOpenMovements(page, user)

    await createMovementByUi(page, {
      kind: 'expense',
      amount: '42.50',
      date: '2026-12-12',
      category: 'housing',
      paymentMethod: 'cash',
      description: 'Alquiler E2E',
    })

    const row = getMovementRow(page, 'Alquiler E2E')
    await row.getByRole('button', { name: 'Eliminar Vivienda del 12-Dic-2026' }).click()

    const dialog = page.getByRole('dialog', { name: 'Eliminar movimiento' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('$42.50')).toBeVisible()
    await expect(dialog.getByText('Gasto', { exact: true })).toBeVisible()
    await expect(dialog.getByText('Categoría: 🏠 Vivienda')).toBeVisible()
    await expect(dialog.getByText('Fecha: 12-Dic-2026')).toBeVisible()

    await dialog.getByRole('button', { name: 'Sí, eliminar' }).click()

    await expect(dialog).toHaveCount(0)
    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento eliminado con éxito!' }),
    ).toBeVisible()
    await expect(page.getByText('No hay movimientos registrados todavía.')).toBeVisible()
    await expect(getMovementsTable(page)).toHaveCount(0)

    await page.reload()
    await expect(page.getByText('No hay movimientos registrados todavía.')).toBeVisible()
  })
})
