const ADMIN_SALT = 'polikarbonat-bel-admin-salt-v1::';
const ADMIN_PIN_HASH = '187dfe7b6de8faf5f9866e54d50fbce636617330149ce59e069684c57a46577d';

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
