import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from './themeStore'

describe('themeStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useTheme.setState({ isDark: false })
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('empieza en claro y alterna el tema', () => {
    expect(useTheme.getState().isDark).toBe(false)

    useTheme.getState().toggleTheme()

    expect(useTheme.getState().isDark).toBe(true)

    useTheme.getState().toggleTheme()

    expect(useTheme.getState().isDark).toBe(false)
  })

  it('permite fijar el tema de forma explícita', () => {
    useTheme.getState().setTheme(true)

    expect(useTheme.getState().isDark).toBe(true)
  })

  it('persiste la preferencia en localStorage', () => {
    useTheme.getState().setTheme(true)

    const stored = JSON.parse(localStorage.getItem('theme') ?? '{}') as {
      state?: { isDark?: boolean }
    }

    expect(stored.state?.isDark).toBe(true)
  })
})
