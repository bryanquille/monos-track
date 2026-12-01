import Logo from './Logo'

function Footer() {
  return (
    <footer className="mx-auto mt-auto flex w-[95%] max-w-7xl flex-col items-center gap-3 border-t border-neutral-light/60 py-6 text-center dark:border-white/10">
      <div className="flex items-center gap-2">
        <Logo className="size-8" />
        <strong className="font-Plus-Jakarta-Sans text-base font-bold text-secondary-light dark:text-neutral-dark">
          Monos Track
        </strong>
      </div>
      <p className="text-xs text-gray-text dark:text-neutral-light/80">
        &copy; 2026 Monos Track. Finanzas técnicamente empáticas.
      </p>
    </footer>
  )
}

export default Footer
