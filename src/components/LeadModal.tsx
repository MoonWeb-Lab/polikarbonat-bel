import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Mail, MessageCircle, PhoneCall, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';
import { formatBelarusPhoneInput, isValidBelarusPhone } from '../utils/phoneValidation';
import { submitLeadRequest, type LeadSubmitResult } from '../utils/sendLead';

export function LeadModal() {
  const { orderModalDraft, closeOrderModal, catalog, openPrivacy } = useCatalog();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+375');
  const [comment, setComment] = useState('');
  const [paymentMode, setPaymentMode] = useState<'full' | 'installment'>('full');
  const [consent, setConsent] = useState(true);
  const [phoneError, setPhoneError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultState, setResultState] = useState<LeadSubmitResult | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (orderModalDraft) {
      setPaymentMode(orderModalDraft.isInstallment ? 'installment' : 'full');
      setPhoneError('');
      setSubmitError('');
      setResultState(null);
      setConsent(true);
      setTimeout(() => phoneInputRef.current?.focus(), 60);
    }
  }, [orderModalDraft]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && orderModalDraft) {
        closeOrderModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [orderModalDraft, closeOrderModal]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!orderModalDraft || !consent) return;

    if (!isValidBelarusPhone(phone)) {
      setPhoneError('Введите номер в формате +375 (29) 846-65-65');
      phoneInputRef.current?.focus();
      return;
    }

    setPhoneError('');
    setSubmitError('');
    setSubmitting(true);

    const priceText = orderModalDraft.price ? `${orderModalDraft.price} руб.` : 'Цена по запросу';
    const colorPart = orderModalDraft.color ? `, цвет: ${orderModalDraft.color}` : '';
    const details = `${orderModalDraft.variantLabel}${colorPart}, ${priceText}${comment.trim() ? ` | Комментарий: ${comment.trim()}` : ''}`;

    try {
      const res = await submitLeadRequest({
        name: name.trim(),
        phone: phone.trim(),
        product: orderModalDraft.productTitle,
        details,
        paymentType:
          paymentMode === 'installment'
            ? 'Рассрочка 0% (50% / 25% / 25%)'
            : 'Оплата при получении',
        pageUrl: window.location.href,
        targetEmail: catalog?.leadSettings?.email,
        web3formsKey: catalog?.leadSettings?.web3formsKey,
      });

      setResultState(res);
      setName('');
      setPhone('+375');
      setComment('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Ошибка отправки. Позвоните по номеру +375 (29) 846-65-65.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const price = orderModalDraft?.price ?? null;
  const firstPay = price ? Math.round(price * 0.5) : null;
  const nextPay = price && firstPay !== null ? Math.round((price - firstPay) / 2) : null;

  return (
    <AnimatePresence>
      {orderModalDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOrderModal}
            className="fixed inset-0 touch-none bg-[#111813]/60"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={SPRING_SNAPPY}
            className="relative z-10 max-h-[90vh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-[#DCE3D5] bg-white p-5 shadow-2xl sm:p-6"
          >
            <button
              type="button"
              onClick={closeOrderModal}
              aria-label="Закрыть окно"
              className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#6C7B70] transition-colors hover:bg-[#F3F6EF] hover:text-[#111813]"
            >
              <X className="h-5 w-5" />
            </button>

            {resultState ? (
              <div className="py-4 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5E1] text-[#1F6E3D]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 id="lead-modal-title" className="font-display text-xl font-bold text-[#111813]">
                  {resultState.delivered === 'manual_fallback'
                    ? 'Заявка готова к отправке'
                    : 'Заявка принята'}
                </h3>

                {resultState.delivered === 'manual_fallback' ? (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-sm text-[#435247]">
                      {resultState.message || (
                        <>
                          Нажмите на кнопку ниже, чтобы отправить заполненную заявку на почту{' '}
                          <span className="font-semibold text-[#111813]">{resultState.targetEmail}</span>{' '}
                          или в Telegram:
                        </>
                      )}
                    </p>
                    <a
                      href={resultState.mailtoUrl}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95B16] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B9480C]"
                    >
                      <Mail className="h-4 w-4" />
                      Отправить на почту
                    </a>
                    <a
                      href={resultState.telegramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E3D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#16532D]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Отправить в Telegram
                    </a>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[#435247]">
                    Мы перезвоним в ближайшее время, чтобы уточнить адрес доставки и удобный день.
                  </p>
                )}

                <p className="mt-3 text-xs text-[#6C7B70]">
                  Если вопрос срочный: {catalog?.company.phones[0] ?? '+375 (29) 846-65-65'}
                </p>
                <button
                  type="button"
                  onClick={closeOrderModal}
                  className="mt-4 w-full cursor-pointer rounded-xl border border-[#D4DDD0] px-4 py-2.5 text-sm font-semibold text-[#111813] hover:bg-[#F3F6EF]"
                >
                  Вернуться на сайт
                </button>
              </div>
            ) : (
              <div>
                <h3 id="lead-modal-title" className="font-display pr-8 text-xl font-bold text-[#111813]">
                  {orderModalDraft.productTitle}
                </h3>
                <div className="mt-2 rounded-xl bg-[#F3F6EF] px-3.5 py-2.5 text-sm text-[#435247]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#111813]">
                      {orderModalDraft.variantLabel}
                      {orderModalDraft.color ? ` · ${orderModalDraft.color}` : ''}
                    </span>
                    <span className="font-display font-bold text-[#1F6E3D] tabular-nums">
                      {price ? `${price} руб.` : 'Цена по запросу'}
                    </span>
                  </div>
                  {paymentMode === 'installment' && price && firstPay !== null && nextPay !== null && (
                    <p className="mt-1 text-xs text-[#1F6E3D] tabular-nums">
                      Рассрочка 0%: {firstPay} р. при получении, затем {nextPay} р. и {nextPay} р.
                    </p>
                  )}
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
                  {price !== null && (
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFF2EB] p-1">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('full')}
                        className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                          paymentMode === 'full'
                            ? 'bg-white text-[#111813] shadow-xs'
                            : 'text-[#435247] hover:text-[#111813]'
                        }`}
                      >
                        Оплата при получении
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMode('installment')}
                        className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                          paymentMode === 'installment'
                            ? 'bg-[#1F6E3D] text-white shadow-xs'
                            : 'text-[#435247] hover:text-[#111813]'
                        }`}
                      >
                        Рассрочка 0% (3 мес.)
                      </button>
                    </div>
                  )}

                  <div>
                    <label htmlFor="modal-lead-name" className="mb-1 block text-xs font-semibold text-[#435247]">
                      Ваше имя
                    </label>
                    <input
                      id="modal-lead-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Например, Николай"
                      className="w-full rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2.5 text-sm text-[#111813] placeholder:text-[#8E9B92] focus:border-[#1F6E3D]"
                    />
                  </div>

                  <div>
                    <label htmlFor="modal-lead-phone" className="mb-1 block text-xs font-semibold text-[#435247]">
                      Телефон для связи *
                    </label>
                    <input
                      ref={phoneInputRef}
                      id="modal-lead-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(formatBelarusPhoneInput(e.target.value, phone));
                        if (phoneError) setPhoneError('');
                      }}
                      placeholder="+375 (29) 846-65-65"
                      aria-invalid={Boolean(phoneError)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#111813] tabular-nums placeholder:text-[#8E9B92] ${
                        phoneError ? 'border-red-500 bg-red-50/40' : 'border-[#D4DDD0] bg-white focus:border-[#1F6E3D]'
                      }`}
                    />
                    {phoneError && <p className="mt-1 text-xs text-red-600">{phoneError}</p>}
                  </div>

                  <div>
                    <label htmlFor="modal-lead-comment" className="mb-1 block text-xs font-semibold text-[#435247]">
                      Город или вопрос (необязательно)
                    </label>
                    <input
                      id="modal-lead-comment"
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Например, доставка в Бобруйск + монтаж"
                      className="w-full rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2.5 text-sm text-[#111813] placeholder:text-[#8E9B92] focus:border-[#1F6E3D]"
                    />
                  </div>

                  <label className="flex cursor-pointer items-start gap-2 text-xs text-[#435247]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#D4DDD0] accent-[#1F6E3D]"
                    />
                    <span>
                      Согласен с{' '}
                      <button
                        type="button"
                        onClick={openPrivacy}
                        className="cursor-pointer font-semibold text-[#1F6E3D] underline"
                      >
                        Политикой конфиденциальности
                      </button>
                    </span>
                  </label>

                  {submitError && (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{submitError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !consent}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D95B16] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B9480C] disabled:opacity-60"
                  >
                    <PhoneCall className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Отправляем...' : 'Оставить заявку'}</span>
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
