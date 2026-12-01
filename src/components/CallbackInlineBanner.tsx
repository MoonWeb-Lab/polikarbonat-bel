import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { formatBelarusPhoneInput, isValidBelarusPhone } from '../utils/phoneValidation';

export function CallbackInlineBanner() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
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
      const res = await fetch('/api/send-lead.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          product: 'Подбор теплицы или поликарбоната',
          details: 'Быстрая заявка со страницы каталога',
          paymentType: 'Консультация',
          pageUrl: window.location.href,
        }),
      });
      if (!res.ok) throw new Error('Ошибка отправки');
      setSent(true);
      setName('');
      setPhone('');
    } catch {
      setError('Не удалось отправить заявку. Позвоните на +375 (29) 846-65-65.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-[#1F6E3D] px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
          <div className="grid gap-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Затрудняетесь с выбором модели?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8ECD9] sm:text-base">
                Оставьте номер, подскажем оптимальный шаг дуг и плотность листа под ваш участок и рассчитаем сумму по рассрочке.
              </p>
            </div>

            {sent ? (
              <div className="flex items-center gap-3 rounded-2xl bg-white/12 p-5 text-white">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-[#A7E07B]" aria-hidden="true" />
                <p className="text-sm font-medium">
                  Заявка отправлена. Перезвоним вам в рабочее время (с 9:00 до 21:00).
                </p>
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
                    className="rounded-xl border border-white/25 bg-white px-3.5 py-3 text-sm text-[#111813] placeholder:text-[#6C7B70] focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(formatBelarusPhoneInput(e.target.value));
                      if (error) setError('');
                    }}
                    placeholder="+375 (29) 846-65-65"
                    aria-label="Номер телефона"
                    className="rounded-xl border border-white/25 bg-white px-3.5 py-3 text-sm text-[#111813] tabular-nums placeholder:text-[#6C7B70] focus:outline-none"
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
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
