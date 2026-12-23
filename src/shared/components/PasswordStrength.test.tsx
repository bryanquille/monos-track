import { render, screen } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import PasswordStrength from './PasswordStrength'

interface ProbeValues {
  password: string
}

function Probe({ password }: { password: string }) {
  const { control, register } = useForm<ProbeValues>({ defaultValues: { password } })

  return (
    <>
      <input aria-label="Contraseña" {...register('password')} />
      <PasswordStrength control={control} />
    </>
  )
}

const getProgressBars = () => {
  const article = screen.getByRole('article')
  return Array.from(article.querySelectorAll('div.h-2 > div'))
}

describe('PasswordStrength', () => {
  it('marca los requisitos pendientes con la contraseña vacía', () => {
    render(<Probe password="" />)

    expect(screen.getByText('Vacía')).toBeInTheDocument()
    expect(screen.getByText('Mínimo 8 caracteres')).toBeInTheDocument()
    expect(screen.getByText('Al menos una mayúscula (A-Z)')).toBeInTheDocument()
    expect(screen.getByText('Al menos un número (0-9)')).toBeInTheDocument()
    expect(screen.getByText('Al menos un carácter especial (@$!%*?&)')).toBeInTheDocument()
  })

  it('usa una superficie propia y tokens de texto accesibles en claro y oscuro', () => {
    render(<Probe password="Abcdefgh" />)

    const article = screen.getByRole('article')
    expect(article).toHaveClass(
      'border',
      'border-secondary-light/15',
      'bg-white',
      'dark:border-neutral-light/20',
      'dark:bg-primary-dark',
    )
    expect(article).not.toHaveClass('bg-neutral-dark')
    expect(article).not.toHaveClass('absolute')

    expect(
      screen.getByRole('heading', { name: 'Requisitos y seguridad de la contraseña:' }),
    ).toHaveClass('text-secondary-light', 'dark:text-neutral-dark')

    expect(screen.getByText('Mínimo 8 caracteres').closest('li')).toHaveClass(
      'text-emerald-700',
      'dark:text-emerald-400',
    )
    expect(screen.getByText('Al menos una mayúscula (A-Z)').closest('li')).toHaveClass(
      'text-emerald-700',
      'dark:text-emerald-400',
    )

    const pendingRequirement = screen.getByText('Al menos un número (0-9)').closest('li')
    expect(pendingRequirement).toHaveClass('text-gray-text', 'dark:text-neutral-light')
    expect(pendingRequirement).not.toHaveClass('text-secondary-light/60')
  })

  it('puntúa una contraseña que solo cumple la longitud', () => {
    render(<Probe password="abcdefgh" />)

    expect(screen.getByText('Muy Débil 😡')).toBeInTheDocument()
  })

  it('puntúa una contraseña débil', () => {
    render(<Probe password="Abcdefgh" />)

    expect(screen.getByText('Débil 😟')).toBeInTheDocument()
  })

  it('puntúa una contraseña moderada', () => {
    render(<Probe password="Abcdefg1" />)

    expect(screen.getByText('Moderada 😐')).toBeInTheDocument()
  })

  it('puntúa una contraseña fuerte al cumplir todo', () => {
    render(<Probe password="Abcdefg1!" />)

    expect(screen.getByText('Fuerte 💪')).toBeInTheDocument()
  })

  it.each([
    {
      password: '',
      label: 'Vacía',
      activeBars: 0,
      barColor: 'bg-red-600',
      darkBarColor: 'dark:bg-red-400',
    },
    {
      password: 'abcdefgh',
      label: 'Muy Débil 😡',
      activeBars: 1,
      barColor: 'bg-red-600',
      darkBarColor: 'dark:bg-red-400',
    },
    {
      password: 'Abcdefgh',
      label: 'Débil 😟',
      activeBars: 2,
      barColor: 'bg-orange-600',
      darkBarColor: 'dark:bg-orange-400',
    },
    {
      password: 'Abcdefg1',
      label: 'Moderada 😐',
      activeBars: 3,
      barColor: 'bg-amber-600',
      darkBarColor: 'dark:bg-yellow-400',
    },
    {
      password: 'Abcdefg1!',
      label: 'Fuerte 💪',
      activeBars: 4,
      barColor: 'bg-emerald-600',
      darkBarColor: 'dark:bg-emerald-400',
    },
  ])(
    'pinta las barras del estado "$label" con colores accesibles',
    ({ password, label, activeBars, barColor, darkBarColor }) => {
      render(<Probe password={password} />)

      expect(screen.getByText(label)).toBeInTheDocument()

      const bars = getProgressBars()
      expect(bars).toHaveLength(4)

      bars.forEach((bar, index) => {
        if (index < activeBars) {
          expect(bar).toHaveClass(barColor, darkBarColor)
        } else {
          expect(bar).toHaveClass('bg-zinc-200', 'dark:bg-neutral-light/15')
        }
      })
    },
  )
})
