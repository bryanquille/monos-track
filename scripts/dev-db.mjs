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

const HELP = `Uso: pnpm db:local [opciones]

Opciones:
  --reset              Inicia el stack y reinicia la base con las migraciones.
  --stop               Detiene el stack temporal y elimina el workdir.
  --legacy-storage     Fuerza storage v1.80.0 (Windows/WSL lo usa por defecto).
  --help               Muestra esta ayuda.

Entorno:
  - Windows/WSL: storage v1.80.0 por el segfault de Alpine + Node 26.
  - Linux nativo: usa storage del repo (.temp, v1.100.0) o el default del CLI.
  - Si Linux nativo tambien falla, usa --legacy-storage.
  - Requiere Docker y pnpm install; no ejecutar junto a pnpm db:start.
`

function parseArgs(argv) {
  const options = { reset: false, stop: false, legacyStorage: false, help: false }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]

    if (arg === '--reset' || arg === '-r') {
      options.reset = true
    } else if (arg === '--stop' || arg === '-s') {
      options.stop = true
    } else if (arg === '--legacy-storage') {
      options.legacyStorage = true
    } else if (arg === '--help' || arg === '-h') {
      options.help = true
    } else {
      throw new Error(`Opcion desconocida: ${arg}`)
    }
  }

  if (options.reset && options.stop) {
    throw new Error('Usa --reset o --stop, no ambos.')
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

function main() {
  const options = parseArgs(process.argv.slice(2))

  if (options.help) {
    console.log(HELP)
    return
  }

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const srcSupabase = path.join(repoRoot, 'supabase')
  const srcTemp = path.join(srcSupabase, '.temp')
  let cliPath

  try {
    cliPath = createRequire(import.meta.url).resolve('supabase/dist/supabase.js')
  } catch {
    throw new Error("No se encontro la CLI de Supabase. Ejecuta 'pnpm install'.")
  }

  const workdir = path.join(tmpdir(), 'monos-track-local')
  const dstSupabase = path.join(workdir, 'supabase')
  const dstConfig = path.join(dstSupabase, 'config.jsonc')
  const dstTemp = path.join(dstSupabase, '.temp')
  const legacyStorage =
    options.legacyStorage || process.platform === 'win32' || isWsl()

  if (!existsSync(srcSupabase)) {
    throw new Error(`No se encontro la carpeta supabase en ${srcSupabase}.`)
  }

  const runSupabase = (args, { allowFailure = false } = {}) => {
    const result = spawnSync(process.execPath, [cliPath, ...args], {
      cwd: repoRoot,
      stdio: 'inherit',
    })

    if (result.error) throw result.error
    if (!allowFailure && result.status !== 0) {
      throw new Error(`supabase ${args[0]} fallo con codigo ${result.status ?? 1}.`)
    }

    return result.status ?? 1
  }

  if (options.stop) {
    if (!existsSync(workdir)) {
      console.log(`No hay stack temporal en ${workdir}.`)
      return
    }

    console.log('Deteniendo stack temporal...')
    runSupabase(['stop', '--workdir', workdir, '--no-backup'], {
      allowFailure: true,
    })
    rmSync(workdir, { recursive: true, force: true })
    console.log('Stack temporal detenido y workdir eliminado.')
    return
  }

  if (existsSync(workdir)) {
    console.log('Deteniendo stack temporal anterior...')
    runSupabase(['stop', '--workdir', workdir, '--no-backup'], {
      allowFailure: true,
    })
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

  const lines = readFileSync(dstConfig, 'utf8').split(/\r?\n/)
  let inSeed = false
  let inRealtime = false
  let seedChanged = false
  let realtimeChanged = false

  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*"seed"\s*:\s*\{/.test(lines[i])) {
      inSeed = true
      inRealtime = false
      continue
    }

    if (/^\s*"realtime"\s*:\s*\{/.test(lines[i])) {
      inRealtime = true
      inSeed = false
      continue
    }

    if (inSeed && /^(\s*"enabled"\s*:\s*)(true|false)/.test(lines[i])) {
      if (lines[i].includes('true')) {
        lines[i] = lines[i].replace('true', 'false')
      }
      inSeed = false
      seedChanged = true
    } else if (inRealtime && /^(\s*"enabled"\s*:\s*)true/.test(lines[i])) {
      lines[i] = lines[i].replace('true', 'false')
      inRealtime = false
      realtimeChanged = true
    }
  }

  if (!seedChanged) throw new Error(`No se pudo desactivar seed en ${dstConfig}.`)
  if (!realtimeChanged) throw new Error(`No se pudo desactivar realtime en ${dstConfig}.`)
  writeFileSync(dstConfig, lines.join('\n'), 'utf8')

  console.log(`Workdir temporal: ${workdir}`)
  console.log(legacyStorage ? `Storage: ${STORAGE_VERSION} (legacy)` : 'Storage: version del repo')
  console.log('Realtime/seed: desactivados solo en el workdir temporal')
  console.log('Iniciando Supabase local...')
  runSupabase(['start', '--workdir', workdir, '-x', EXCLUDE])

  if (options.reset) {
    console.log('Reiniciando base local con migraciones...')
    runSupabase(['db', 'reset', '--workdir', workdir])
  }

  runSupabase(['status', '--workdir', workdir])
  console.log('Para detener y limpiar: pnpm db:local --stop')
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
