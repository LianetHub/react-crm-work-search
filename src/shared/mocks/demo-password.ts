// Synthetic demo credentials only. Real authentication belongs to FastAPI.
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
async function derive(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bytes = Uint8Array.from(salt.match(/../g) ?? [], (s) =>
    parseInt(s, 16),
  );
  return hex(
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: bytes, iterations: 100000, hash: 'SHA-256' },
        key,
        256,
      ),
    ),
  );
}
export async function demoPassword(password: string) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await derive(password, salt) };
}
export async function matchesDemoPassword(
  password: string,
  value: { salt: string; hash: string },
) {
  return (await derive(password, value.salt)) === value.hash;
}
