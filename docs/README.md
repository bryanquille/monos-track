# Documentación

Índice de documentación técnica y de producto de Monos Track.

## Contenido

- [Auditoría de la aplicación — 2026-11-29](audits/2026-11-29-app-review.md)
- [Backlog](backlog.md)
- [E2E con Playwright en CI](e2e.md)
- [Feature: Settings](features/settings.md)
- [Sesiones de OpenCode (privadas, por dispositivo)](opencode-sessions.md)

## Convenciones

- `audits/` — snapshots de revisiones. No se reescriben: si cambia el estado, se añade un addendum o una nueva auditoría con otra fecha.
- `features/` — specs de features. Se actualizan mientras la feature está en curso.
- `backlog.md` — fuente de verdad del trabajo pendiente mientras no se use GitHub Issues; refleja el estado de `main`.
- Las ramas experimentales no cuentan como integradas hasta que se fusionen explícitamente con `main`.
- Estados: `Pendiente`, `En curso`, `Hecho`, `Descartado`.
- Cada hallazgo tiene un ID estable (`P0-1`, `P1-2`, `S-3`) para poder referenciarlo desde el código, el spec o una conversación.
