import { assetUrl } from './assetUrl';

export interface LeadPayload {
  name: string;
  phone: string;
  product: string;
  details: string;
  paymentType: string;
  pageUrl: string;
  targetEmail?: string;
  web3formsKey?: string;
}

export interface LeadSubmitResult {
  delivered: 'server' | 'web3forms' | 'formsubmit' | 'manual_fallback';
  mailtoUrl: string;
  telegramUrl: string;
  targetEmail: string;
  message?: string;
}

export function buildManualChannels(payload: LeadPayload) {
  const email = payload.targetEmail?.trim() || 'vladgaluhin260@gmail.com';
  const subject = `Заявка с сайта поликарбонат.бел: ${payload.product}`;
  const textBody = [
    `Новая заявка с сайта поликарбонат.бел`,
    `Имя: ${payload.name || 'Не указано'}`,
    `Телефон: ${payload.phone}`,
    `Позиции: ${payload.product}`,
    `Детали: ${payload.details}`,
    `Способ оплаты: ${payload.paymentType}`,
    `Страница: ${payload.pageUrl}`,
  ].join('\n');

  const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(textBody)}`;
  const telegramUrl = `https://t.me/moonweb_lab?text=${encodeURIComponent(textBody)}`;
  return { email, mailtoUrl, telegramUrl };
}

export async function submitLeadRequest(payload: LeadPayload): Promise<LeadSubmitResult> {
  const { email, mailtoUrl, telegramUrl } = buildManualChannels(payload);
  const isStaticHost = window.location.hostname.endsWith('github.io');

  if (!isStaticHost) {
    try {
      const res = await fetch(assetUrl('/api/send-lead.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        return { delivered: 'server', mailtoUrl, telegramUrl, targetEmail: email };
      }
      if (res.status !== 404 && res.status !== 405 && ct.includes('application/json')) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Не удалось отправить заявку');
      }
    } catch (err) {
      if (err instanceof Error && err.message !== 'Failed to fetch') {
        throw err;
      }
    }
  }

  // Try Web3Forms when key is configured in /admin -> leadSettings
  if (payload.web3formsKey?.trim()) {
    try {
      const w3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: payload.web3formsKey.trim(),
          subject: `Заявка с сайта поликарбонат.бел — ${payload.product}`,
          from_name: 'поликарбонат.бел',
          name: payload.name || 'Не указано',
          phone: payload.phone,
          product: payload.product,
          details: payload.details,
          payment: payload.paymentType,
          page: payload.pageUrl,
        }),
      });
      if (w3Res.ok) {
        const w3Json = (await w3Res.json().catch(() => ({}))) as { success?: boolean };
        if (w3Json.success) {
          return { delivered: 'web3forms', mailtoUrl, telegramUrl, targetEmail: email };
        }
      }
    } catch {
      // fall through to FormSubmit / manual fallback
    }
  }

  // Try FormSubmit only if reachable and explicitly reports success === true / 'true'
  try {
    const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(email)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Новая заявка с сайта поликарбонат.бел — ${payload.product}`,
        _captcha: 'false',
        _template: 'table',
        Имя: payload.name || 'Не указано',
        Телефон: payload.phone,
        Товар: payload.product,
        Детали: payload.details,
        Оплата: payload.paymentType,
        Страница: payload.pageUrl,
      }),
    });

    if (fsRes.ok) {
      const fsJson = (await fsRes.json().catch(() => ({}))) as {
        success?: boolean | string;
        message?: string;
      };
      if (fsJson.success === true || fsJson.success === 'true') {
        return { delivered: 'formsubmit', mailtoUrl, telegramUrl, targetEmail: email };
      }
      const needsActivation = /activation/i.test(fsJson.message || '');
      return {
        delivered: 'manual_fallback',
        mailtoUrl,
        telegramUrl,
        targetEmail: email,
        message: needsActivation
          ? `Письмо для активации автоотправки уже отправлено на ${email}. Подтвердите ссылку «Activate Form» один раз в почте — после этого все заявки начнут приходить автоматически сразу после нажатия кнопки.`
          : fsJson.message,
      };
    }
  } catch {
    // FormSubmit unreachable or blocked
  }

  return {
    delivered: 'manual_fallback',
    mailtoUrl,
    telegramUrl,
    targetEmail: email,
  };
}
