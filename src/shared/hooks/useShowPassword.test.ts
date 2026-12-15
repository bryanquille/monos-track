import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useShowPassword } from './useShowPassword'

describe('useShowPassword', () => {
  it('alterna la visibilidad de la contraseña', () => {
    const { result } = renderHook(() => useShowPassword())

    expect(result.current.showPassword).toBe(false)

    act(() => result.current.toggleShowPassword())
    expect(result.current.showPassword).toBe(true)

    act(() => result.current.toggleShowPassword())
    expect(result.current.showPassword).toBe(false)
  })
})
