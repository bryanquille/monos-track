import { ArrowUp } from 'lucide-react'
import { useEffect, useState, type RefObject } from 'react'
import { cn } from '../../../shared/utils/cn'

export const BACK_TO_TOP_SCROLL_THRESHOLD = 600

interface BackToTopButtonProps {
  listSectionRef: RefObject<HTMLElement | null>
  focusTargetRef?: RefObject<HTMLElement | null>
}

function BackToTopButton({ listSectionRef, focusTargetRef }: BackToTopButtonProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => {
      const listTop = listSectionRef.current?.getBoundingClientRect().top
      const shouldShow =
        window.scrollY > BACK_TO_TOP_SCROLL_THRESHOLD && typeof listTop === 'number' && listTop < 0

      setIsVisible((previous) => (previous === shouldShow ? previous : shouldShow))
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)

    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    }
  }, [listSectionRef])

  if (!isVisible) return null

  const handleClick = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
    focusTargetRef?.current?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Volver arriba"
      title="Volver arriba"
      className={cn(
        'fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-30',
        'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg',
        'border border-neutral-light/60 bg-white text-secondary-light shadow-md shadow-neutral-light/50',
        'transition-colors duration-200 hover:border-primary hover:text-primary',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        'motion-reduce:transition-none',
        'dark:border-neutral-dark/20 dark:bg-tertiary-dark dark:text-neutral-dark dark:shadow-none dark:hover:border-secondary-dark dark:hover:text-secondary-dark',
        'dark:focus-visible:ring-secondary-dark dark:focus-visible:ring-offset-primary-dark',
      )}
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  )
}

export default BackToTopButton
