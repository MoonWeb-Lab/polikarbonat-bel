import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ImageOff, Mail, MessageCircle, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';
import { assetUrl } from '../utils/assetUrl';
import { formatBelarusPhoneInput, isValidBelarusPhone } from '../utils/phoneValidation';
import { submitLeadRequest, type LeadSubmitResult } from '../utils/sendLead';

export function OrderDrawer() {
  const {
    catalog,
    cart,
    cartTotal,
    cartDrawerOpen,
    closeCartDrawer,
    updateCartQty,
    removeFromCart,
    clearCart,
    openPrivacy,
  } = useCatalog();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+375');
  const [comment, setComment] = useState('');
  const [paymentMode, setPaymentMode] = useState<'full' | 'installment'>('full');
  const [consent, setConsent] = useState(true);
  const [phoneError, setPhoneError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resultState, setResultState] = useState<LeadSubmitResult | null>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cartDrawerOpen) closeCartDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, closeCartDrawer]);

  const hasPricedItems = cartTotal > 0;
  const hasUnpricedItems = cart.some((item) => item.price === null);
  const firstPay = Math.round(cartTotal * 0.5);
  const nextPay = Math.round((cartTotal - firstPay) / 2);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || !consent) return;

    if (!isValidBelarusPhone(phone)) {
      setPhoneError('Введите номер в формате +375 (29) 846-65-65');
      phoneRef.current?.focus();
      return;
    }

    setPhoneError('');
    setSubmitError('');
    setSubmitting(true);

    const itemsSummary = cart
      .map((item) => {
        const colorPart = item.color ? `, цвет: ${item.color}` : '';
        const pricePart = item.price ? `${item.price * item.quantity} руб.` : 'цена по запросу';
        return `${item.productTitle} (${item.variantLabel}${colorPart}) x ${item.quantity} = ${pricePart}`;
      })
      .join('\n');

    try {
      const res = await submitLeadRequest({
        name: name.trim(),
        phone: phone.trim(),
        product: `Заказ из ${cart.length} поз. (${cartTotal} руб.)`,
        details: `${itemsSummary}${comment.trim() ? `\nКомментарий: ${comment.trim()}` : ''}`,
        paymentType:
          paymentMode === 'installment'
            ? 'Рассрочка 0% (50% / 25% / 25%)'
            : 'Оплата при получении',
        pageUrl: window.location.href,
        targetEmail: catalog?.leadSettings?.email,
        web3formsKey: catalog?.leadSettings?.web3formsKey,
      });

      setResultState(res);
      clearCart();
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

  const resetAndClose = () => {
    setResultState(null);
    closeCartDrawer();
  };

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 touch-none bg-[#111813]/60"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            animate={{ x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
            transition={SPRING_SNAPPY}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E3E8DE] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="h-5 w-5 text-[#1F6E3D]" aria-hidden="true" />
                <h2 id="order-drawer-title" className="font-display text-lg font-bold text-[#111813]">
                  Ваш заказ {cart.length > 0 ? `(${cart.length})` : ''}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Закрыть список заказа"
                className="cursor-pointer rounded-xl p-2 text-[#6C7B70] transition-colors hover:bg-[#F3F6EF] hover:text-[#111813]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
              {resultState ? (
                <div className="py-6 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5E1] text-[#1F6E3D]">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111813]">
                    {resultState.delivered === 'manual_fallback'
                      ? 'Заказ сформирован'
                      : 'Заявка отправлена'}
                  </h3>

                  {resultState.delivered === 'manual_fallback' ? (
                    <div className="mt-3 space-y-3">
                      <p className="text-sm text-[#435247]">
                        {resultState.message || (
                          <>
                            Нажмите кнопку ниже, чтобы отправить готовую заявку на почту{' '}
                            <span className="font-semibold text-[#111813]">{resultState.targetEmail}</span>{' '}
                            или в Telegram:
                          </>
                        )}
                      </p>
                      <a
                        href={resultState.mailtoUrl}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95B16] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B9480C]"
                      >
                        <Mail className="h-4 w-4" />
                        Отправить на почту
                      </a>
                      <a
                        href={resultState.telegramUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F6E3D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16532D]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Отправить в Telegram
                      </a>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-[#435247]">
                      Мы получили список выбранных позиций и скоро перезвоним для уточнения доставки.
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-5 w-full cursor-pointer rounded-xl border border-[#D4DDD0] px-4 py-2.5 text-sm font-semibold text-[#111813] hover:bg-[#F3F6EF]"
                  >
                    Закрыть
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-display text-base font-bold text-[#111813]">
                    В заказе пока пусто
                  </p>
                  <p className="mt-1.5 text-sm text-[#6C7B70]">
                    Добавляйте теплицы, листы поликарбоната, каркасы или комплектующие кнопкой «В заявку», чтобы отправить всё одним заказом.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.key}
                        className="flex gap-3 rounded-2xl border border-[#E3E8DE] bg-[#FAFBF8] p-3"
                      >
                        {item.image ? (
                          <img
                            src={assetUrl(item.image)}
                            alt={item.productTitle}
                            className="h-16 w-20 shrink-0 rounded-xl bg-[#EEF2EA] object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-[#EEF2EA] text-[#92A395]">
                            <ImageOff className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-sm font-bold leading-snug text-[#111813]">
                            {item.productTitle}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6C7B70]">
                            {item.variantLabel}
                            {item.color ? ` · ${item.color}` : ''}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-lg border border-[#D4DDD0] bg-white">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, -1)}
                                aria-label="Уменьшить количество"
                                className="cursor-pointer p-1.5 text-[#435247] hover:text-[#111813]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, 1)}
                                aria-label="Увеличить количество"
                                className="cursor-pointer p-1.5 text-[#435247] hover:text-[#111813]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-display text-sm font-extrabold text-[#1F6E3D] tabular-nums">
                              {item.price ? `${item.price * item.quantity} руб.` : 'по запросу'}
                            </span>

                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label="Удалить позицию"
                              className="cursor-pointer rounded-lg p-1 text-[#8E9B92] hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-[#F3F6EF] p-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-sm font-medium text-[#435247]">Итого по заказу:</span>
                      <span className="font-display text-xl font-extrabold text-[#111813] tabular-nums">
                        {hasPricedItems ? `${cartTotal} руб.` : 'по запросу'}
                      </span>
                    </div>
                    {hasUnpricedItems && (
                      <p className="mt-1 text-xs text-[#6C7B70]">
                        Часть комплектующих без фиксированной цены — точную сумму назовем при звонке.
                      </p>
                    )}
                    {hasPricedItems && paymentMode === 'installment' && (
                      <p className="mt-1.5 text-xs font-medium text-[#1F6E3D] tabular-nums">
                        Рассрочка 0%: {firstPay} р. при получении, затем {nextPay} р. и {nextPay} р.
                      </p>
                    )}
                  </div>

                  <form id="drawer-order-form" onSubmit={handleSubmit} noValidate className="space-y-3">
                    {hasPricedItems && (
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFF2EB] p-1">
                        <button
                          type="button"
                          onClick={() => setPaymentMode('full')}
                          className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
                            paymentMode === 'full' ? 'bg-white text-[#111813] shadow-2xs' : 'text-[#435247]'
                          }`}
                        >
                          При получении
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMode('installment')}
                          className={`cursor-pointer rounded-lg py-2 text-xs font-semibold transition-colors ${
                            paymentMode === 'installment'
                              ? 'bg-[#1F6E3D] text-white shadow-2xs'
                              : 'text-[#435247]'
                          }`}
                        >
                          Рассрочка 0%
                        </button>
                      </div>
                    )}

                    <div>
                      <label htmlFor="drawer-name" className="mb-1 block text-xs font-semibold text-[#435247]">
                        Ваше имя
                      </label>
                      <input
                        id="drawer-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Например, Николай"
                        className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-sm focus:border-[#1F6E3D]"
                      />
                    </div>

                    <div>
                      <label htmlFor="drawer-phone" className="mb-1 block text-xs font-semibold text-[#435247]">
                        Телефон для связи *
                      </label>
                      <input
                        ref={phoneRef}
                        id="drawer-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(formatBelarusPhoneInput(e.target.value, phone));
                          if (phoneError) setPhoneError('');
                        }}
                        placeholder="+375 (29) 846-65-65"
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums ${
                          phoneError ? 'border-red-500 bg-red-50/30' : 'border-[#D4DDD0] focus:border-[#1F6E3D]'
                        }`}
                      />
                      {phoneError && <p className="mt-1 text-xs text-red-600">{phoneError}</p>}
                    </div>

                    <div>
                      <label htmlFor="drawer-comment" className="mb-1 block text-xs font-semibold text-[#435247]">
                        Город доставки или комментарий
                      </label>
                      <input
                        id="drawer-comment"
                        type="text"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Например, Могилев, нужна сборка"
                        className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-sm focus:border-[#1F6E3D]"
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
                        Согласен на обработку данных по{' '}
                        <button
                          type="button"
                          onClick={openPrivacy}
                          className="cursor-pointer font-semibold text-[#1F6E3D] underline"
                        >
                          Политике конфиденциальности
                        </button>
                      </span>
                    </label>

                    {submitError && (
                      <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                        {submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting || !consent}
                      className="w-full cursor-pointer rounded-xl bg-[#D95B16] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B9480C] disabled:opacity-50"
                    >
                      {submitting ? 'Отправляем заказ...' : 'Оформить заказ'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
