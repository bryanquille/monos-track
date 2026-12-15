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

describe('PasswordStrength', () => {
  it('marca los requisitos pendientes con la contraseña vacía', () => {
    render(<Probe password="" />)

    expect(screen.getByText('Vacía')).toBeInTheDocument()
    expect(screen.getByText('Mínimo 8 caracteres')).toBeInTheDocument()
    expect(screen.getByText('Al menos una mayúscula (A-Z)')).toBeInTheDocument()
    expect(screen.getByText('Al menos un número (0-9)')).toBeInTheDocument()
    expect(screen.getByText('Al menos un carácter especial (@$!%*?&)')).toBeInTheDocument()
  })

  it('puntúa una contraseña que solo cumple la longitud', () => {
    render(<Probe password="abcdefgh" />)

    expect(screen.getByText('Muy Débil 😡')).toBeInTheDocument()
  })

  it('puntúa una contraseña moderada', () => {
    render(<Probe password="Abcdefg1" />)

    expect(screen.getByText('Moderada 😐')).toBeInTheDocument()
  })

  it('puntúa una contraseña fuerte al cumplir todo', () => {
    render(<Probe password="Abcdefg1!" />)

    expect(screen.getByText('Fuerte 💪')).toBeInTheDocument()
  })
})
