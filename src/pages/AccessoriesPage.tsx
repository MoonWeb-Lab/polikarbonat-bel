import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { MessageSquareQuote, Plus, ShoppingCart } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { REVEAL_VIEWPORT, SPRING_SNAPPY } from '../lib/motion';
import { CallbackInlineBanner } from '../components/CallbackInlineBanner';
import { DeliverySection } from '../components/DeliverySection';
import { SeoHead } from '../components/SeoHead';
import { assetUrl } from '../utils/assetUrl';

export function AccessoriesPage() {
  const { catalog, openOrderModal, addToCart, cart, openCartDrawer } = useCatalog();
  const accessories = catalog?.accessories ?? [];
  const reduceMotion = useReducedMotion();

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
            Профили, защитные ленты, термошайбы и стяжки для правильной установки листов толщиной 4, 6, 8 и 10 мм. Добавляйте нужные детали прямо в общий заказ.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {accessories.map((item) => {
              const key = `${item.id}::Комплектующие::`;
              const inCartCount = cart.find((c) => c.key === key)?.quantity ?? 0;

              return (
                <motion.article
                  key={item.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                  transition={SPRING_SNAPPY}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#E0E6DA] bg-white shadow-2xs transition-shadow hover:shadow-md"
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

                    <div className="mt-auto border-t border-[#EEF2EA] pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-lg font-extrabold text-[#1F6E3D] tabular-nums">
                          {item.price ? `${item.price} руб.` : 'Цена по запросу'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {inCartCount > 0 ? (
                          <button
                            type="button"
                            onClick={openCartDrawer}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#1F6E3D] bg-[#EAF5E1] px-3 py-2 text-xs font-semibold text-[#1F6E3D]"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>В заказе ({inCartCount})</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                productId: item.id,
                                productTitle: item.title,
                                variantLabel: 'Комплектующие',
                                price: item.price,
                                image: item.image,
                              })
                            }
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16532D]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>В заявку</span>
                          </button>
                        )}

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
                          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#D95B16] px-3 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
                        >
                          <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Уточнить</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <CallbackInlineBanner />
      <DeliverySection />
    </>
  );
}
