import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatBelarusPhoneInput, isValidBelarusPhone } from '../utils/phoneValidation';
import { submitLeadRequest, type LeadSubmitResult } from '../utils/sendLead';

export function CallbackInlineBanner() {
  const { catalog, openPrivacy } = useCatalog();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+375');
  const [error, setError] = useState('');
  const [result, setResult] = useState<LeadSubmitResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidBelarusPhone(phone)) {
      setError('Укажите номер в формате +375 (29) 846-65-65');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await submitLeadRequest({
        name: name.trim(),
        phone: phone.trim(),
        product: 'Подбор теплицы или поликарбоната',
        details: 'Быстрая заявка со страницы каталога',
        paymentType: 'Консультация',
        pageUrl: window.location.href,
        targetEmail: catalog?.leadSettings?.email,
        web3formsKey: catalog?.leadSettings?.web3formsKey,
      });
      setResult(res);
      setName('');
      setPhone('+375');
    } catch {
      setError('Не удалось отправить заявку. Позвоните на +375 (29) 846-65-65.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-7 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl bg-[#1F6E3D] px-4 py-6 text-white shadow-sm sm:rounded-3xl sm:px-10 sm:py-10">
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Затрудняетесь с выбором модели?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8ECD9] sm:text-base">
                Оставьте номер, подскажем оптимальный шаг дуг и плотность листа под ваш участок и рассчитаем сумму по рассрочке.
              </p>
            </div>

            {result ? (
              <div className="space-y-3 rounded-2xl bg-white/12 p-5 text-white">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#A7E07B]" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    {result.delivered === 'manual_fallback'
                      ? result.message ||
                        `Заявка сформирована. Нажмите кнопку для отправки на ${result.targetEmail} или в Telegram:`
                      : 'Заявка отправлена. Перезвоним вам в рабочее время (с 9:00 до 21:00).'}
                  </p>
                </div>
                {result.delivered === 'manual_fallback' && (
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={result.mailtoUrl}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#D95B16] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Отправить на почту
                    </a>
                    <a
                      href={result.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Telegram
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ваше имя"
                    aria-label="Ваше имя"
                    className="rounded-xl border border-white/25 bg-white px-3.5 py-3 text-sm text-[#111813] placeholder:text-[#6C7B70]"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(formatBelarusPhoneInput(e.target.value, phone));
                      if (error) setError('');
                    }}
                    placeholder="+375 (29) 846-65-65"
                    aria-label="Номер телефона"
                    className="rounded-xl border border-white/25 bg-white px-3.5 py-3 text-sm text-[#111813] tabular-nums placeholder:text-[#6C7B70]"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D95B16] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B9480C] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{loading ? 'Отправка...' : 'Подобрать'}</span>
                  </button>
                </div>
                {error && <p className="text-xs text-[#FFD4C2]">{error}</p>}
                <p className="text-[11px] text-[#C8E4CA]">
                  Отправляя заявку, вы соглашаетесь с{' '}
                  <button
                    type="button"
                    onClick={openPrivacy}
                    className="cursor-pointer underline hover:text-white"
                  >
                    Политикой конфиденциальности
                  </button>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
