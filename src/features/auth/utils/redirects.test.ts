import { describe, expect, it } from 'vitest'
import { DEFAULT_AUTH_REDIRECT, sanitizeRedirect } from './redirects'

describe('sanitizeRedirect', () => {
  it('conserva una ruta interna válida con query y hash', () => {
    expect(sanitizeRedirect('/dashboard/movements?page=2#top')).toBe(
      '/dashboard/movements?page=2#top',
    )
  })

  it('rechaza rutas de autenticación', () => {
    expect(sanitizeRedirect('/login')).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect('/login?redirect=/dashboard')).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it('rechaza URLs absolutas y protocol-relative', () => {
    expect(sanitizeRedirect('https://evil.example')).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect('//evil.example')).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect('/\\evil.example')).toBe(DEFAULT_AUTH_REDIRECT)
  })

  it('rechaza valores que no son strings', () => {
    expect(sanitizeRedirect(undefined)).toBe(DEFAULT_AUTH_REDIRECT)
    expect(sanitizeRedirect(42)).toBe(DEFAULT_AUTH_REDIRECT)
  })
})
