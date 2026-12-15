import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useElementHeight } from './useElementWidthHeight'

function Probe() {
  const { elementHeight, elementWidth, elementLeftPosition, elementRef } = useElementHeight()

  return (
    <div>
      <div ref={elementRef as React.RefObject<HTMLDivElement>} data-testid="target" />
      <output data-testid="width">{elementWidth}</output>
      <output data-testid="height">{elementHeight}</output>
      <output data-testid="left">{elementLeftPosition}</output>
    </div>
  )
}

describe('useElementHeight', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('mide el elemento al montarse', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(180)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(24)

    const { getByTestId } = render(<Probe />)

    expect(getByTestId('width')).toHaveTextContent('320')
    expect(getByTestId('height')).toHaveTextContent('180')
    expect(getByTestId('left')).toHaveTextContent('24')
  })

  it('mantiene los valores en 0 si el elemento no tiene medidas', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(0)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(0)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(0)

    const { getByTestId } = render(<Probe />)

    expect(getByTestId('width')).toHaveTextContent('0')
    expect(getByTestId('height')).toHaveTextContent('0')
    expect(getByTestId('left')).toHaveTextContent('0')
  })
})
