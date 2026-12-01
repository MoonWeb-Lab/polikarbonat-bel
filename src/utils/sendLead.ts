import { assetUrl } from './assetUrl';

export interface LeadPayload {
  name: string;
  phone: string;
  product: string;
  variant?: string;
  details: string;
  paymentType: string;
  totalPrice?: string;
  pageUrl: string;
}

export async function submitLeadRequest(payload: LeadPayload): Promise<void> {
  const res = await fetch(assetUrl('/send.php'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.ok && json.ok) {
      return;
    }
    throw new Error(
      json.error || 'Не удалось отправить заявку. Позвоните нам по номеру +375 (29) 846-65-65.'
    );
  }

  throw new Error(
    'Сервер обработки заявок (/send.php) сейчас недоступен. Пожалуйста, позвоните нам по номеру +375 (29) 846-65-65.'
  );
}
