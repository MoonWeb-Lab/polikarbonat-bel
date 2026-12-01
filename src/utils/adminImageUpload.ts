import { assetUrl } from './assetUrl';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function compressToDataUrl(file: File): Promise<{ dataUrl: string; mime: string }> {
  const bitmap = await createImageBitmap(file);
  const maxW = 1000;
  const scale = bitmap.width > maxW ? maxW / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);

  const targetMime = file.type === 'image/png' ? 'image/png' : 'image/webp';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image encoding failed'))),
      targetMime,
      0.84
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(blob);
  });

  return { dataUrl, mime: targetMime };
}

/**
 * Uploads JPG, PNG, or WebP via PHP `/config.php` into `/uploads/` (returning a relative path
 * without host/localhost binding) and falls back to compressed DataURL on static hosts.
 */
export async function uploadAdminImage(file: File, pin: string): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Поддерживаются только изображения JPG, PNG и WebP');
  }

  const isStaticHost = window.location.hostname.endsWith('github.io');
  if (!isStaticHost) {
    try {
      const form = new FormData();
      form.append('pin', pin);
      form.append('image', file, file.name);
      const res = await fetch(assetUrl('/config.php?action=upload'), {
        method: 'POST',
        body: form,
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
        if (json.ok && json.url) {
          return json.url;
        }
        if (json.error) throw new Error(json.error);
      }
    } catch (err) {
      if (err instanceof Error && !/fetch|404|fallback/i.test(err.message)) {
        throw err;
      }
    }
  }

  const { dataUrl } = await compressToDataUrl(file);
  return dataUrl;
}
