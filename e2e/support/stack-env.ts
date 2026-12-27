import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const STACK_ENV_PATH = path.join(REPO_ROOT, '.e2e', 'stack.env')

export interface StackEnv {
  apiUrl: string
  publishableKey: string
  secretKey: string
  workdir: string
}

function parseEnvFile(raw: string): Record<string, string> {
  const values: Record<string, string> = {}

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const separatorIndex = trimmed.indexOf('=')
    if (separatorIndex === -1) continue

    const key = trimmed.slice(0, separatorIndex).trim()
    let value = trimmed.slice(separatorIndex + 1).trim()

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    values[key] = value
  }

  return values
}

/**
 * Lee las variables que deja `.e2e/stack.env` tras `pnpm e2e:stack:start`.
 * El archivo está ignorado por git; los tests nunca hardcodean claves.
 */
export function getStackEnv(): StackEnv {
  if (!existsSync(STACK_ENV_PATH)) {
    throw new Error(
      'No se encontró .e2e/stack.env. Ejecuta "pnpm e2e:stack:start" antes de lanzar los E2E.',
    )
  }

  const values = parseEnvFile(readFileSync(STACK_ENV_PATH, 'utf8'))
  const apiUrl = values.E2E_API_URL ?? values.VITE_SUPABASE_URL
  const publishableKey = values.E2E_PUBLISHABLE_KEY ?? values.VITE_SUPABASE_PUBLISHABLE_KEY

  if (!apiUrl || !publishableKey) {
    throw new Error(
      '.e2e/stack.env no contiene E2E_API_URL/E2E_PUBLISHABLE_KEY. Vuelve a ejecutar "pnpm e2e:stack:start".',
    )
  }

  return {
    apiUrl,
    publishableKey,
    secretKey: values.E2E_SECRET_KEY ?? '',
    workdir: values.E2E_WORKDIR ?? '',
  }
}
