import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareQuote } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { CallbackInlineBanner } from '../components/CallbackInlineBanner';
import { DeliverySection } from '../components/DeliverySection';
import { SeoHead } from '../components/SeoHead';
import { assetUrl } from '../utils/assetUrl';

export function AccessoriesPage() {
  const { catalog, openOrderModal } = useCatalog();
  const accessories = catalog?.accessories ?? [];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <>
      <SeoHead
        title="Комплектующие для поликарбоната и теплиц — поликарбонат.бел"
        description="Алюминиевые и пластиковые профили, герметизирующая и перфорированная ленты, термошайбы, стяжная лента, саморезы и уплотнители с доставкой по Беларуси."
        canonicalPath="/komplektuyushchie"
      />

      <section className="border-b border-[#E3E8DE] bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7B70]">
            <Link to="/" className="hover:text-[#1F6E3D]">Главная</Link>
            <span>/</span>
            <span className="font-medium text-[#111813]">Комплектующие</span>
          </div>

          <h1 className="font-display mt-4 text-3xl font-extrabold text-[#111813] sm:text-4xl">
            Комплектующие для монтажа поликарбоната
          </h1>
          <p className="mt-2.5 max-w-2xl text-base text-[#435247]">
            Профили, защитные ленты, термошайбы и стяжки для правильной установки листов толщиной 4, 6, 8 и 10 мм.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {accessories.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E0E6DA] bg-white shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3F6EF]">
                  <img
                    src={assetUrl(item.image)}
                    alt={item.title}
                    width={480}
                    height={300}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-base font-bold text-[#111813]">{item.title}</h2>
                  <p className="mt-1.5 text-sm text-[#435247]">{item.note}</p>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EEF2EA] pt-4">
                    <span className="font-display text-lg font-extrabold text-[#1F6E3D] tabular-nums">
                      {item.price ? `${item.price} руб.` : 'Цена по запросу'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        openOrderModal({
                          productTitle: item.title,
                          variantLabel: 'Комплектующие',
                          price: item.price,
                          isInstallment: false,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D95B16] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
                    >
                      <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
                      <span>Уточнить цену</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CallbackInlineBanner />
      <DeliverySection />
    </>
  );
}
