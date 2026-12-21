// Evita el flash de tema aplicando la preferencia antes del primer paint.
;(() => {
  let isDark = window.matchMedia('(prefers-color-scheme: dark)').matches

  try {
    const storedTheme = JSON.parse(localStorage.getItem('theme') || 'null')
    if (typeof storedTheme?.state?.isDark === 'boolean') {
      isDark = storedTheme.state.isDark
    }
  } catch {
    // Almacenamiento corrupto: se mantiene la preferencia del sistema.
  }

  document.documentElement.classList.toggle('dark', isDark)
  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
})()
