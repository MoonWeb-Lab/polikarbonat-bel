import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SPRING_SNAPPY } from '../lib/motion';

const FAQ_ITEMS = [
  {
    q: 'Какой каркас выбрать: 20x20 или 40x20 мм, шаг 1 м или 0,67 м?',
    a: 'Если участок защищен от сильного ветра и есть возможность счищать снег зимой, подойдет профиль 20x20 мм. Для открытых участков и чтобы не переживать за снеговую нагрузку, лучше брать профиль 40x20 мм с шагом дуг 0,67 м.',
  },
  {
    q: 'Как работает рассрочка на 3 месяца без банка?',
    a: 'Оформление проходит напрямую при доставке, без справок о доходах и походов в банк. В день доставки вы оплачиваете 50% стоимости, еще 25% через месяц и оставшиеся 25% через два месяца. Переплата составляет 0 рублей.',
  },
  {
    q: 'Какой поликарбонат идет в комплекте с теплицами?',
    a: 'Все теплицы укомплектованы белорусским сотовым поликарбонатом толщиной 4 мм с защитой от ультрафиолета. По желанию можно выбрать более плотный лист («Скарб» или «Скарб-про») или цветной поликарбонат.',
  },
  {
    q: 'Что входит в стандартный комплект теплицы?',
    a: 'Цельногнутые оцинкованные дуги, продольные перемычки, два торца с дверьми и двумя форточками, листы поликарбоната и весь необходимый крепеж для сборки.',
  },
  {
    q: 'Как быстро привозите заказ после звонка?',
    a: 'По Могилеву и ближайшим районам доставка возможна в течение 1–2 дней, по Минской, Гомельской и Витебской областям развозим машинами по графику несколько раз в неделю.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduceMotion = useReducedMotion();

  return (
    <section id="faq" className="scroll-mt-24 py-8 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-extrabold text-[#111813] sm:text-4xl">
            Частые вопросы
          </h2>
          <p className="mt-2 text-sm text-[#435247] sm:mt-2.5 sm:text-base">
            Коротко о каркасах, рассрочке и доставке по областям.
          </p>
        </div>

        <div className="mt-5 space-y-2.5 sm:mt-8 sm:space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-[#111813] transition-colors hover:bg-[#FAFBF8]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#1F6E3D] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      animate={reduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={SPRING_SNAPPY}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#EEF2EA] px-5 py-4 text-sm leading-relaxed text-[#435247]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
