/** Format validation only; does not assert ownership or a reachable account. */
export function normalizedPhone(value: string): string | null {
  const phone = value.replace(/[\s()-]/g, '');
  if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
    return null;
  }
  if (phone.startsWith('+380') && phone.length !== 13) {
    return null;
  }
  return phone;
}
