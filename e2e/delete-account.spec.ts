import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test, type APIRequestContext, type APIResponse, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi, submitLoginForm, type TestUser } from './support/auth'
import { waitForPath } from './support/navigation'
import { getStackEnv } from './support/stack-env'

const RECEIPT_FIXTURE = fileURLToPath(new URL('./fixtures/receipt.png', import.meta.url))
const DELETE_ACCOUNT_PHRASE_PREFIX = 'ELIMINAR MI CUENTA'

type DisposableUser = Awaited<ReturnType<typeof createDisposableUser>>

async function assertResponseOk(response: APIResponse, action: string): Promise<void> {
  if (!response.ok()) {
    throw new Error(`No se pudo ${action} (${response.status()}): ${await response.text()}`)
  }
}

async function openSettings(page: Page, user: TestUser): Promise<void> {
  await loginByUi(page, user)
  await page.getByRole('link', { name: 'Perfil', exact: true }).click()
  await waitForPath(page, '/dashboard/settings')
  await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
}

async function seedAccountData(
  request: APIRequestContext,
  user: DisposableUser,
): Promise<{ receiptPath: string }> {
  const stack = getStackEnv()
  const headers = {
    apikey: stack.publishableKey,
    Authorization: `Bearer ${user.accessToken}`,
    'Content-Type': 'application/json',
  }
  const receiptPath = `${user.id}/delete-account-e2e.png`
  const movementDate = new Date().toISOString().slice(0, 10)

  const categoryResponse = await request.post(`${stack.apiUrl}/rest/v1/user_categories`, {
    headers,
    data: {
      user_id: user.id,
      kind: 'expense',
      value: 'e2e_delete',
      label: 'Borrado E2E',
      emoji: '🧪',
    },
  })
  await assertResponseOk(categoryResponse, 'crear la categoría propia')

  const uploadResponse = await request.post(
    `${stack.apiUrl}/storage/v1/object/receipts/${receiptPath}`,
    {
      headers: {
        apikey: stack.publishableKey,
        Authorization: `Bearer ${user.accessToken}`,
        'Content-Type': 'image/png',
      },
      data: readFileSync(RECEIPT_FIXTURE),
    },
  )
  await assertResponseOk(uploadResponse, 'subir el recibo propio')

  const movementResponse = await request.post(`${stack.apiUrl}/rest/v1/movements`, {
    headers,
    data: [
      {
        user_id: user.id,
        movement_type: 'expense',
        amount: 52.25,
        category: 'e2e_delete',
        movement_date: movementDate,
        payment_method: 'cash',
        description: 'Gasto antes de borrar la cuenta E2E',
        receipt_path: receiptPath,
      },
    ],
  })
  await assertResponseOk(movementResponse, 'crear el movimiento propio')

  return { receiptPath }
}

async function expectOwnDataPresent(
  request: APIRequestContext,
  user: DisposableUser,
  receiptPath: string,
): Promise<void> {
  const stack = getStackEnv()
  const headers = {
    apikey: stack.publishableKey,
    Authorization: `Bearer ${user.accessToken}`,
  }

  const movementsResponse = await request.get(
    `${stack.apiUrl}/rest/v1/movements?user_id=eq.${user.id}&select=id,receipt_path`,
    { headers },
  )
  await assertResponseOk(movementsResponse, 'consultar los movimientos propios')
  expect(await movementsResponse.json()).toEqual([
    expect.objectContaining({ receipt_path: receiptPath }),
  ])

  const categoriesResponse = await request.get(
    `${stack.apiUrl}/rest/v1/user_categories?user_id=eq.${user.id}&select=value,emoji`,
    { headers },
  )
  await assertResponseOk(categoriesResponse, 'consultar las categorías propias')
  expect(await categoriesResponse.json()).toEqual([
    expect.objectContaining({ value: 'e2e_delete', emoji: '🧪' }),
  ])
}

async function expectAccountDataDeleted(
  request: APIRequestContext,
  user: DisposableUser,
): Promise<void> {
  const stack = getStackEnv()
  const headers = {
    apikey: stack.secretKey,
    Authorization: `Bearer ${stack.secretKey}`,
    'Content-Type': 'application/json',
  }

  const movementsResponse = await request.get(
    `${stack.apiUrl}/rest/v1/movements?user_id=eq.${user.id}&select=id`,
    { headers },
  )
  await assertResponseOk(movementsResponse, 'verificar los movimientos borrados')
  expect(await movementsResponse.json()).toEqual([])

  const categoriesResponse = await request.get(
    `${stack.apiUrl}/rest/v1/user_categories?user_id=eq.${user.id}&select=id`,
    { headers },
  )
  await assertResponseOk(categoriesResponse, 'verificar las categorías borradas')
  expect(await categoriesResponse.json()).toEqual([])

  const storageResponse = await request.post(`${stack.apiUrl}/storage/v1/object/list/receipts`, {
    headers,
    data: { prefix: user.id, limit: 100 },
  })
  await assertResponseOk(storageResponse, 'verificar los recibos borrados')
  expect(await storageResponse.json()).toEqual([])
}

async function openDeleteAccountDialog(page: Page) {
  await page.getByRole('button', { name: 'Eliminar cuenta', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Eliminar cuenta' })
  await expect(dialog).toBeVisible()
  return dialog
}

test.describe('Borrado de cuenta', () => {
  test('rechaza la frase incorrecta en cliente y servidor sin borrar la cuenta ni sus datos', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    const { receiptPath } = await seedAccountData(request, user)
    const stack = getStackEnv()
    const wrongPhrase = `${DELETE_ACCOUNT_PHRASE_PREFIX} ${user.email} extra`

    const serverResponse = await request.post(`${stack.apiUrl}/functions/v1/delete-account`, {
      headers: {
        apikey: stack.publishableKey,
        Authorization: `Bearer ${user.accessToken}`,
        'Content-Type': 'application/json',
      },
      data: { confirmation: wrongPhrase },
    })
    expect(serverResponse.status()).toBe(400)
    expect(await serverResponse.json()).toEqual({
      error: 'Frase de confirmación inválida',
    })

    const loginResponse = await request.post(`${stack.apiUrl}/auth/v1/token?grant_type=password`, {
      headers: {
        apikey: stack.publishableKey,
        'Content-Type': 'application/json',
      },
      data: { email: user.email, password: user.password },
    })
    await assertResponseOk(loginResponse, 'iniciar sesión tras la frase incorrecta')
    await expectOwnDataPresent(request, user, receiptPath)

    await openSettings(page, user)
    const dialog = await openDeleteAccountDialog(page)
    const phrase = `${DELETE_ACCOUNT_PHRASE_PREFIX} ${user.email}`
    const confirmationInput = dialog.getByLabel('Frase de confirmación', { exact: true })
    const confirmButton = dialog.getByRole('button', { name: 'Eliminar mi cuenta', exact: true })

    await expect(dialog.locator('code')).toHaveText(phrase)
    await expect(confirmButton).toBeDisabled()

    await confirmationInput.fill(wrongPhrase)
    await expect(confirmButton).toBeDisabled()

    await confirmationInput.fill(`Eliminar mi cuenta ${user.email}`)
    await expect(confirmButton).toBeDisabled()
    await expect(page.getByRole('status').filter({ hasText: 'Cuenta eliminada' })).toHaveCount(0)

    await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click()
    await expect(dialog).toHaveCount(0)

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Configuración', level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
    await expectOwnDataPresent(request, user, receiptPath)
  })

  test('elimina la cuenta y sus datos con la frase correcta, redirige e impide iniciar sesión después', async ({
    page,
    request,
  }) => {
    const user = await createDisposableUser(request)
    await seedAccountData(request, user)

    await openSettings(page, user)
    const dialog = await openDeleteAccountDialog(page)
    const phrase = `${DELETE_ACCOUNT_PHRASE_PREFIX} ${user.email}`
    const confirmationInput = dialog.getByLabel('Frase de confirmación', { exact: true })
    const confirmButton = dialog.getByRole('button', { name: 'Eliminar mi cuenta', exact: true })

    await expect(dialog.locator('code')).toHaveText(phrase)
    await expect(confirmButton).toBeDisabled()

    await confirmationInput.fill(phrase)
    await expect(confirmButton).toBeEnabled()
    await confirmButton.click()

    await waitForPath(page, '/')
    const successToast = page.getByRole('status').filter({ hasText: 'Cuenta eliminada' })
    await expect(successToast).toBeVisible()
    await expect(successToast).toContainText('Tus datos se borraron correctamente.')
    await expect(page.getByRole('heading', { name: 'Monos Track', level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Iniciar Sesión', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0)

    await expectAccountDataDeleted(request, user)

    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible()
    await submitLoginForm(page, { email: user.email, password: user.password })

    const loginError = page.getByRole('alert').filter({ hasText: 'Error al iniciar sesión.' })
    await expect(loginError).toContainText('Correo o contraseña incorrectos.')
    await waitForPath(page, '/login')
    await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCount(0)
  })
})
