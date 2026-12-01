const ADMIN_SALT = 'polikarbonat-bel-admin-salt-v1::';
const ADMIN_PIN_HASH = '20495f28ee31f986a64af23518c818679a918f1982c566f7a261f831175657ca';

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const cleanPin = pin.trim();
  if (!cleanPin) return false;

  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`${ADMIN_SALT}${cleanPin}`);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const hex = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
    return hex === ADMIN_PIN_HASH;
  }

  return false;
}
