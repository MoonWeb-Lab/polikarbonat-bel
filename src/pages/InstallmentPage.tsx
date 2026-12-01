import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CallbackInlineBanner } from '../components/CallbackInlineBanner';
import { DeliverySection } from '../components/DeliverySection';
import { FaqSection } from '../components/FaqSection';
import { InstallmentCalculator } from '../components/InstallmentCalculator';
import { SeoHead } from '../components/SeoHead';

export function InstallmentPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      <SeoHead
        title="Рассрочка 0% на теплицы и беседки в Беларуси — поликарбонат.бел"
        description="Оформление рассрочки на 3 месяца без банка и справок: 50% при получении, по 25% во второй и третий месяц. Бесплатная доставка по Беларуси."
        canonicalPath="/rassrochka"
      />

      <section className="bg-white py-6 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7B70]">
            <Link to="/" className="hover:text-[#1F6E3D]">Главная</Link>
            <span>/</span>
            <span className="font-medium text-[#111813]">Рассрочка 0%</span>
          </div>
          <h1 className="font-display mt-3 text-2xl font-extrabold text-[#111813] sm:mt-4 sm:text-4xl">
            Условия рассрочки на теплицы, каркасы и беседки
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#435247] sm:mt-2.5 sm:text-base">
            Мы предоставляем внутреннюю рассрочку на 3 месяца без участия банка, процентов и справок о доходах.
          </p>
        </div>
      </section>

      <InstallmentCalculator />
      <DeliverySection />
      <CallbackInlineBanner />
      <FaqSection />
    </>
  );
}
