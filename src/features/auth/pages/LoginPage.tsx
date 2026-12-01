import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import Logo from '../../../shared/components/Logo'
import DarkThemeButton from '../../../shared/components/DarkThemeButton'
import LoginForm from '../components/LoginForm'
import RegisterButton from '../components/RegisterButton'

const highlights = [
  'Registra ingresos y gastos en segundos.',
  'Adjunta comprobantes y consúltalos después.',
  'Revisa tu balance por mes y categoría.',
]

function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative flex flex-col justify-center px-6 py-12">
        <DarkThemeButton className="absolute top-4 right-4" />
        <div className="mx-auto flex w-full max-w-sm flex-col gap-6">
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
              Bienvenido de nuevo
            </h1>
            <p className="text-sm text-gray-text dark:text-neutral-light/80">
              Ingresa a tu cuenta para continuar.
            </p>
          </header>
          <LoginForm />
          <p className="text-sm text-gray-text dark:text-neutral-light/80">
            ¿No tienes una cuenta?{' '}
            <RegisterButton
              text="Regístrate aquí"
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
              Un lugar claro para tus números.
            </h2>
            <p className="text-sm text-white/80">
              Sin gráficos decorativos ni promesas que no puedas comprobar. Solo
              tus movimientos, tus categorías y tu balance.
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-white/90">
                <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/60">
          Monos Track. Finanzas técnicamente empáticas.
        </p>
      </aside>
    </div>
  )
}

export default LoginPage
