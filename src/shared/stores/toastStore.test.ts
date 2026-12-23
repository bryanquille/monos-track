import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearToasts,
  dismissToast,
  getToasts,
  MAX_VISIBLE_TOASTS,
  subscribeToToasts,
  toast,
  useToasts,
} from './toastStore'

describe('toastStore', () => {
  beforeEach(() => {
    clearToasts()
  })

  it('encola toasts con la duración por defecto de cada variante', () => {
    const successId = toast.success({ title: 'Éxito', description: 'Listo.' })
    const warningId = toast.warning({ title: 'Aviso', description: 'Revisa algo.' })
    const errorId = toast.error({ title: 'Error', description: 'Falló.' })

    expect(getToasts()).toEqual([
      {
        id: successId,
        variant: 'success',
        title: 'Éxito',
        description: 'Listo.',
        duration: 4000,
      },
      {
        id: warningId,
        variant: 'warning',
        title: 'Aviso',
        description: 'Revisa algo.',
        duration: 6000,
      },
      {
        id: errorId,
        variant: 'error',
        title: 'Error',
        description: 'Falló.',
        duration: 8000,
      },
    ])
  })

  it('permite personalizar la duración y omitir la descripción', () => {
    const id = toast.success({ title: 'Guardado', duration: 1500 })

    expect(getToasts()).toEqual([
      { id, variant: 'success', title: 'Guardado', description: undefined, duration: 1500 },
    ])
  })

  it('descarta un toast por id y notifica a los suscriptores', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeToToasts(listener)

    const id = toast.error({ title: 'Fallo' })
    expect(listener).toHaveBeenCalledTimes(1)

    toast.dismiss(id)
    expect(getToasts()).toHaveLength(0)
    expect(listener).toHaveBeenCalledTimes(2)

    unsubscribe()
    toast.success({ title: 'Otro' })
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('ignora el descarte de un id inexistente y no notifica', () => {
    toast.success({ title: 'Visible' })
    const listener = vi.fn()
    subscribeToToasts(listener)

    dismissToast(999)

    expect(getToasts()).toHaveLength(1)
    expect(listener).not.toHaveBeenCalled()
  })

  it('conserva como máximo los últimos toasts visibles', () => {
    for (let index = 1; index <= MAX_VISIBLE_TOASTS + 1; index += 1) {
      toast.success({ title: `Toast ${index}` })
    }

    expect(getToasts().map((item) => item.title)).toEqual([
      'Toast 2',
      'Toast 3',
      'Toast 4',
      'Toast 5',
    ])
  })

  it('expone los toasts con useToasts y los limpia con clearToasts', () => {
    const { result } = renderHook(() => useToasts())
    expect(result.current).toEqual([])

    act(() => {
      toast.warning({ title: 'Atención' })
    })
    expect(result.current).toHaveLength(1)

    act(() => {
      clearToasts()
    })
    expect(result.current).toEqual([])
  })
})
