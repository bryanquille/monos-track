import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import Header from './Header'
import { useHambMenu } from '../../stores/hambMenuStore'

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children?: ReactNode }) => <a href="#">{children}</a>,
  useNavigate: () => vi.fn(),
}))

describe('Header', () => {
  beforeEach(() => {
    useHambMenu.setState({ isHambMenuOpen: false })
  })

  it('mantiene el header y el menú por encima del backdrop móvil', () => {
    const { container } = render(<Header />)
    const [backdrop, header] = Array.from(container.children)

    expect(backdrop).toHaveClass('z-40')
    expect(header.tagName).toBe('HEADER')
    expect(header).toHaveClass('sticky', 'top-2.5', 'z-50')
    expect(header).toHaveClass('shadow-md', 'inset-ring-1')
    expect(header).not.toHaveClass('relative')
    expect(header.querySelector('#main-navigation')).toBeInTheDocument()
  })
})
