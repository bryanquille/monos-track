import { ChevronDown } from 'lucide-react'
import {
  forwardRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type SelectHTMLAttributes,
} from 'react'
import { cn } from '../utils/cn'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  containerClassName?: string
  iconClassName?: string
}

const supportsSelectOpen =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('selector(select:open)')

const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    className,
    containerClassName,
    iconClassName,
    children,
    onChange,
    onBlur,
    onKeyDown,
    onPointerDown,
    ...rest
  },
  ref,
) {
  const [isOpen, setIsOpen] = useState(false)

  function handlePointerDown(event: PointerEvent<HTMLSelectElement>) {
    if (!supportsSelectOpen) setIsOpen(true)
    onPointerDown?.(event)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLSelectElement>) {
    if (!supportsSelectOpen) {
      if (event.key === 'Escape' || event.key === 'Tab') {
        setIsOpen(false)
      } else if (
        event.key === ' ' ||
        event.key === 'Enter' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        setIsOpen(true)
      }
    }

    onKeyDown?.(event)
  }

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    if (!supportsSelectOpen) setIsOpen(false)
    onChange?.(event)
  }

  function handleBlur(event: FocusEvent<HTMLSelectElement>) {
    if (!supportsSelectOpen) setIsOpen(false)
    onBlur?.(event)
  }

  return (
    <div className={cn('relative inline-block w-fit max-w-full', containerClassName)}>
      <select
        ref={ref}
        {...rest}
        className={cn(
          'select-field cursor-pointer appearance-none transition-colors duration-200',
          'focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none',
          className,
        )}
        onBlur={handleBlur}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
      >
        {children}
      </select>
      <ChevronDown
        size={18}
        aria-hidden="true"
        className={cn(
          'select-chevron pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2',
          'text-gray-text transition-transform duration-200 ease-out dark:text-neutral-light',
          'motion-reduce:transition-none',
          !supportsSelectOpen && isOpen && 'rotate-180',
          iconClassName,
        )}
      />
    </div>
  )
})

export default Select
