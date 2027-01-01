const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PLAYER_ID_PATTERN = /^P\d{3,}$/i

export function validateEmail(value: unknown): string | null {
  if (typeof value !== 'string') return 'Enter a valid email address.'
  const email = value.trim()
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return 'Enter a valid email address.'
  return null
}

export function validatePassword(value: unknown, minLength = 8): string | null {
  if (typeof value !== 'string') return 'Enter a password.'
  if (value.length < minLength) return `Use at least ${minLength} characters for your password.`
  if (value.length > 200) return 'That password is too long.'
  return null
}

export function validateDisplayName(value: unknown): string | null {
  if (typeof value !== 'string') return 'Enter a display name.'
  const name = value.trim()
  if (name.length < 2) return 'Display names need at least 2 characters.'
  if (name.length > 40) return 'Keep your display name to 40 characters or fewer.'
  if (/[\u0000-\u001f\u007f]/.test(name)) return 'That display name contains unsupported characters.'
  return null
}

export function validateResetCode(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\d{6}$/.test(value.trim())) {
    return 'Enter the 6-digit code from your email.'
  }
  return null
}

export function validateLoginIdentifier(value: unknown): string | null {
  if (typeof value !== 'string') return 'Enter your Player ID or email.'
  const identifier = value.trim()
  if (identifier.length === 0) return 'Enter your Player ID or email.'
  if (identifier.length > 254) return 'That Player ID or email is too long.'
  const looksLikeEmail = identifier.includes('@')
  const looksLikePlayerId = PLAYER_ID_PATTERN.test(identifier)
  if (!looksLikeEmail && !looksLikePlayerId) {
    return 'Use your Player ID (for example P001) or the email on your account.'
  }
  return null
}
