import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import BackScreen from './BackScreen'
import { useHambMenu } from '../../stores/hambMenuStore'

describe('BackScreen', () => {
  beforeEach(() => {
    useHambMenu.setState({ isHambMenuOpen: false })
  })

  it('se pinta por encima del contenido y por debajo del header', () => {
    const { container } = render(<BackScreen />)
    const backdrop = container.firstElementChild

    expect(backdrop).toHaveClass('fixed', 'inset-0', 'z-40')
    expect(backdrop).not.toHaveClass('z-50')
  })

  it('entra en pantalla al abrir el menú', () => {
    useHambMenu.setState({ isHambMenuOpen: true })

    const { container } = render(<BackScreen />)

    expect(container.firstElementChild).toHaveClass('translate-x-0')
  })
})
