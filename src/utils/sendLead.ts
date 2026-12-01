import { assetUrl } from './assetUrl';

export interface LeadPayload {
  name: string;
  phone: string;
  product: string;
  details: string;
  paymentType: string;
  pageUrl: string;
}

export async function submitLeadRequest(payload: LeadPayload): Promise<void> {
  const isStaticHost = window.location.hostname.endsWith('github.io');

  if (!isStaticHost) {
    try {
      const res = await fetch(assetUrl('/api/send-lead.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) return;
      if (res.status !== 404 && res.status !== 405 && contentType.includes('application/json')) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Не удалось отправить заявку');
      }
    } catch (err) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err;
      }
    }
  }

  const fallbackRes = await fetch('https://formsubmit.co/ajax/vladgaluhin260@gmail.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      _subject: `Новая заявка с сайта поликарбонат.бел — ${payload.product}`,
      Имя: payload.name || 'Не указано',
      Телефон: payload.phone,
      Товар: payload.product,
      Детали: payload.details,
      Оплата: payload.paymentType,
      Страница: payload.pageUrl,
    }),
  });

  if (!fallbackRes.ok) {
    throw new Error('Не удалось отправить заявку. Позвоните по номеру +375 (29) 846-65-65.');
  }
}
