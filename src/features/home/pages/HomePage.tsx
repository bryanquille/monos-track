import { Link } from '@tanstack/react-router'
import { BarChart3, ReceiptText, WalletCards } from 'lucide-react'
import RegisterButton from '../../auth/components/RegisterButton'
import { Surface } from '../../../shared/components/ui'

const features = [
  {
    icon: WalletCards,
    title: 'Registro simple',
    description:
      'Anota cada ingreso o gasto con categoría, fecha y método de pago en pocos pasos.',
  },
  {
    icon: ReceiptText,
    title: 'Comprobantes a mano',
    description:
      'Adjunta una imagen del recibo y vuelve a consultarla cuando la necesites.',
  },
  {
    icon: BarChart3,
    title: 'Vista mensual',
    description:
      'Filtra por mes y año para entender en qué se está yendo tu dinero.',
  },
]

function HomePage() {
  return (
    <div className="mx-auto flex w-[95%] max-w-7xl flex-col gap-16 py-12 md:py-20">
      <section className="flex flex-col items-center gap-6 text-center">
        <span className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
          Finanzas personales sin ruido
        </span>
        <div className="flex max-w-3xl flex-col gap-4">
          <h1 className="text-4xl font-semibold text-balance text-secondary-light md:text-6xl dark:text-neutral-dark">
            Tus finanzas, claras y bajo control.
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-gray-text dark:text-neutral-light/80">
            Registra tus movimientos, adjunta comprobantes y revisa tu balance
            mensual desde un solo lugar. Sin adornos innecesarios.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <RegisterButton
            text="Crear cuenta"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-primary-dark"
          />
          <Link
            to="/login"
            className="inline-flex h-11 items-center justify-center rounded-lg border border-neutral-light/70 px-5 text-sm font-medium text-secondary-light transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none dark:border-white/15 dark:text-neutral-dark dark:hover:bg-white/5"
          >
            Iniciar sesión
          </Link>
        </div>
      </section>

      <section aria-labelledby="features-title" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2
            id="features-title"
            className="text-2xl font-semibold text-secondary-light dark:text-neutral-dark"
          >
            Lo esencial, bien hecho
          </h2>
          <p className="text-sm text-gray-text dark:text-neutral-light/80">
            Las herramientas que necesitas para mantener el orden, sin funciones
            que estorben.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <Surface key={feature.title} className="flex flex-col gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="font-medium text-secondary-light dark:text-neutral-dark">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-text dark:text-neutral-light/80">
                  {feature.description}
                </p>
              </Surface>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col items-center gap-4 rounded-xl bg-primary px-6 py-10 text-center md:py-14">
        <h2 className="max-w-2xl text-2xl font-semibold text-balance text-white md:text-3xl">
          Empieza a ordenar tus finanzas hoy
        </h2>
        <p className="max-w-xl text-sm text-pretty text-white/90">
          Crea tu cuenta y registra tu primer movimiento en menos de un minuto.
        </p>
        <RegisterButton
          text="Crear cuenta"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-white px-5 text-sm font-medium text-primary transition-colors hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
        />
      </section>
    </div>
  )
}

export default HomePage
