import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';

const INSTALL_TABS = [
  {
    id: 'arch-3m',
    label: 'Теплицы ширина 3 м',
    rows: [
      { size: 'Длина 4 метра', price: 'от 140 руб.' },
      { size: 'Длина 6 метров', price: 'от 160 руб.' },
      { size: 'Длина 8 метров', price: 'от 180 руб.' },
      { size: 'Длина 10 метров', price: 'от 200 руб.' },
    ],
  },
  {
    id: 'wide',
    label: 'Широкие 3,5 и 4 м',
    rows: [
      { size: 'Длина 4 метра', price: 'от 160 руб.' },
      { size: 'Длина 6 метров', price: 'от 180 руб.' },
      { size: 'Длина 8 метров', price: 'от 200 руб.' },
      { size: 'Длина 10 метров', price: 'от 220 руб.' },
    ],
  },
  {
    id: 'besedki',
    label: 'Сборка беседок',
    rows: [
      { size: 'Длина 1,9 м (до 8 чел.)', price: 'от 120 руб.' },
      { size: 'Длина 3 м (до 10 чел.)', price: 'от 140 руб.' },
      { size: 'Длина 4 м (до 12 чел.)', price: 'от 160 руб.' },
    ],
  },
];

export function InstallationTable() {
  const [activeTabId, setActiveTabId] = useState(INSTALL_TABS[0].id);
  const { openOrderModal } = useCatalog();
  const activeTab = INSTALL_TABS.find((t) => t.id === activeTabId) ?? INSTALL_TABS[0];

  return (
    <section id="installation" className="scroll-mt-24 py-8 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-xs sm:rounded-3xl sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1F6E3D]">
                <Wrench className="h-4 w-4" aria-hidden="true" />
                Монтаж под ключ
              </span>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-[#111813] sm:text-3xl">
                Стоимость сборки на вашем участке
              </h2>
              <p className="mt-1.5 text-sm text-[#435247]">
                Точную цену монтажа подскажем при заказе в зависимости от грунта и выбранной модели.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#EFF2EB] p-1">
              {INSTALL_TABS.map((tab) => {
                const active = tab.id === activeTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className={`relative cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active ? 'text-white' : 'text-[#435247] hover:text-[#111813]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="installTabIndicator"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-[#1F6E3D]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#E3E8DE]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3F6EF] text-xs uppercase text-[#6C7B70]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Размер конструкции</th>
                  <th className="px-5 py-3 text-right font-semibold">Стоимость сборки</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EA]">
                {activeTab.rows.map((row) => (
                  <tr key={row.size} className="bg-white transition-colors hover:bg-[#FAFBF8]">
                    <td className="px-5 py-3.5 font-medium text-[#111813]">{row.size}</td>
                    <td className="px-5 py-3.5 text-right font-display font-bold text-[#1F6E3D] tabular-nums">
                      {row.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#6C7B70]">
              Собираем в день доставки или по согласованному графику.
            </p>
            <button
              type="button"
              onClick={() =>
                openOrderModal({
                  productTitle: `Заказ с установкой (${activeTab.label})`,
                  variantLabel: 'Консультация по монтажу',
                  price: null,
                  isInstallment: false,
                })
              }
              className="cursor-pointer rounded-xl bg-[#1F6E3D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16532D]"
            >
              Заказать с установкой
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
