export interface PasswordRuleResult {
  key: 'length' | 'uppercase' | 'lowercase' | 'number' | 'special';
  label: string;
  met: boolean;
}

export interface PasswordEvaluation {
  isValid: boolean;
  score: number; // 0 to 5
  strengthLabel: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  rules: PasswordRuleResult[];
  errorMessage: string | null;
}

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/**
 * Evaluates a password against complexity requirements.
 */
export function evaluatePassword(password: string): PasswordEvaluation {
  const hasMinLength =
    password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[^A-Za-z0-9\s]/.test(password);

  const rules: PasswordRuleResult[] = [
    { key: 'length', label: `${PASSWORD_MIN_LENGTH}+ characters`, met: hasMinLength },
    { key: 'uppercase', label: 'Uppercase letter (A-Z)', met: hasUppercase },
    { key: 'lowercase', label: 'Lowercase letter (a-z)', met: hasLowercase },
    { key: 'number', label: 'Number (0-9)', met: hasNumber },
    { key: 'special', label: 'Special character (e.g. !@#$%)', met: hasSpecial },
  ];

  const metCount = rules.filter((r) => r.met).length;
  const isValid = metCount === rules.length;

  let strengthLabel: PasswordEvaluation['strengthLabel'] = 'Too short';
  if (password.length >= PASSWORD_MIN_LENGTH) {
    if (metCount <= 2) strengthLabel = 'Weak';
    else if (metCount === 3) strengthLabel = 'Fair';
    else if (metCount === 4) strengthLabel = 'Good';
    else strengthLabel = 'Strong';
  }

  let errorMessage: string | null = null;
  if (password.length < PASSWORD_MIN_LENGTH) {
    errorMessage = `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    errorMessage = `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  } else if (!hasUppercase || !hasLowercase || !hasNumber || !hasSpecial) {
    errorMessage =
      'Password must include uppercase, lowercase, a number, and a special character.';
  }

  return {
    isValid,
    score: metCount,
    strengthLabel,
    rules,
    errorMessage,
  };
}
