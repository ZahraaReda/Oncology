/** Same rules as backend/validators.py. Each returns an error message or undefined. */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export const nameError = (value) => {
  const name = value.trim();
  if (!name) return 'Full name is required.';
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) return 'Enter a name of 2 to 80 characters.';
};

export const emailError = (value, required = true) => {
  const email = value.trim();
  if (!email) return required ? 'Email is required.' : undefined;
  if (email.length > 254 || email.includes('..') || !EMAIL_RE.test(email)) return 'Enter a valid email address.';
};

export const phoneError = (value) => {
  if (!value.trim()) return 'Phone number is required.';
  if (!/^\+?[0-9]{8,15}$/.test(value.trim().replace(/[ ()-]/g, ''))) {
    return 'Enter a valid phone number (8 to 15 digits, optional +).';
  }
};

export const PASSWORD_HINT = '8+ characters with uppercase, lowercase, number and symbol.';

export const passwordError = (value) => {
  if (!value) return 'Password is required.';
  if (value.length < 8 || value.length > 128) return 'Password must be 8 to 128 characters.';
  if (![/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].every((rule) => rule.test(value))) {
    return 'Use an uppercase letter, a lowercase letter, a number and a symbol.';
  }
};

export const confirmError = (password, confirm) =>
  !confirm || password !== confirm ? 'Passwords do not match.' : undefined;
