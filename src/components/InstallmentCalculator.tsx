import { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, FileCheck2 } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export function InstallmentCalculator() {
  const { catalog, selectedInstallment, openOrderModal } = useCatalog();

  const eligibleProducts =
    catalog?.products.filter((p) => p.installmentAvailable && p.variants.length > 0) ?? [];

  const [selectedProdId, setSelectedProdId] = useState<string>('');
  const [selectedVarId, setSelectedVarId] = useState<string>('');

  useEffect(() => {
    if (selectedInstallment) {
      const foundProd = eligibleProducts.find((p) => p.title === selectedInstallment.productTitle);
      if (foundProd) {
        setSelectedProdId(foundProd.id);
        const foundVar = foundProd.variants.find(
          (v) => v.label === selectedInstallment.variantLabel
        );
        if (foundVar) setSelectedVarId(foundVar.id);
        return;
      }
    }
    if (!selectedProdId && eligibleProducts[0]) {
      setSelectedProdId(eligibleProducts[0].id);
      setSelectedVarId(eligibleProducts[0].variants[0]?.id ?? '');
    }
  }, [selectedInstallment, eligibleProducts, selectedProdId]);

  const activeProduct =
    eligibleProducts.find((p) => p.id === selectedProdId) ?? eligibleProducts[0];
  const activeVariant =
    activeProduct?.variants.find((v) => v.id === selectedVarId) ?? activeProduct?.variants[0];

  const total = activeVariant?.price ?? 600;
  const firstMonth = Math.round(total * 0.5);
  const secondMonth = Math.round((total - firstMonth) / 2);
  const thirdMonth = total - firstMonth - secondMonth;

  const steps = [
    {
      num: '01',
      title: '1-й месяц: 50%',
      amount: firstMonth,
      text: 'Оплачиваете половину стоимости при получении теплицы и проверке комплектности на участке.',
    },
    {
      num: '02',
      title: '2-й месяц: 25%',
      amount: secondMonth,
      text: 'Через 30 дней вносите вторую часть без визита в банк, справок о доходах и скрытых комиссий.',
    },
    {
      num: '03',
      title: '3-й месяц: 25%',
      amount: thirdMonth,
      text: 'Последний платеж через 60 дней. Переплата за весь срок составляет ровно 0 рублей.',
    },
  ];

  const handleApplyInstallment = () => {
    if (!activeProduct || !activeVariant) return;
    openOrderModal({
      productTitle: activeProduct.title,
      variantLabel: activeVariant.label,
      price: activeVariant.price,
      color: selectedInstallment?.color,
      isInstallment: true,
    });
  };

  return (
    <section
      id="rassrochka"
      className="scroll-mt-24 border-y border-[#E3E8DE] bg-white py-8 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF5E1] px-3 py-1 text-xs font-semibold text-[#1F6E3D]">
            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Без банка и переплат
          </span>
          <h2 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#111813] sm:mt-3 sm:text-4xl">
            Рассрочка 0% на 3 месяца от продавца
          </h2>
          <p className="mt-2 text-sm text-[#435247] sm:mt-3 sm:text-base">
            Выберите модель ниже и сразу посмотрите точный график платежей в белорусских рублях.
          </p>
        </div>

        {activeProduct && (
          <div className="mt-5 rounded-2xl border border-[#D8E2D0] bg-[#F7F8F5] p-4 sm:mt-8 sm:p-6">
            <div className="grid gap-4 md:grid-cols-[1fr_auto_auto] md:items-end">
              <div>
                <label
                  htmlFor="installment-model"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#435247]"
                >
                  <Calculator className="h-3.5 w-3.5 text-[#1F6E3D]" aria-hidden="true" />
                  Модель теплицы, каркаса или беседки
                </label>
                <select
                  id="installment-model"
                  value={activeProduct.id}
                  onChange={(e) => {
                    const next = eligibleProducts.find((p) => p.id === e.target.value);
                    setSelectedProdId(e.target.value);
                    setSelectedVarId(next?.variants[0]?.id ?? '');
                  }}
                  className="w-full rounded-xl border border-[#CFD9C9] bg-white px-3.5 py-2.5 text-sm font-medium text-[#111813] focus:border-[#1F6E3D] focus:outline-none"
                >
                  {eligibleProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="installment-variant"
                  className="mb-1.5 block text-xs font-semibold text-[#435247]"
                >
                  {activeProduct.optionLabel}
                </label>
                <select
                  id="installment-variant"
                  value={activeVariant?.id ?? ''}
                  onChange={(e) => setSelectedVarId(e.target.value)}
                  className="w-full rounded-xl border border-[#CFD9C9] bg-white px-3.5 py-2.5 text-sm font-medium text-[#111813] tabular-nums focus:border-[#1F6E3D] focus:outline-none"
                >
                  {activeProduct.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.price} руб.)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl bg-white px-4 py-2.5 border border-[#DCE5D5]">
                <span className="text-xs text-[#6C7B70]">Полная цена:</span>
                <span className="font-display text-xl font-extrabold text-[#111813] tabular-nums">
                  {total} руб.
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-3.5 sm:mt-8 sm:gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.num}
              className="relative overflow-hidden rounded-2xl border border-[#E0E6DA] bg-[#FBFDF9] p-4 sm:p-6"
            >
              <span
                aria-hidden="true"
                className="font-display pointer-events-none absolute right-5 top-3 text-5xl font-extrabold text-[#1F6E3D]/12 tabular-nums sm:text-6xl"
              >
                {step.num}
              </span>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1F6E3D]">
                {step.title}
              </p>
              <p className="font-display mt-1.5 text-2xl font-extrabold text-[#111813] tabular-nums sm:mt-2 sm:text-3xl">
                {step.amount} руб.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#435247] sm:mt-3">{step.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#132018] px-4 py-4 text-white sm:mt-8 sm:flex-row sm:gap-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A7E07B]" aria-hidden="true" />
            <p className="text-sm text-[#DCE7DE]">
              Нужен только паспорт для оформления на месте. Доставляем бесплатно по всей Беларуси.
            </p>
          </div>
          <button
            type="button"
            onClick={handleApplyInstallment}
            className="shrink-0 cursor-pointer rounded-xl bg-[#D95B16] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B9480C]"
          >
            Оформить в рассрочку
          </button>
        </div>
      </div>
    </section>
  );
}
