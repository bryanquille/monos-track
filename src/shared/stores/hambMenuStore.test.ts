import { describe, expect, it } from 'vitest'
import { useHambMenu } from './hambMenuStore'

describe('hambMenuStore', () => {
  it('abre, alterna y cierra el menú', () => {
    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)

    useHambMenu.getState().toggleHambMenu()
    expect(useHambMenu.getState().isHambMenuOpen).toBe(true)

    useHambMenu.getState().toggleHambMenu()
    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)

    useHambMenu.getState().toggleHambMenu()
    useHambMenu.getState().closeHambMenu()
    expect(useHambMenu.getState().isHambMenuOpen).toBe(false)
  })
})
