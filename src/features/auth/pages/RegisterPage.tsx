import { Link } from '@tanstack/react-router'
import { ChartNoAxesCombined, ReceiptText, ShieldCheck } from 'lucide-react'
import Logo from '../../../shared/components/Logo'
import DarkThemeButton from '../../../shared/components/DarkThemeButton'
import LoginButton from '../components/LoginButton'
import RegisterForm from '../components/RegisterForm'

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Acceso con tu cuenta',
    description: 'Tus movimientos quedan asociados a tu usuario.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Resumen mensual',
    description: 'Consulta ingresos, gastos y categorías en un vistazo.',
  },
  {
    icon: ReceiptText,
    title: 'Comprobantes',
    description: 'Guarda una imagen del recibo junto a cada movimiento.',
  },
]

function RegisterPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative flex flex-col justify-center px-6 py-12">
        <DarkThemeButton className="absolute top-4 right-4" />
        <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
          <Link
            to="/"
            className="flex w-fit items-center gap-2 rounded-lg focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none"
          >
            <Logo className="size-9" />
            <span className="font-Plus-Jakarta-Sans text-lg font-bold text-secondary-light dark:text-neutral-dark">
              Monos Track
            </span>
          </Link>
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold text-secondary-light dark:text-neutral-dark">
              Crea tu cuenta
            </h1>
            <p className="text-sm text-gray-text dark:text-neutral-light/80">
              Empieza a registrar tus movimientos con una cuenta propia.
            </p>
          </header>
          <RegisterForm />
          <p className="text-sm text-gray-text dark:text-neutral-light/80">
            ¿Ya tienes una cuenta?{' '}
            <LoginButton
              text="Inicia sesión"
              className="font-medium text-primary hover:text-primary/80 focus-visible:underline focus-visible:outline-none"
            />
          </p>
        </div>
      </section>

      <aside className="hidden flex-col justify-between border-l border-white/10 bg-secondary-light p-10 text-white lg:flex dark:bg-tertiary-dark">
        <Link to="/" className="flex w-fit items-center gap-2">
          <Logo className="size-10" />
          <span className="font-Plus-Jakarta-Sans text-xl font-bold">Monos Track</span>
        </Link>
        <div className="flex max-w-md flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-semibold text-balance">
              Menos planillas, más claridad.
            </h2>
            <p className="text-sm text-white/80">
              Una herramienta directa para saber qué entra, qué sale y en qué se
              está usando tu dinero.
            </p>
          </div>
          <ul className="flex flex-col gap-4">
            {highlights.map((highlight) => {
              const Icon = highlight.icon

              return (
                <li key={highlight.title} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-sm font-medium">{highlight.title}</p>
                    <p className="text-sm text-white/75">{highlight.description}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="text-xs text-white/60">
          Monos Track. Finanzas técnicamente empáticas.
        </p>
      </aside>
    </div>
  )
}

export default RegisterPage
