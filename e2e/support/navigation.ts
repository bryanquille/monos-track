import type { Page } from '@playwright/test'

interface WaitForPathOptions {
  searchParams?: Record<string, string>
}

/**
 * Espera a que la app termine de navegar a una ruta concreta, opcionalmente
 * comprobando parámetros de búsqueda. Evita depender de tiempos fijos.
 */
export async function waitForPath(
  page: Page,
  pathname: string,
  options: WaitForPathOptions = {},
): Promise<void> {
  const expectedParams = Object.entries(options.searchParams ?? {})

  await page.waitForURL((url) => {
    if (url.pathname !== pathname) return false

    return expectedParams.every(([key, value]) => url.searchParams.get(key) === value)
  })
}
