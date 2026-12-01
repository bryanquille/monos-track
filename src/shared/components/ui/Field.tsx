import { ChevronDown } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../../utils/cn'

export interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface FieldProps {
  id: string
  label: string
  error?: string
  hint?: string
  required?: boolean
  className?: string
  children: (props: FieldControlProps) => ReactNode
}

export function Field({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: FieldProps) {
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-secondary-light dark:text-neutral-dark"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-red-600 dark:text-red-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="text-xs text-gray-text dark:text-neutral-light/80">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

const fieldClasses =
  'w-full rounded-lg border border-neutral-light/70 bg-white px-3.5 text-sm text-secondary-light transition-colors placeholder:text-gray-text/60 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-gray-text dark:border-white/15 dark:bg-primary-dark/40 dark:text-neutral-dark dark:placeholder:text-neutral-light/40 dark:focus-visible:ring-primary/30 dark:disabled:bg-white/5'

const invalidClasses =
  'border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20 dark:border-red-400'

export interface InputProps extends ComponentPropsWithoutRef<'input'> {
  invalid?: boolean
}

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      className={cn(fieldClasses, 'h-11', invalid && invalidClasses, className)}
      {...props}
    />
  )
}

export interface SelectProps extends ComponentPropsWithoutRef<'select'> {
  invalid?: boolean
}

export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          fieldClasses,
          'h-11 appearance-none pr-10',
          invalid && invalidClasses,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={18}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-text dark:text-neutral-light/70"
      />
    </div>
  )
}

export interface TextareaProps extends ComponentPropsWithoutRef<'textarea'> {
  invalid?: boolean
}

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        fieldClasses,
        'min-h-28 resize-y py-2.5',
        invalid && invalidClasses,
        className,
      )}
      {...props}
    />
  )
}
