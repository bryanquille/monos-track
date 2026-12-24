import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'supabase/functions/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true,
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: './coverage',
      include: [
        'src/features/**/*.{ts,tsx}',
        'src/shared/{hooks,lib,stores,schemas,utils}/**/*.{ts,tsx}',
      ],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.d.ts',
        'src/features/**/types/**',
        'src/shared/**/types/**',
      ],
      // Umbrales fijados sobre la cobertura medida el 2026-12-15 (ver docs/backlog.md, P1-7).
      // Regla: global redondeado a la baja y cada dominio un punto por debajo de lo medido.
      // Solo se suben: si un cambio los baja, CI falla.
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 75,
        statements: 90,
        'src/features/movements/{api,hooks}/**': {
          lines: 91,
          functions: 99,
          branches: 78,
          statements: 91,
        },
        'src/features/dashboard/{hooks,utils}/**': {
          lines: 99,
          functions: 99,
          branches: 88,
          statements: 99,
        },
        'src/features/auth/{hooks,utils}/**': {
          lines: 99,
          functions: 99,
          branches: 89,
          statements: 97,
        },
        'src/features/settings/{api,hooks,utils}/**': {
          lines: 97,
          functions: 97,
          branches: 90,
          statements: 96,
        },
      },
    },
    env: {
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'test-key',
    },
  },
})
