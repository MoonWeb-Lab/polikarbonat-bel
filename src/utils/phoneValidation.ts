export function normalizeBelarusPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('375')) return digits;
  if (digits.startsWith('80') && digits.length >= 11) return '375' + digits.slice(2);
  if (digits.length === 9) return '375' + digits;
  return digits;
}

export function isValidBelarusPhone(raw: string): boolean {
  const digits = normalizeBelarusPhone(raw);
  return /^375(25|29|33|44|17)\d{7}$/.test(digits);
}

/**
 * Formats Belarus phone numbers as "+375 (XX) XXX-XX-XX" while never trapping
 * Backspace or re-inserting "+375" if the user explicitly erases the prefix.
 */
export function formatBelarusPhoneInput(raw: string, prevValue = ''): string {
  if (!raw) return '';

  const isDeleting = prevValue.length > raw.length;
  const digits = raw.replace(/\D/g, '');

  if (isDeleting && digits.length <= 3) {
    return raw.startsWith('+') ? `+${digits}` : digits;
  }

  let normalized = '';
  if (digits.startsWith('375')) {
    normalized = digits;
  } else if (digits.startsWith('80') && digits.length >= 4) {
    normalized = '375' + digits.slice(2);
  } else {
    return raw.replace(/[^\d+\s()-]/g, '').slice(0, 20);
  }

  const d = normalized.slice(0, 12);
  if (d.length <= 3) {
    return '+375';
  }

  const p1 = d.slice(3, 5);
  const p2 = d.slice(5, 8);
  const p3 = d.slice(8, 10);
  const p4 = d.slice(10, 12);

  let out = '+375';
  if (p1) {
    out += p2 ? ` (${p1}) ` : ` (${p1}`;
  }
  if (p2) out += p2;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
}
