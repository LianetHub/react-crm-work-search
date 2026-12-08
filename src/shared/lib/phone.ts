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

/** Progressive international mask; never guesses a country or drops digits. */
export function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) {
    return '';
  }
  const groups = digits.startsWith('380')
    ? [3, 2, 3, 2, 2]
    : digits.startsWith('1')
      ? [1, 3, 3, 4]
      : [3, 3, 3, 3, 3];
  const parts: string[] = [];
  let offset = 0;
  for (const length of groups) {
    if (offset >= digits.length) {
      break;
    }
    parts.push(digits.slice(offset, offset + length));
    offset += length;
  }
  if (offset < digits.length) {
    parts.push(digits.slice(offset));
  }
  return '+' + parts.join(' ');
}
