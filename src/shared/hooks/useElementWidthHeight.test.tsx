import { act, render } from '@testing-library/react'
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
    vi.unstubAllGlobals()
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

  it('actualiza las medidas al redimensionar el elemento o la ventana', () => {
    let width = 320
    let height = 180
    let left = 24
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(() => height)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(() => left)

    let resizeCallback: ResizeObserverCallback | undefined
    const disconnect = vi.fn()
    const observe = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class ResizeObserverMock {
        constructor(callback: ResizeObserverCallback) {
          resizeCallback = callback
        }
        observe = observe
        unobserve = vi.fn()
        disconnect = disconnect
      },
    )

    const { getByTestId, unmount } = render(<Probe />)

    expect(observe).toHaveBeenCalled()
    expect(getByTestId('width')).toHaveTextContent('320')

    width = 480
    height = 200
    left = 12
    act(() => {
      window.dispatchEvent(new Event('resize'))
    })

    expect(getByTestId('width')).toHaveTextContent('480')
    expect(getByTestId('height')).toHaveTextContent('200')
    expect(getByTestId('left')).toHaveTextContent('12')

    width = 500
    act(() => {
      resizeCallback?.([], {} as ResizeObserver)
    })

    expect(getByTestId('width')).toHaveTextContent('500')

    unmount()
    expect(disconnect).toHaveBeenCalled()
  })
})
