const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Correo o contraseña incorrectos.',
  'Email not confirmed': 'Confirma tu correo antes de iniciar sesión.',
  'User already registered': 'Ya existe una cuenta con este correo electrónico.',
  'Password should be at least 6 characters': 'La contraseña no cumple los requisitos mínimos.',
  'Signup requires a valid password': 'La contraseña no cumple los requisitos mínimos.',
  'Unable to validate email address: invalid format': 'El correo electrónico no es válido.',
  'Email rate limit exceeded': 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.',
}

export const getAuthErrorMessage = (error: unknown, fallback: string) => {
  if (!(error instanceof Error) || !error.message) return fallback

  return AUTH_ERROR_MESSAGES[error.message] ?? fallback
}
