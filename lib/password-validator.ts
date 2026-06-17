/**
 * Password validation utilities for client and server
 * 
 * Security rules:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 digit
 * - At least 1 special character (!@#$%^&*)
 */

export const PASSWORD_RULES = {
  minLength: 8,
  minUppercase: 1,
  minLowercase: 1,
  minDigits: 1,
  minSpecialChars: 1,
  specialChars: '!@#$%^&*-_=+',
};

export const PASSWORD_MESSAGES = {
  minLength: `Au moins ${PASSWORD_RULES.minLength} caractères`,
  uppercase: 'Au moins une majuscule (A-Z)',
  lowercase: 'Au moins une minuscule (a-z)',
  digits: 'Au moins un chiffre (0-9)',
  specialChars: `Au moins un caractère spécial (${PASSWORD_RULES.specialChars})`,
};

/**
 * Check if password meets minimum length requirement
 */
export function hasMinLength(password: string): boolean {
  return password.length >= PASSWORD_RULES.minLength;
}

/**
 * Check if password contains uppercase letter
 */
export function hasUppercase(password: string): boolean {
  return /[A-Z]/.test(password);
}

/**
 * Check if password contains lowercase letter
 */
export function hasLowercase(password: string): boolean {
  return /[a-z]/.test(password);
}

/**
 * Check if password contains digit
 */
export function hasDigit(password: string): boolean {
  return /\d/.test(password);
}

/**
 * Check if password contains special character
 */
export function hasSpecialChar(password: string): boolean {
  const regex = new RegExp(`[${PASSWORD_RULES.specialChars.replace(/[-[\]{}()*+?.\\^$|#\s]/g, '\\$&')}]`);
  return regex.test(password);
}

/**
 * Get all validation checks for a password
 */
export function getPasswordChecks(password: string) {
  return {
    minLength: hasMinLength(password),
    uppercase: hasUppercase(password),
    lowercase: hasLowercase(password),
    digit: hasDigit(password),
    specialChar: hasSpecialChar(password),
  };
}

/**
 * Check if password passes all validation rules
 */
export function isPasswordValid(password: string): boolean {
  const checks = getPasswordChecks(password);
  return (
    checks.minLength &&
    checks.uppercase &&
    checks.lowercase &&
    checks.digit &&
    checks.specialChar
  );
}

/**
 * Get password strength as percentage (0-100)
 */
export function getPasswordStrength(password: string): number {
  const checks = getPasswordChecks(password);
  const passedChecks = Object.values(checks).filter(Boolean).length;
  return (passedChecks / 5) * 100;
}

/**
 * Get password strength level
 */
export function getPasswordStrengthLevel(password: string): 'weak' | 'fair' | 'good' | 'strong' {
  const strength = getPasswordStrength(password);
  if (strength < 40) return 'weak';
  if (strength < 60) return 'fair';
  if (strength < 80) return 'good';
  return 'strong';
}

/**
 * Get password strength color for UI display
 */
export function getPasswordStrengthColor(password: string): string {
  const level = getPasswordStrengthLevel(password);
  switch (level) {
    case 'weak': return '#EF4444'; // red
    case 'fair': return '#F97316'; // orange
    case 'good': return '#FBBF24'; // amber
    case 'strong': return '#22C55E'; // green
  }
}

/**
 * Get password strength label for UI display
 */
export function getPasswordStrengthLabel(password: string): string {
  const level = getPasswordStrengthLevel(password);
  switch (level) {
    case 'weak': return 'Faible';
    case 'fair': return 'Passable';
    case 'good': return 'Bon';
    case 'strong': return 'Fort';
  }
}
