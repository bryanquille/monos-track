import { useSyncExternalStore } from 'react'

export type ToastVariant = 'success' | 'warning' | 'error'

export interface ToastOptions {
  title: string
  description?: string
  duration?: number
}

export interface ToastItem {
  id: number
  variant: ToastVariant
  title: string
  description?: string
  duration: number
}

export const MAX_VISIBLE_TOASTS = 4

const DEFAULT_DURATIONS: Record<ToastVariant, number> = {
  success: 4000,
  warning: 6000,
  error: 8000,
}

let toasts: ToastItem[] = []
let nextId = 0
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getToasts() {
  return toasts
}

function pushToast(variant: ToastVariant, options: ToastOptions) {
  const item: ToastItem = {
    id: ++nextId,
    variant,
    title: options.title,
    description: options.description,
    duration: options.duration ?? DEFAULT_DURATIONS[variant],
  }

  toasts = [...toasts, item].slice(-MAX_VISIBLE_TOASTS)
  emit()

  return item.id
}

export function dismissToast(id: number) {
  const next = toasts.filter((item) => item.id !== id)
  if (next.length === toasts.length) return

  toasts = next
  emit()
}

export function clearToasts() {
  toasts = []
  emit()
}

export const toast = {
  success: (options: ToastOptions) => pushToast('success', options),
  warning: (options: ToastOptions) => pushToast('warning', options),
  error: (options: ToastOptions) => pushToast('error', options),
  dismiss: dismissToast,
}

export function useToasts() {
  return useSyncExternalStore(subscribeToToasts, getToasts, getToasts)
}
