import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const EXCLUDE =
  'realtime,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor'
const VERSION_FILES = ['postgres-version', 'gotrue-version', 'rest-version', 'cli-latest']
const STORAGE_VERSION = 'v1.80.0'
const STORAGE_MIGRATION = 'revoke-grants-to-unused-operations'
const E2E_SEED = './seed.e2e.sql'
const SIGN_IN_RATE_LIMIT = 1000
const TOKEN_REFRESH_RATE_LIMIT = 1000

const HELP = `Uso: pnpm e2e:stack:start | pnpm e2e:stack:stop

Opciones:
  --stop               Detiene el stack E2E y elimina el workdir temporal.
  --legacy-storage     Fuerza storage v1.80.0 (Windows/WSL lo usa por defecto).
  --help               Muestra esta ayuda.

Entorno:
  - Requiere Docker y pnpm install; no ejecutar junto a otra instancia local de Supabase en los mismos puertos.
  - Usa un workdir temporal propio (/tmp/monos-track-e2e) con supabase/seed.e2e.sql.
  - No modifica supabase/config.jsonc ni el seed de desarrollo.
  - Al arrancar escribe .e2e/stack.env (ignorado por git) con las variables para la app.
`

function parseArgs(argv) {
  const options = { stop: false, legacyStorage: false, help: false }

  for (const arg of argv) {
    if (arg === '--stop' || arg === '-s') {
      options.stop = true
    } else if (arg === '--legacy-storage') {
      options.legacyStorage = true
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else {
      throw new Error(`Opcion desconocida: ${arg}`)
    }
  }

  return options
}

function isWsl() {
  if (process.platform !== 'linux') return false
  if (process.env.WSL_DISTRO_NAME) return true

  try {
    return /microsoft/i.test(readFileSync('/proc/version', 'utf8'))
  } catch {
    return false
  }
}

function patchConfig(configPath) {
  const lines = readFileSync(configPath, 'utf8').split(/\r?\n/)
  let inRealtime = false
  let realtimeChanged = false
  let seedChanged = false
  let signInChanged = false
  let refreshChanged = false

  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*"realtime"\s*:\s*\{/.test(lines[i])) {
      inRealtime = true
      continue
    }

    if (inRealtime && /^\s*"enabled"\s*:\s*true/.test(lines[i])) {
      lines[i] = lines[i].replace('true', 'false')
      inRealtime = false
      realtimeChanged = true
      continue
    }

    if (/"sql_paths"\s*:\s*\[\s*"\.\/seed\.sql"\s*\]/.test(lines[i])) {
      lines[i] = lines[i].replace('./seed.sql', E2E_SEED)
      seedChanged = true
      continue
    }

    if (/"sign_in_sign_ups"\s*:\s*\d+/.test(lines[i])) {
      lines[i] = lines[i].replace(
        /"sign_in_sign_ups"\s*:\s*\d+/,
        `"sign_in_sign_ups": ${SIGN_IN_RATE_LIMIT}`,
      )
      signInChanged = true
      continue
    }

    if (/"token_refresh"\s*:\s*\d+/.test(lines[i])) {
      lines[i] = lines[i].replace(
        /"token_refresh"\s*:\s*\d+/,
        `"token_refresh": ${TOKEN_REFRESH_RATE_LIMIT}`,
      )
      refreshChanged = true
    }
  }

  if (!realtimeChanged) throw new Error('No se pudo desactivar realtime en la configuracion E2E.')
  if (!seedChanged) throw new Error(`No se pudo configurar sql_paths con ${E2E_SEED}.`)
  if (!signInChanged)
    throw new Error('No se pudo ampliar el rate limit de login en la configuracion E2E.')
  if (!refreshChanged)
    throw new Error('No se pudo ampliar el rate limit de refresh en la configuracion E2E.')

  writeFileSync(configPath, lines.join('\n'), 'utf8')
}

function parseStatusEnv(raw) {
  const values = {}

  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match) continue

    let value = match[2].trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    values[match[1]] = value
  }

  return values
}

function main() {
  const options = parseArgs(process.argv.slice(2))

  if (options.help) {
    console.log(HELP)
    return
  }

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const srcSupabase = path.join(repoRoot, 'supabase')
  const srcSeed = path.join(srcSupabase, 'seed.e2e.sql')
  const srcTemp = path.join(srcSupabase, '.temp')
  const workdir = path.join(tmpdir(), 'monos-track-e2e')
  const dstSupabase = path.join(workdir, 'supabase')
  const dstConfig = path.join(dstSupabase, 'config.jsonc')
  const dstTemp = path.join(dstSupabase, '.temp')
  const stackEnvPath = path.join(repoRoot, '.e2e', 'stack.env')
  const legacyStorage = options.legacyStorage || process.platform === 'win32' || isWsl()
  let cliPath

  try {
    cliPath = createRequire(import.meta.url).resolve('supabase/dist/supabase.js')
  } catch {
    throw new Error("No se encontro la CLI de Supabase. Ejecuta 'pnpm install'.")
  }

  const runSupabase = (args, { allowFailure = false, capture = false } = {}) => {
    const result = spawnSync(process.execPath, [cliPath, ...args], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: capture ? 'pipe' : 'inherit',
    })

    if (result.error) throw result.error
    if (result.status !== 0) {
      if (capture) {
        if (result.stdout) console.error(result.stdout)
        if (result.stderr) console.error(result.stderr)
      }
      if (!allowFailure) {
        throw new Error(`supabase ${args[0]} fallo con codigo ${result.status ?? 1}.`)
      }
    }

    return result
  }

  if (options.stop) {
    const hadWorkdir = existsSync(workdir)

    if (hadWorkdir) {
      console.log('Deteniendo stack E2E...')
      runSupabase(['stop', '--workdir', workdir, '--no-backup'], { allowFailure: true })
      rmSync(workdir, { recursive: true, force: true })
    }

    rmSync(stackEnvPath, { force: true })
    console.log(
      hadWorkdir ? 'Stack E2E detenido y workdir eliminado.' : `No hay stack E2E en ${workdir}.`,
    )
    return
  }

  if (!existsSync(srcSupabase)) {
    throw new Error(`No se encontro la carpeta supabase en ${srcSupabase}.`)
  }
  if (!existsSync(srcSeed)) {
    throw new Error(`No se encontro el seed E2E en ${srcSeed}.`)
  }

  if (existsSync(workdir)) {
    console.log('Deteniendo stack E2E anterior...')
    runSupabase(['stop', '--workdir', workdir, '--no-backup'], { allowFailure: true })
    rmSync(workdir, { recursive: true, force: true })
  }

  mkdirSync(workdir, { recursive: true })
  cpSync(srcSupabase, dstSupabase, { recursive: true, force: true })
  rmSync(dstTemp, { recursive: true, force: true })
  mkdirSync(dstTemp, { recursive: true })

  for (const name of VERSION_FILES) {
    const source = path.join(srcTemp, name)
    if (existsSync(source)) cpSync(source, path.join(dstTemp, name))
  }

  if (legacyStorage) {
    writeFileSync(path.join(dstTemp, 'storage-version'), STORAGE_VERSION)
    writeFileSync(path.join(dstTemp, 'storage-migration'), STORAGE_MIGRATION)
  } else {
    for (const name of ['storage-version', 'storage-migration']) {
      const source = path.join(srcTemp, name)
      if (existsSync(source)) cpSync(source, path.join(dstTemp, name))
    }
  }

  patchConfig(dstConfig)

  console.log(`Workdir temporal: ${workdir}`)
  console.log(`Seed E2E: ${E2E_SEED}`)
  console.log(legacyStorage ? `Storage: ${STORAGE_VERSION} (legacy)` : 'Storage: version del repo')
  console.log('Realtime: desactivado solo en el workdir temporal')
  console.log('Iniciando Supabase local E2E...')
  runSupabase(['start', '--workdir', workdir, '-x', EXCLUDE])

  console.log('Reiniciando base local con migraciones y seed E2E...')
  runSupabase(['db', 'reset', '--workdir', workdir])

  const status = runSupabase(['status', '--workdir', workdir, '-o', 'env'], { capture: true })
  const env = parseStatusEnv(status.stdout)
  const apiUrl = env.API_URL ?? env.SUPABASE_URL
  const publishableKey = env.PUBLISHABLE_KEY ?? env.ANON_KEY
  const secretKey = env.SECRET_KEY ?? env.SERVICE_ROLE_KEY

  if (!apiUrl || !publishableKey) {
    throw new Error(
      `No se pudieron leer las variables del stack E2E. Variables disponibles: ${Object.keys(env).join(', ')}`,
    )
  }

  mkdirSync(path.dirname(stackEnvPath), { recursive: true })
  writeFileSync(
    stackEnvPath,
    [
      `E2E_WORKDIR=${workdir}`,
      `E2E_API_URL=${apiUrl}`,
      `E2E_PUBLISHABLE_KEY=${publishableKey}`,
      `E2E_SECRET_KEY=${secretKey ?? ''}`,
      `VITE_SUPABASE_URL=${apiUrl}`,
      `VITE_SUPABASE_PUBLISHABLE_KEY=${publishableKey}`,
    ].join('\n') + '\n',
    'utf8',
  )

  console.log(`API E2E: ${apiUrl}`)
  console.log(`Variables escritas en ${path.relative(repoRoot, stackEnvPath)}`)
  console.log('Usuario seed: e2e@monos-track.test / E2ePassword123!')
  console.log('Para detener y limpiar: pnpm e2e:stack:stop')
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
