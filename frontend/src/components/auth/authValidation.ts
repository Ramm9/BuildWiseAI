export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string): string {
  const trimmed = email.trim()
  if (!trimmed) return 'Email address is required.'
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.'
  return ''
}

export interface LoginErrors {
  email?: string
  password?: string
}

export function validateLoginForm(email: string, password: string): LoginErrors {
  const errors: LoginErrors = {}
  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError
  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }
  return errors
}

export interface SignUpErrors {
  fullName?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export function validateSignUpForm(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
): SignUpErrors {
  const errors: SignUpErrors = {}
  const trimmedName = fullName.trim()
  if (!trimmedName) {
    errors.fullName = 'Full name is required.'
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) {
    errors.password = 'Password is required.'
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}
