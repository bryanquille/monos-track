# Sesiones de OpenCode (privadas, por dispositivo)

Los transcripts de OpenCode son material privado de cada equipo. **Nunca se versionan en este repositorio**, ni en el árbol de trabajo ni en la historia de Git.

Este documento explica cómo se archivan, qué debe hacer un equipo nuevo y cómo actuar si Git intenta fusionar historia antigua.

## Regla de oro

- No commitear `session-*.md` ni `session-*.json`.
- No subir el archivo de sesiones al repositorio.
- No sincronizar `~/.local/share/opencode` entre equipos: SQLite + WAL se puede corromper.
- Cada equipo tiene su propio archivo local y su propio respaldo.

## Estado del repositorio

El 2026-12-10 se eliminaron los transcripts del árbol y de la historia con `git-filter-repo`. La reescritura quedó en el commit `7cb6d8473cc5f59f969f83d03f71234a50ba906b`; la documentación se añadió en `620e9d9c2ea00fc6858ce5b55a1b74480ff16aa3`.

Verificado el 2026-12-10: el repositorio público solo tiene `main`; el SHA antiguo `05c4418` ya no resuelve (`422 No commit found` en la API y `404` en raw); no hay tags, releases ni forks.

GitHub puede seguir sirviendo commits antiguos por SHA durante un tiempo, aunque ya no estén en `main`. Por eso:

- No uses clones antiguos para hacer merge.
- No publiques ramas de respaldo que contengan transcripts.
- Si un SHA antiguo vuelve a devolver contenido, hay que pedir la limpieza a GitHub Support.

## Rama `ui-ux-experiments` eliminada

El 2026-12-10 se eliminó la rama experimental `ui-ux-experiments` en local y en remoto. No se fusionó con `main`; su trabajo queda descartado.

Si en otro equipo todavía existe la rama local o el ref remoto obsoleto:

```bash
git branch -D ui-ux-experiments
git branch -dr origin/ui-ux-experiments
git fetch origin --prune
```

Comprobar que ya no aparece:

```bash
git branch -a
git ls-remote --heads origin
```

El remoto debe mostrar solo `main`. No recrear, pushear ni fusionar `ui-ux-experiments` sin una petición explícita.

## Organización por dispositivo

| Equipo         | Slug             | Ruta Linux/WSL                       | Ruta Windows                                     |
| -------------- | ---------------- | ------------------------------------ | ------------------------------------------------ |
| PC Ubuntu      | `pc-ubuntu`      | `~/opencode-sessions-pc-ubuntu`      | —                                                |
| Laptop Windows | `laptop-windows` | `~/opencode-sessions-laptop-windows` | `%USERPROFILE%\opencode-sessions-laptop-windows` |
| PC Windows     | `pc-windows`     | `~/opencode-sessions-pc-windows`     | `%USERPROFILE%\opencode-sessions-pc-windows`     |

Los slugs evitan colisiones y permiten consolidar los tres archivos sin renombrar nada.

## Estructura de cada archivo local

```text
opencode-sessions-<slug>/
├── README.md
├── device.json          # { "device": "<slug>", "redact": true }
├── bin/
│   └── session-archive.mjs
├── manifest.json        # metadatos, rutas, tamaños, hashes
├── index.md             # tabla legible generada desde el manifiesto
├── _inbox/              # exports manuales pendientes
├── monos-track/
│   └── AAAA/
│       └── MM/
│           ├── AAAA-MM-DD-HHmm-<titulo>-<shortid>.json
│           └── AAAA-MM-DD-HHmm-<titulo>-<shortid>.md
└── legacy/              # snapshots antiguos, solo privados
```

El script `session-archive.mjs` **no se versiona en este repo**. Vive en el archivo privado de cada equipo. Para un equipo nuevo, cópialo desde una copia privada (USB o disco cifrado), nunca desde el repositorio.

## Exportar y archivar

### Linux, macOS o WSL

```bash
mkdir -p ~/opencode-sessions-<slug>/_inbox
cd /ruta/al/proyecto

opencode session list --format json
opencode session export ses_xxx > ~/opencode-sessions-<slug>/_inbox/ses_xxx.json

node ~/opencode-sessions-<slug>/bin/session-archive.mjs ingest \
  ~/opencode-sessions-<slug>/_inbox/ses_xxx.json

node ~/opencode-sessions-<slug>/bin/session-archive.mjs verify
```

### Windows PowerShell

```powershell
$root = "$env:USERPROFILE\opencode-sessions-<slug>"
New-Item -ItemType Directory -Force -Path "$root\_inbox" | Out-Null
cd C:\ruta\al\proyecto

opencode session list --format json
opencode session export ses_xxx | Set-Content -Encoding utf8 "$root\_inbox\ses_xxx.json"

node "$root\bin\session-archive.mjs" ingest "$root\_inbox\ses_xxx.json"
node "$root\bin\session-archive.mjs" verify
```

`opencode session export` escribe el JSON por stdout; la redirección o `Set-Content` es el paso manual. El script tolera el BOM que agrega PowerShell 5.1.

## Comandos del script

```bash
node bin/session-archive.mjs ingest <archivo.json> [--project <slug>] [--no-redact]
node bin/session-archive.mjs ingest --all _inbox
node bin/session-archive.mjs index
node bin/session-archive.mjs verify
node bin/session-archive.mjs list
node bin/session-archive.mjs redact-file <entrada> <salida>
```

- `ingest`: archiva una exportación y genera el Markdown.
- `ingest --all`: procesa todos los `.json` de `_inbox/`.
- `index`: regenera `index.md` desde `manifest.json`.
- `verify`: comprueba archivos, hashes, IDs y que no queden secretos.
- `list`: muestra las sesiones archivadas.
- `redact-file`: redacta un archivo de texto suelto.

Después de ingerir, borra el JSON original de `_inbox/`: el archivo redactado ya está en el proyecto y el original sigue en la base local de OpenCode.

## Nombres

```text
AAAA-MM-DD-HHmm-<titulo>-<shortid>.json
AAAA-MM-DD-HHmm-<titulo>-<shortid>.md
```

- Fecha y hora: creación de la sesión, en hora local del equipo.
- Título: sin acentos, minúsculas, caracteres inválidos de Windows reemplazados por `-`, máximo 48 caracteres.
- `shortid`: primeros 8 caracteres del ID; si hay colisión, se alarga.
- Si la sesión se vuelve a exportar, se actualiza el archivo canónico y el manifiesto registra la nueva exportación.

## Privacidad y permisos

- El script redacta por defecto contraseñas de URLs `postgres://`, claves `sb_secret_*`, JWT, claves de API, tokens de GitHub/AWS/Slack y claves privadas. Usa `--no-redact` solo si necesitas una copia literal.
- En Linux, los archivos deben quedar en `600` y los directorios en `700`:

```bash
chmod 700 ~/opencode-sessions-<slug>
find ~/opencode-sessions-<slug> -type d -exec chmod 700 {} \;
find ~/opencode-sessions-<slug> -type f -exec chmod 600 {} \;
```

- En Windows, si el equipo es compartido, restringe la carpeta a tu usuario:

```powershell
icacls "$env:USERPROFILE\opencode-sessions-<slug>" /inheritance:r /grant:r "$env:USERNAME:(OI)(CI)F"
```

- Respalda en un disco cifrado o con una copia manual periódica. No subas el archivo a Git, a un repo público ni a un servicio de sincronización no cifrado.

## Equipo nuevo: checklist

1. Clonar el repo y crear `.env` con `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Crear `opencode-sessions-<slug>` con `_inbox/`, `monos-track/`, `legacy/` y `bin/`.
3. Copiar `session-archive.mjs` desde una copia privada.
4. Crear `device.json`:

```json
{
  "device": "<slug>",
  "redact": true
}
```

5. Confirmar Node.js 20 o superior.
6. Exportar una sesión, ingerirla y ejecutar `verify`.
7. Configurar Git para no crear merges accidentales:

```bash
git config pull.ff only
```

8. Confirmar que `git status` no muestra ningún `session-*`.

## Si `git pull` pide merge o conflictos

No resolver el merge, no commitearlo y no pushearlo. Un merge normal reinsertaría la historia antigua y volvería a subir los transcripts.

Si no hay trabajo local pendiente, re-clonar es lo más seguro:

```powershell
Rename-Item monos-track monos-track-old-2026-12-10
git clone git@github.com:bryanquille/monos-track.git monos-track
Copy-Item monos-track-old-2026-12-10\.env monos-track\.env
cd monos-track
git log --oneline -5
git ls-files | Select-String '^session-'
```

Alternativa con reset, después de respaldar el trabajo local:

```bash
git merge --abort          # si hay un merge en curso
git fetch origin --prune
git reset --hard origin/main
git status --short --branch
```

No usar `git clean -fdx`: borraría `.env` y otros archivos locales.

Si hay commits locales sin pushear, guárdalos antes con `git bundle` y `git format-patch`, y reaplícalos sobre el `main` nuevo. No pushees la rama de respaldo al repo público.

## Si aparecen `session-*` en el repo

1. Parar.
2. Moverlos al archivo privado del equipo.
3. No commitearlos.
4. Revisar si ya están en la historia y avisar antes de volver a reescribir.

## Consolidar y respaldar

Cada equipo mantiene su propia raíz. Si algún día quieres buscar en todas:

```text
opencode-sessions-all/
├── pc-ubuntu/       # copia de ~/opencode-sessions-pc-ubuntu
├── laptop-windows/  # copia de %USERPROFILE%\opencode-sessions-laptop-windows
└── pc-windows/      # copia de %USERPROFILE%\opencode-sessions-pc-windows
```

No hace falta renombrar nada: los slugs y los IDs evitan colisiones.

## Referencias

- [Backlog](backlog.md) — P1-17.
- [AGENTS.md](../AGENTS.md) — convenciones del repo.
