import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FileText, ShieldCheck, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';

export function PrivacyPolicyModal() {
  const { privacyOpen, closePrivacy, catalog } = useCatalog();
  const reduceMotion = useReducedMotion();
  const company = catalog?.company;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && privacyOpen) closePrivacy();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [privacyOpen, closePrivacy]);

  return (
    <AnimatePresence>
      {privacyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePrivacy}
            className="fixed inset-0 touch-none bg-[#111813]/65"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={SPRING_SNAPPY}
            className="relative z-10 flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className="flex shrink-0 items-center justify-between bg-[#132018] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F6E3D] text-[#A7E07B]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="privacy-modal-title" className="font-display text-lg font-bold">
                    Политика конфиденциальности и файлы cookie
                  </h2>
                  <p className="text-xs text-[#A8B8AC]">
                    В соответствии с Законом Республики Беларусь от 07.05.2021 № 99-З
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePrivacy}
                aria-label="Закрыть политику конфиденциальности"
                className="cursor-pointer rounded-xl bg-white/10 p-2 text-[#DCE7DE] transition-colors hover:bg-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed text-[#435247] sm:p-6">
              <div className="rounded-2xl border border-[#DCE4D5] bg-[#F7F8F5] p-4 text-xs leading-relaxed text-[#111813]">
                <div className="mb-1 flex items-center gap-1.5 font-display font-bold text-[#1F6E3D]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Реквизиты владельца сайта</span>
                </div>
                <p>Сайт: поликарбонат.бел</p>
                <p>УНП: {company?.unp ?? '791383026'}</p>
                <p>Расчетный счет: {company?.iban ?? 'BY77ALFA30132G51780010270000'} ({company?.bankName ?? 'ЗАО «Альфа-Банк»'})</p>
                <p>Адрес: {company?.address ?? 'г. Могилев, ул. Островского, 64'}</p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#111813]">
                  1. Какие данные мы собираем
                </h3>
                <p className="mt-1">
                  При заполнении форм обратной связи и оформления заказа вы добровольно передаете имя, контактный номер телефона и при желании адрес доставки или комментарий. Эти данные нужны исключительно для звонка менеджера, расчета стоимости и организации доставки по Беларуси.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#111813]">
                  2. Использование файлов cookie и локального хранилища
                </h3>
                <p className="mt-1">
                  Сайт использует технические cookie и локальное хранилище браузера (`localStorage`) для сохранения выбранных товаров в списке заказа и запоминания вашего выбора в уведомлении о cookie. Мы не передаем ваши контакты сторонним рекламным брокерам.
                </p>
              </div>

              <div>
                <h3 className="font-display text-base font-bold text-[#111813]">
                  3. Срок хранения и ваши права
                </h3>
                <p className="mt-1">
                  Персональные данные обрабатываются до выполнения заказа или отзыва согласия. Согласно Закону РБ № 99-З, вы можете в любой момент запросить изменение или удаление своих контактов по телефону {company?.phones[0] ?? '+375 (29) 846-65-65'} или по адресу самовывоза.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 justify-end border-t border-[#E3E8DE] bg-[#F7F8F5] px-6 py-4">
              <button
                type="button"
                onClick={closePrivacy}
                className="cursor-pointer rounded-xl bg-[#1F6E3D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16532D]"
              >
                Понятно, закрыть
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
