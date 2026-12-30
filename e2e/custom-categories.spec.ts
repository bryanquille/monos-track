import { expect, test, type Locator, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, type TestUser } from './support/auth'
import { waitForPath } from './support/navigation'

function dateInCurrentMonth(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}-15`
}

async function openSettings(page: Page, user: TestUser): Promise<void> {
  await loginByUi(page, user)
  await page.getByRole('link', { name: 'Perfil', exact: true }).click()
  await waitForPath(page, '/dashboard/settings')
  await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
}

function getCategoryForm(page: Page): Locator {
  return page.getByRole('tabpanel').locator('form')
}

function getCategoryRow(page: Page, label: string): Locator {
  return page.getByRole('tabpanel').locator('li').filter({ hasText: label })
}

function getEmojiDialog(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Selector de emoji' })
}

function getMovementsTable(page: Page): Locator {
  return page.getByRole('table')
}

function getMovementRow(page: Page, description: string): Locator {
  return getMovementsTable(page).getByRole('row').filter({ hasText: description })
}

async function dismissToast(page: Page, title: string, description?: string): Promise<void> {
  const toast = page.getByRole('status').filter({ hasText: title })
  await expect(toast).toContainText(title)
  if (description) await expect(toast).toContainText(description)

  await page.getByRole('button', { name: `Cerrar notificación: ${title}` }).click()
  await expect(toast).toHaveCount(0)
}

async function openEmojiPicker(page: Page, scope: Locator): Promise<Locator> {
  await scope.getByRole('button', { name: 'Emoji', exact: true }).click()
  const dialog = getEmojiDialog(page)
  await expect(dialog).toBeVisible()
  return dialog
}

async function selectEmoji(
  page: Page,
  scope: Locator,
  searchTerm: string,
  optionName: string,
  emoji: string,
): Promise<void> {
  const dialog = await openEmojiPicker(page, scope)
  await dialog.getByLabel('Buscar emoji').fill(searchTerm)

  const option = dialog.getByRole('gridcell', { name: optionName, exact: true })
  await expect(option).toBeEnabled()
  await expect(option).toHaveText(emoji)
  await option.click()

  await expect(dialog).toHaveCount(0)
}

async function createExpenseCategory(
  page: Page,
  label: string,
  searchTerm: string,
  emojiName: string,
  emoji: string,
): Promise<void> {
  const form = getCategoryForm(page)
  await form.getByLabel('Nombre de la nueva categoría de gasto').fill(label)
  await selectEmoji(page, form, searchTerm, emojiName, emoji)
  await form.getByRole('button', { name: 'Añadir' }).click()
  await dismissToast(page, 'Categoría creada', `“${label}” ya está disponible en tu lista.`)
}

test.describe('Categorías personalizadas', () => {
  test('crea una categoría de gasto con emoji, rechaza duplicados y edita nombre y emoji', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await openSettings(page, user)

    const form = getCategoryForm(page)
    await createExpenseCategory(page, 'Veterinaria', 'paw', 'paw prints', '🐾')

    const createdRow = getCategoryRow(page, 'Veterinaria')
    await expect(createdRow).toContainText('🐾')
    await expect(createdRow).toContainText('veterinaria')

    await form.getByLabel('Nombre de la nueva categoría de gasto').fill('Clases de música')
    const duplicatePicker = await openEmojiPicker(page, form)
    await duplicatePicker.getByLabel('Buscar emoji').fill('paw')

    const usedPaw = duplicatePicker.getByRole('gridcell', {
      name: 'paw prints (ya está en uso)',
      exact: true,
    })
    await expect(usedPaw).toBeDisabled()
    await expect(usedPaw).toHaveText('🐾')

    await form.getByRole('button', { name: 'Emoji', exact: true }).click()
    await expect(duplicatePicker).toHaveCount(0)

    await form.getByRole('button', { name: 'Añadir' }).click()
    await expect(form.getByRole('alert')).toContainText('Elige un emoji para la categoría')
    await expect(getCategoryRow(page, 'Clases de música')).toHaveCount(0)

    await selectEmoji(page, form, 'guitar', 'guitar', '🎸')
    await form.getByRole('button', { name: 'Añadir' }).click()
    await dismissToast(
      page,
      'Categoría creada',
      '“Clases de música” ya está disponible en tu lista.',
    )

    const musicRow = getCategoryRow(page, 'Clases de música')
    await expect(musicRow).toContainText('🎸')
    await expect(musicRow).toContainText('clases_de_musica')

    await page.getByRole('button', { name: 'Editar Veterinaria' }).click()
    const editDialog = page.getByRole('dialog', { name: 'Editar categoría' })
    await expect(editDialog).toBeVisible()

    const labelInput = editDialog.getByLabel('Nombre', { exact: true })
    const emojiButton = editDialog.getByRole('button', { name: 'Emoji', exact: true })
    await expect(labelInput).toHaveValue('Veterinaria')
    await expect(emojiButton).toContainText('🐾')
    await expect(emojiButton).toContainText('Cambiar emoji')

    const editPicker = await openEmojiPicker(page, editDialog)
    const searchInput = editPicker.getByLabel('Buscar emoji')
    await searchInput.fill('guitar')
    await expect(
      editPicker.getByRole('gridcell', { name: 'guitar (ya está en uso)', exact: true }),
    ).toBeDisabled()

    await searchInput.fill('paw')
    await expect(
      editPicker.getByRole('gridcell', { name: 'paw prints', exact: true }),
    ).toBeEnabled()

    await searchInput.fill('bone')
    await editPicker.getByRole('gridcell', { name: 'bone', exact: true }).click()
    await expect(editPicker).toHaveCount(0)
    await expect(emojiButton).toContainText('🦴')

    await labelInput.fill('Clínica Veterinaria')
    await editDialog.getByRole('button', { name: 'Guardar cambios' }).click()
    await expect(editDialog).toHaveCount(0)
    await dismissToast(page, 'Categoría actualizada')

    const updatedRow = getCategoryRow(page, 'Clínica Veterinaria')
    await expect(updatedRow).toContainText('🦴')
    await expect(updatedRow).toContainText('veterinaria')
    await expect(page.getByRole('button', { name: 'Editar Veterinaria' })).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(getCategoryRow(page, 'Clínica Veterinaria')).toContainText('🦴')
    await expect(getCategoryRow(page, 'Clínica Veterinaria')).toContainText('veterinaria')
    await expect(getCategoryRow(page, 'Clases de música')).toContainText('🎸')
  })

  test('crea una categoría de ingreso sin emoji y la usa en un movimiento', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await openSettings(page, user)

    await page.getByRole('tab', { name: 'Ingresos' }).click()
    await expect(page.getByRole('tab', { name: 'Ingresos' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(
      page.getByText('Todavía no tienes categorías personalizadas de ingresos.'),
    ).toBeVisible()

    const form = getCategoryForm(page)
    await expect(form.getByRole('button', { name: 'Emoji', exact: true })).toHaveCount(0)
    await form.getByLabel('Nombre de la nueva categoría de ingreso').fill('Alquileres')
    await form.getByRole('button', { name: 'Añadir' }).click()
    await dismissToast(page, 'Categoría creada', '“Alquileres” ya está disponible en tu lista.')

    await expect(getCategoryRow(page, 'Alquileres')).toContainText('alquileres')

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await page.getByRole('tab', { name: 'Ingresos' }).click()
    await expect(getCategoryRow(page, 'Alquileres')).toContainText('alquileres')

    await page.getByRole('link', { name: 'Registrar Movimientos' }).click()
    await waitForPath(page, '/dashboard/movements')
    await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()

    const categorySelect = page.getByLabel('Categoría', { exact: true })
    await expect(categorySelect.locator('option[value="alquileres"]')).toHaveText('Alquileres')
    await categorySelect.selectOption('alquileres')
    await page.getByLabel('Monto', { exact: true }).fill('780.00')
    await page.getByLabel('Fecha', { exact: true }).fill(dateInCurrentMonth())
    await page.getByLabel('Método de Pago', { exact: true }).selectOption('deposit')
    await page.getByLabel('Descripción', { exact: true }).fill('Alquileres cobrados E2E')
    await page.getByRole('button', { name: 'Confirmar Movimiento' }).click()

    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento registrado con éxito!' }),
    ).toBeVisible()

    const movementRow = getMovementRow(page, 'Alquileres cobrados E2E')
    await expect(movementRow).toBeVisible()
    await expect(movementRow.locator('td').nth(1)).toHaveText('Alquileres')
    await expect(movementRow).toContainText('+$780.00')

    await page.reload()
    const reloadedRow = getMovementRow(page, 'Alquileres cobrados E2E')
    await expect(reloadedRow).toBeVisible()
    await expect(reloadedRow.locator('td').nth(1)).toHaveText('Alquileres')
    await expect(reloadedRow).toContainText('+$780.00')
  })

  test('archiva una categoría usada, conserva el histórico y la excluye de nuevos movimientos', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    const movementDate = dateInCurrentMonth()
    await openSettings(page, user)

    await createExpenseCategory(page, 'Perros', 'paw', 'paw prints', '🐾')

    await page.getByRole('link', { name: 'Registrar Movimientos' }).click()
    await waitForPath(page, '/dashboard/movements')
    await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()

    await page.getByRole('button', { name: 'Cambiar el formulario a gasto' }).click()
    await expect(
      page.getByRole('button', { name: 'Cambiar el formulario a ingreso' }),
    ).toBeVisible()

    const categorySelect = page.getByLabel('Categoría', { exact: true })
    await expect(categorySelect.locator('option[value="perros"]')).toHaveText('🐾 Perros')
    await categorySelect.selectOption('perros')
    await page.getByLabel('Monto', { exact: true }).fill('45.50')
    await page.getByLabel('Fecha', { exact: true }).fill(movementDate)
    await page.getByLabel('Método de Pago', { exact: true }).selectOption('cash')
    await page.getByLabel('Descripción', { exact: true }).fill('Vacuna E2E')
    await page.getByRole('button', { name: 'Confirmar Movimiento' }).click()

    await expect(
      page.getByRole('status').filter({ hasText: '¡Movimiento registrado con éxito!' }),
    ).toBeVisible()

    const movementRow = getMovementRow(page, 'Vacuna E2E')
    await expect(movementRow).toBeVisible()
    await expect(movementRow.locator('td').nth(1)).toHaveText('🐾 Perros')
    await expect(movementRow).toContainText('-$45.50')

    await page.getByRole('link', { name: 'Perfil', exact: true }).click()
    await waitForPath(page, '/dashboard/settings')
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()

    await page.getByRole('button', { name: 'Archivar Perros' }).click()
    const archiveDialog = page.getByRole('dialog', { name: 'Archivar categoría' })
    await expect(archiveDialog).toBeVisible()
    await expect(archiveDialog).toContainText(
      '“🐾 Perros” dejará de aparecer en los formularios de movimientos nuevos.',
    )
    await expect(archiveDialog).toContainText(
      'Los movimientos anteriores conservan su nombre y emoji.',
    )
    await archiveDialog.getByRole('button', { name: 'Archivar', exact: true }).click()
    await expect(archiveDialog).toHaveCount(0)
    await dismissToast(
      page,
      'Categoría archivada',
      'Los movimientos anteriores conservan su nombre y emoji.',
    )

    await expect(page.getByText('No hay categorías activas de gastos.')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Editar Perros' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Archivar Perros' })).toHaveCount(0)

    await expect(page.getByText('Archivadas (1)', { exact: true })).toBeVisible()
    await page.getByText('Archivadas (1)', { exact: true }).click()

    const archivedRow = getCategoryRow(page, 'Perros')
    await expect(archivedRow).toBeVisible()
    await expect(archivedRow).toContainText('🐾')
    await expect(archivedRow).toContainText('Archivada')
    await expect(archivedRow).toContainText('perros')
    await expect(archivedRow.getByRole('button')).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(page.getByText('Archivadas (1)', { exact: true })).toBeVisible()
    await page.getByText('Archivadas (1)', { exact: true }).click()
    await expect(getCategoryRow(page, 'Perros')).toContainText('Archivada')

    await page.getByRole('link', { name: 'Registrar Movimientos' }).click()
    await waitForPath(page, '/dashboard/movements')
    await expect(page.getByRole('heading', { name: 'Registrar Movimiento' })).toBeVisible()

    const historicalRow = getMovementRow(page, 'Vacuna E2E')
    await expect(historicalRow).toBeVisible()
    await expect(historicalRow.locator('td').nth(1)).toHaveText('🐾 Perros')
    await expect(historicalRow).toContainText('-$45.50')

    await historicalRow.getByRole('button', { name: /^Ver detalles de Perros del / }).click()
    const detailDialog = page.getByRole('dialog', { name: 'Detalle del movimiento' })
    await expect(detailDialog).toBeVisible()
    await expect(detailDialog).toContainText('🐾 Perros')
    await expect(detailDialog).toContainText('Vacuna E2E')
    await expect(detailDialog).toContainText('$45.50')
    await detailDialog.getByRole('button', { name: 'Cerrar detalle del movimiento' }).click()
    await expect(detailDialog).toHaveCount(0)

    await page.getByRole('button', { name: 'Cambiar el formulario a gasto' }).click()
    const newCategorySelect = page.getByLabel('Categoría', { exact: true })
    await expect(newCategorySelect.locator('option[value="perros"]')).toHaveCount(0)
    await expect(newCategorySelect).not.toContainText('Perros')

    await historicalRow.getByRole('button', { name: /^Editar Perros del / }).click()
    const editDialog = page.getByRole('dialog', { name: 'Editar Movimiento' })
    await expect(editDialog).toBeVisible()
    const editCategorySelect = editDialog.getByLabel('Categoría', { exact: true })
    await expect(editCategorySelect).toHaveValue('perros')
    await expect(editCategorySelect.locator('option:checked')).toHaveText('🐾 Perros')
    await editDialog.getByRole('button', { name: 'Cancelar' }).click()
    await expect(editDialog).toHaveCount(0)

    await page.getByRole('link', { name: 'Panel principal', exact: true }).click()
    await waitForPath(page, '/dashboard')
    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()

    const expensesCard = page.locator('article').filter({
      has: page.getByRole('heading', { name: 'Gastos', exact: true }),
    })
    await expect(expensesCard).toContainText('$45.50')

    const legendItem = page
      .locator('ul > li')
      .filter({ hasText: '%' })
      .filter({ hasText: 'Perros' })
    await expect(legendItem).toContainText('$45.50')
    await expect(legendItem).toContainText('100.00%')

    const higherExpenses = page.locator('article').filter({
      has: page.getByRole('heading', { name: 'Top 5 - Mayores Gastos', exact: true }),
    })
    await expect(higherExpenses).toContainText('🐾')
    await expect(higherExpenses).toContainText('Perros')
    await expect(higherExpenses).toContainText('$45.50')
  })
})
