import { useEffect, useRef, useState } from 'react'

export const useElementHeight = () => {
  const [elementHeight, setElementHeight] = useState(0)
  const [elementWidth, setElementWidth] = useState(0)
  const [elementLeftPosition, setElementLeftPosition] = useState(0)
  const elementRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const updateMeasurements = () => {
      setElementHeight(element.clientHeight)
      setElementWidth(element.clientWidth)
      setElementLeftPosition(element.offsetLeft)
    }

    updateMeasurements()

    const resizeObserver = new ResizeObserver(updateMeasurements)
    resizeObserver.observe(element)
    window.addEventListener('resize', updateMeasurements)

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateMeasurements)
    }
  }, [])

  return {
    elementHeight,
    elementWidth,
    elementLeftPosition,
    elementRef,
  }
}
