import { expect, test, type Locator, type Page } from '@playwright/test'
import { createDisposableUser, loginByUi } from './support/auth'
import { seedMovements, type SeedMovement } from './support/movements'

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const

interface CalendarPeriod {
  year: number
  monthIndex: number
}

function getCurrentPeriod(): CalendarPeriod {
  const now = new Date()
  return { year: now.getFullYear(), monthIndex: now.getMonth() }
}

function addMonths(period: CalendarPeriod, offset: number): CalendarPeriod {
  const date = new Date(period.year, period.monthIndex + offset, 1)
  return { year: date.getFullYear(), monthIndex: date.getMonth() }
}

function dateInPeriod(period: CalendarPeriod): string {
  const date = new Date(period.year, period.monthIndex, 15)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function monthOption(monthIndex: number): string {
  return MONTH_NAMES[monthIndex].toLowerCase()
}

function monthLabel(monthIndex: number): string {
  return MONTH_NAMES[monthIndex]
}

function getSummaryCard(page: Page, title: string): Locator {
  return page.locator('article').filter({
    has: page.getByRole('heading', { name: title, exact: true }),
  })
}

function getDoughnutLegendItems(page: Page): Locator {
  return page.locator('ul > li').filter({ hasText: '%' })
}

function getHigherExpensesSection(page: Page): Locator {
  return page.locator('article').filter({
    has: page.getByRole('heading', { name: 'Top 5 - Mayores Gastos', exact: true }),
  })
}

function getHigherExpenseItems(page: Page): Locator {
  return getHigherExpensesSection(page).locator(':scope > div > div')
}

async function expectCanvasRendered(canvas: Locator): Promise<void> {
  await expect(canvas).toBeVisible()
  await expect
    .poll(() =>
      canvas.evaluate((element) => {
        if (!(element instanceof HTMLCanvasElement)) return false
        if (element.width === 0 || element.height === 0) return false
        const context = element.getContext('2d')
        if (!context) return false
        const { data } = context.getImageData(0, 0, element.width, element.height)
        for (let index = 3; index < data.length; index += 4) {
          if (data[index] !== 0) return true
        }
        return false
      }),
    )
    .toBe(true)
}

async function expectChartsRendered(page: Page, expectedCount: number): Promise<void> {
  const canvases = page.locator('canvas')
  await expect(canvases).toHaveCount(expectedCount)
  for (let index = 0; index < expectedCount; index += 1) {
    await expectCanvasRendered(canvases.nth(index))
  }
}

async function selectFilters(page: Page, year: string, month: string): Promise<void> {
  await page.getByLabel('Año', { exact: true }).selectOption(year)
  await page.getByLabel('Mes', { exact: true }).selectOption(month)
}

test.describe('Dashboard', () => {
  test('muestra el estado vacío para un usuario sin movimientos', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    const current = getCurrentPeriod()

    await loginByUi(page, user)

    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(page.getByText('Resumen de Finanzas')).toBeVisible()
    await expect(page.getByText('Bienvenido,')).toBeVisible()
    await expect(page.getByText(user.lastName)).toBeVisible()
    await expect(
      page.getByText(`${monthLabel(current.monthIndex)}, ${current.year}`, { exact: true }),
    ).toBeVisible()

    const yearFilter = page.getByLabel('Año', { exact: true })
    const monthFilter = page.getByLabel('Mes', { exact: true })
    await expect(yearFilter).toHaveValue(String(current.year))
    await expect(monthFilter).toHaveValue(monthOption(current.monthIndex))
    await expect(yearFilter.getByRole('option', { name: 'Escoger un año' })).toHaveCount(1)
    await expect(monthFilter.getByRole('option', { name: 'Escoge un mes' })).toHaveCount(1)

    const incomesCard = getSummaryCard(page, 'Ingresos')
    const expensesCard = getSummaryCard(page, 'Gastos')
    const balanceCard = getSummaryCard(page, 'Balance')

    await expect(incomesCard).toContainText('$0.00')
    await expect(incomesCard).toContainText('0.00% desde el mes pasado')
    await expect(expensesCard).toContainText('$0.00')
    await expect(expensesCard).toContainText('0.00% desde el mes pasado')
    await expect(balanceCard).toContainText('$0.00')
    await expect(balanceCard).toContainText('Última actualización')

    await expect(page.getByRole('heading', { name: 'Gastos por categoría' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Top 5 - Mayores Gastos' })).toBeVisible()
    await expect(
      page.getByText('No hay gastos registrados en el periodo seleccionado.'),
    ).toHaveCount(2)
    await expect(getDoughnutLegendItems(page)).toHaveCount(0)
    await expectChartsRendered(page, 1)
  })

  test('muestra resumen, gráficos y top 5 con datos del mes actual', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    const current = getCurrentPeriod()
    const previousMonth = addMonths(current, -1)
    const currentDate = dateInPeriod(current)
    const previousDate = dateInPeriod(previousMonth)

    const movements: SeedMovement[] = [
      {
        kind: 'income',
        amount: 3000,
        date: currentDate,
        category: 'salary',
        paymentMethod: 'deposit',
        description: 'Nómina actual',
      },
      {
        kind: 'expense',
        amount: 200,
        date: currentDate,
        category: 'food',
        paymentMethod: 'cash',
        description: 'Alimentación actual',
      },
      {
        kind: 'expense',
        amount: 800,
        date: currentDate,
        category: 'housing',
        paymentMethod: 'transfer',
        description: 'Vivienda actual',
      },
      {
        kind: 'expense',
        amount: 50,
        date: currentDate,
        category: 'transport',
        paymentMethod: 'cash',
        description: 'Transporte actual',
      },
      {
        kind: 'income',
        amount: 2000,
        date: previousDate,
        category: 'salary',
        paymentMethod: 'deposit',
        description: 'Nómina anterior',
      },
      {
        kind: 'expense',
        amount: 100,
        date: previousDate,
        category: 'food',
        paymentMethod: 'cash',
        description: 'Alimentación anterior',
      },
      {
        kind: 'expense',
        amount: 600,
        date: previousDate,
        category: 'housing',
        paymentMethod: 'transfer',
        description: 'Vivienda anterior',
      },
    ]

    await seedMovements(request, user, movements)
    await loginByUi(page, user)

    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()

    const incomesCard = getSummaryCard(page, 'Ingresos')
    const expensesCard = getSummaryCard(page, 'Gastos')
    const balanceCard = getSummaryCard(page, 'Balance')

    await expect(incomesCard).toContainText('$3000.00')
    await expect(incomesCard).toContainText('+50.00% desde el mes pasado')
    await expect(expensesCard).toContainText('$1050.00')
    await expect(expensesCard).toContainText('+50.00% desde el mes pasado')
    await expect(balanceCard).toContainText('$1950.00')
    await expect(balanceCard).toContainText('Última actualización')

    const legendItems = getDoughnutLegendItems(page)
    await expect(legendItems).toHaveCount(3)

    const housingLegend = legendItems.filter({ hasText: 'Vivienda' })
    await expect(housingLegend).toContainText('$800.00')
    await expect(housingLegend).toContainText('76.19%')

    const foodLegend = legendItems.filter({ hasText: 'Alimentación' })
    await expect(foodLegend).toContainText('$200.00')
    await expect(foodLegend).toContainText('19.05%')

    const transportLegend = legendItems.filter({ hasText: 'Transporte' })
    await expect(transportLegend).toContainText('$50.00')
    await expect(transportLegend).toContainText('4.76%')

    const topExpenseItems = getHigherExpenseItems(page)
    await expect(topExpenseItems).toHaveCount(3)

    const housingTopExpense = topExpenseItems.filter({ hasText: 'Vivienda' })
    await expect(housingTopExpense).toContainText('$800.00')
    await expect(housingTopExpense).toContainText('$600.00')
    await expect(housingTopExpense).toContainText('aumentó')
    await expect(housingTopExpense).toContainText('33.33%')

    const foodTopExpense = topExpenseItems.filter({ hasText: 'Alimentación' })
    await expect(foodTopExpense).toContainText('$200.00')
    await expect(foodTopExpense).toContainText('$100.00')
    await expect(foodTopExpense).toContainText('aumentó')
    await expect(foodTopExpense).toContainText('100.00%')

    const transportTopExpense = topExpenseItems.filter({ hasText: 'Transporte' })
    await expect(transportTopExpense).toContainText('$50.00')
    await expect(transportTopExpense).toContainText('$0.00')
    await expect(transportTopExpense).toContainText('Nuevo gasto')

    await expectChartsRendered(page, 2)

    await page.reload()

    await expect(page.getByRole('heading', { name: 'Panel principal' })).toBeVisible()
    await expect(getSummaryCard(page, 'Ingresos')).toContainText('$3000.00')
    await expect(getSummaryCard(page, 'Gastos')).toContainText('$1050.00')
    await expect(getSummaryCard(page, 'Balance')).toContainText('$1950.00')
    await expect(getDoughnutLegendItems(page)).toHaveCount(3)
    await expectChartsRendered(page, 2)
  })

  test('filtra el dashboard por mes, año y vistas anual/sin año', async ({ page, request }) => {
    const user = await createDisposableUser(request)
    const current = getCurrentPeriod()
    const previousMonth = addMonths(current, -1)
    const previousYearSameMonth: CalendarPeriod = {
      year: current.year - 1,
      monthIndex: current.monthIndex,
    }

    const movements: SeedMovement[] = [
      {
        kind: 'income',
        amount: 5000,
        date: dateInPeriod(current),
        category: 'salary',
        paymentMethod: 'deposit',
        description: 'Nómina mes actual',
      },
      {
        kind: 'expense',
        amount: 300,
        date: dateInPeriod(current),
        category: 'food',
        paymentMethod: 'cash',
        description: 'Alimentación mes actual',
      },
      {
        kind: 'expense',
        amount: 1200,
        date: dateInPeriod(current),
        category: 'housing',
        paymentMethod: 'transfer',
        description: 'Vivienda mes actual',
      },
      {
        kind: 'income',
        amount: 4000,
        date: dateInPeriod(previousMonth),
        category: 'salary',
        paymentMethod: 'deposit',
        description: 'Nómina mes anterior',
      },
      {
        kind: 'expense',
        amount: 250,
        date: dateInPeriod(previousMonth),
        category: 'transport',
        paymentMethod: 'cash',
        description: 'Transporte mes anterior',
      },
      {
        kind: 'expense',
        amount: 750,
        date: dateInPeriod(previousMonth),
        category: 'entertainment',
        paymentMethod: 'credit_card',
        description: 'Ocio mes anterior',
      },
      {
        kind: 'income',
        amount: 2000,
        date: dateInPeriod(previousYearSameMonth),
        category: 'freelance',
        paymentMethod: 'transfer',
        description: 'Honorarios año anterior',
      },
      {
        kind: 'expense',
        amount: 500,
        date: dateInPeriod(previousYearSameMonth),
        category: 'health',
        paymentMethod: 'cash',
        description: 'Salud año anterior',
      },
    ]

    await seedMovements(request, user, movements)
    await loginByUi(page, user)

    await expect(getSummaryCard(page, 'Ingresos')).toContainText('$5000.00')
    await expect(getSummaryCard(page, 'Gastos')).toContainText('$1500.00')
    await expect(getSummaryCard(page, 'Balance')).toContainText('$3500.00')

    if (previousMonth.year !== current.year) {
      await page.getByLabel('Año', { exact: true }).selectOption(String(previousMonth.year))
    }
    await page
      .getByLabel('Mes', { exact: true })
      .selectOption(monthOption(previousMonth.monthIndex))

    await expect(getSummaryCard(page, 'Ingresos')).toContainText('$4000.00')
    await expect(getSummaryCard(page, 'Gastos')).toContainText('$1000.00')
    await expect(getSummaryCard(page, 'Balance')).toContainText('$3000.00')

    const previousMonthLegend = getDoughnutLegendItems(page)
    await expect(previousMonthLegend).toHaveCount(2)
    const entertainmentLegend = previousMonthLegend.filter({
      hasText: 'Entretenimiento y Ocio',
    })
    await expect(entertainmentLegend).toContainText('$750.00')
    await expect(entertainmentLegend).toContainText('75.00%')
    const transportLegend = previousMonthLegend.filter({ hasText: 'Transporte' })
    await expect(transportLegend).toContainText('$250.00')
    await expect(transportLegend).toContainText('25.00%')
    await expect(previousMonthLegend.filter({ hasText: 'Alimentación' })).toHaveCount(0)

    const previousMonthTopExpenses = getHigherExpenseItems(page)
    await expect(previousMonthTopExpenses).toHaveCount(2)
    await expect(
      previousMonthTopExpenses.filter({ hasText: 'Entretenimiento y Ocio' }),
    ).toContainText('$750.00')
    await expect(previousMonthTopExpenses.filter({ hasText: 'Transporte' })).toContainText(
      '$250.00',
    )

    await selectFilters(
      page,
      String(previousYearSameMonth.year),
      monthOption(previousYearSameMonth.monthIndex),
    )

    await expect(getSummaryCard(page, 'Ingresos')).toContainText('$2000.00')
    await expect(getSummaryCard(page, 'Gastos')).toContainText('$500.00')
    await expect(getSummaryCard(page, 'Balance')).toContainText('$1500.00')

    const previousYearLegend = getDoughnutLegendItems(page)
    await expect(previousYearLegend).toHaveCount(1)
    await expect(previousYearLegend.filter({ hasText: 'Salud y Cuidado' })).toContainText('$500.00')
    await expect(previousYearLegend.filter({ hasText: 'Salud y Cuidado' })).toContainText('100.00%')
    await expect(getHigherExpenseItems(page)).toHaveCount(1)
    await expect(getHigherExpenseItems(page).filter({ hasText: 'Salud y Cuidado' })).toContainText(
      '$500.00',
    )

    const includesPreviousMonth = previousMonth.year === current.year
    const annualExpenses = [
      { label: 'Vivienda', amount: 1200 },
      { label: 'Alimentación', amount: 300 },
      ...(includesPreviousMonth
        ? [
            { label: 'Entretenimiento y Ocio', amount: 750 },
            { label: 'Transporte', amount: 250 },
          ]
        : []),
    ]
    const annualExpenseTotal = annualExpenses.reduce((total, item) => total + item.amount, 0)
    const annualIncomes = includesPreviousMonth ? 9000 : 5000
    const annualBalance = annualIncomes - annualExpenseTotal

    await selectFilters(page, String(current.year), 'nomonthselected')

    await expect(getSummaryCard(page, 'Ingresos')).toContainText(`$${annualIncomes.toFixed(2)}`)
    await expect(getSummaryCard(page, 'Gastos')).toContainText(`$${annualExpenseTotal.toFixed(2)}`)
    await expect(getSummaryCard(page, 'Balance')).toContainText(`$${annualBalance.toFixed(2)}`)

    const annualLegend = getDoughnutLegendItems(page)
    await expect(annualLegend).toHaveCount(annualExpenses.length)
    for (const expense of annualExpenses) {
      const legendItem = annualLegend.filter({ hasText: expense.label })
      await expect(legendItem).toContainText(`$${expense.amount.toFixed(2)}`)
      await expect(legendItem).toContainText(
        `${((expense.amount / annualExpenseTotal) * 100).toFixed(2)}%`,
      )
    }
    const annualTopExpenses = getHigherExpensesSection(page)
    await expect(annualTopExpenses).toContainText(/Gasto\s+año\s+anterior:/)
    await expect(getHigherExpenseItems(page).filter({ hasText: 'Vivienda' })).toContainText(
      '$1200.00',
    )

    await page.getByLabel('Año', { exact: true }).selectOption('noYearSelected')

    for (const cardTitle of ['Ingresos', 'Gastos', 'Balance']) {
      const card = getSummaryCard(page, cardTitle)
      await expect(card).toContainText('$--,--')
      await expect(card).toContainText('Selecciona un año para ver la información')
    }
    await expect(
      page.getByText('Selecciona un año para ver los gastos por categoría'),
    ).toBeVisible()
    await expect(page.getByText('Selecciona un año para ver los mayores gastos.')).toBeVisible()
    await expect(getDoughnutLegendItems(page)).toHaveCount(0)
    await expectChartsRendered(page, 1)
  })
})
