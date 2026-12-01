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

export function formatBelarusPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  let d = digits;
  if (d.startsWith('80')) d = '375' + d.slice(2);
  if (!d.startsWith('375')) {
    if (d.length <= 9) d = '375' + d;
  }
  d = d.slice(0, 12);
  const p1 = d.slice(3, 5);
  const p2 = d.slice(5, 8);
  const p3 = d.slice(8, 10);
  const p4 = d.slice(10, 12);
  let out = '+375';
  if (p1) out += ` (${p1}`;
  if (p1.length === 2) out += ')';
  if (p2) out += ` ${p2}`;
  if (p3) out += `-${p3}`;
  if (p4) out += `-${p4}`;
  return out;
}
