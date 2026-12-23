import { createRef } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Select from './Select'

const options = (
  <>
    <option value="a">Opción A</option>
    <option value="b">Opción B</option>
  </>
)

const getChevron = (container: HTMLElement) => {
  const chevron = container.querySelector('svg')
  if (!chevron) throw new Error('No se encontró el icono ChevronDown')
  return chevron
}

describe('Select', () => {
  it('renderiza el select nativo con el tema compartido, ref y flecha decorativa', () => {
    const ref = createRef<HTMLSelectElement>()
    const { container } = render(
      <Select ref={ref} aria-label="Opción" containerClassName="w-full" iconClassName="right-3">
        {options}
      </Select>,
    )

    const select = screen.getByRole('combobox', { name: 'Opción' })
    expect(select).toHaveClass('select-field')
    expect(ref.current).toBe(select)
    expect(select.closest('div')).toHaveClass('w-full')
    expect(screen.getAllByRole('option')).toHaveLength(2)

    const chevron = getChevron(container)
    expect(chevron).toHaveAttribute('aria-hidden', 'true')
    expect(chevron).toHaveClass('select-chevron')
    expect(chevron).toHaveClass('right-3')
    expect(chevron).not.toHaveClass('rotate-180')
  })

  it('gira la flecha al abrir y la restaura al cambiar, salir o cancelar', () => {
    const onPointerDown = vi.fn()
    const onKeyDown = vi.fn()
    const onChange = vi.fn()
    const onBlur = vi.fn()

    const { container } = render(
      <Select
        aria-label="Opción"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onChange={onChange}
        onBlur={onBlur}
      >
        {options}
      </Select>,
    )

    const select = screen.getByRole('combobox', { name: 'Opción' })
    const chevron = getChevron(container)

    fireEvent.pointerDown(select)
    expect(chevron).toHaveClass('rotate-180')
    expect(onPointerDown).toHaveBeenCalledTimes(1)

    fireEvent.change(select, { target: { value: 'b' } })
    expect(chevron).not.toHaveClass('rotate-180')
    expect(onChange).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(select, { key: 'ArrowDown' })
    expect(chevron).toHaveClass('rotate-180')
    fireEvent.keyDown(select, { key: 'Escape' })
    expect(chevron).not.toHaveClass('rotate-180')

    fireEvent.keyDown(select, { key: 'ArrowUp' })
    expect(chevron).toHaveClass('rotate-180')
    fireEvent.keyDown(select, { key: 'Tab' })
    expect(chevron).not.toHaveClass('rotate-180')

    fireEvent.keyDown(select, { key: ' ' })
    expect(chevron).toHaveClass('rotate-180')
    fireEvent.keyDown(select, { key: 'Enter' })
    expect(chevron).toHaveClass('rotate-180')
    expect(onKeyDown).toHaveBeenCalledTimes(6)

    fireEvent.blur(select)
    expect(chevron).not.toHaveClass('rotate-180')
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
