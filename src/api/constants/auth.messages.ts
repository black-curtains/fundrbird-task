export const AuthMessages = {
  LOGOUT_SUCCESS: 'Logout successful',
} as const;

export const AuthErrors = {
  EMAIL_TAKEN: 'User with this email already exists',
  INVALID_EMAIL: 'Validation failed: Email must be in a valid format',
  PASSWORD_TOO_SHORT: /Password must be at least \d+ characters/,
  INVALID_CREDENTIALS: 'Invalid credentials',
  TOKEN_REQUIRED: 'Access token required',
  TOKEN_INVALID: 'Invalid or expired token',
} as const;
