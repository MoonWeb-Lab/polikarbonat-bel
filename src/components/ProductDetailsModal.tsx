import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Plus, ShoppingBag, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';
import { assetUrl } from '../utils/assetUrl';

export function ProductDetailsModal() {
  const { detailsProduct, closeDetailsModal, addToCart, openOrderModal } = useCatalog();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailsProduct) closeDetailsModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailsProduct, closeDetailsModal]);

  const firstVariant = detailsProduct?.variants[0];

  return (
    <AnimatePresence>
      {detailsProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-details-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDetailsModal}
            className="fixed inset-0 bg-[#111813]/60 backdrop-blur-xs"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
            transition={SPRING_SNAPPY}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#DCE4D5] bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={closeDetailsModal}
              aria-label="Закрыть карточку товара"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111813] shadow-sm transition-colors hover:bg-[#EFF2EB]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="overflow-y-auto">
              <div className="aspect-[16/9] w-full overflow-hidden bg-[#EEF2EA]">
                <img
                  src={assetUrl(detailsProduct.image)}
                  alt={detailsProduct.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-4 p-6">
                <div>
                  {detailsProduct.badge && (
                    <span className="inline-block rounded-lg bg-[#EAF5E1] px-2.5 py-0.5 text-xs font-semibold text-[#1F6E3D]">
                      {detailsProduct.badge}
                    </span>
                  )}
                  <h2 id="product-details-title" className="font-display mt-2 text-2xl font-extrabold text-[#111813]">
                    {detailsProduct.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#435247]">
                    {detailsProduct.fullDescription || detailsProduct.description}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E3E8DE] bg-[#F7F8F5] p-4">
                  <h3 className="font-display text-sm font-bold text-[#111813]">
                    Технические характеристики
                  </h3>
                  <dl className="mt-2.5 space-y-2 text-sm">
                    {detailsProduct.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex flex-col justify-between gap-1 border-b border-[#E7ECE2] pb-1.5 last:border-none last:pb-0 sm:flex-row sm:gap-4"
                      >
                        <dt className="text-[#6C7B70]">{spec.label}</dt>
                        <dd className="font-medium text-[#111813] sm:text-right">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {detailsProduct.variants.length > 0 && (
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#111813]">
                      Варианты и стоимость ({detailsProduct.optionLabel})
                    </h3>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {detailsProduct.variants.map((v) => (
                        <div
                          key={v.id}
                          className="flex items-center justify-between rounded-xl border border-[#DCE4D5] bg-white px-3.5 py-2.5 text-sm"
                        >
                          <span className="font-medium text-[#111813]">
                            {v.label}
                            {v.sublabel ? ` (${v.sublabel})` : ''}
                          </span>
                          <span className="font-display font-bold text-[#1F6E3D] tabular-nums">
                            {v.price} руб.
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {detailsProduct.colors && detailsProduct.colors.length > 0 && (
                  <p className="text-xs text-[#435247]">
                    Доступные цвета: {detailsProduct.colors.join(', ')}.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {firstVariant && (
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          productId: detailsProduct.id,
                          productTitle: detailsProduct.title,
                          variantLabel: firstVariant.label,
                          color: detailsProduct.colors?.[0],
                          price: firstVariant.price,
                          image: detailsProduct.image,
                        });
                        closeDetailsModal();
                      }}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1F6E3D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16532D]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Добавить в заказ</span>
                    </button>
                  )}

                  {firstVariant && (
                    <button
                      type="button"
                      onClick={() => {
                        closeDetailsModal();
                        openOrderModal({
                          productTitle: detailsProduct.title,
                          variantLabel: firstVariant.label,
                          price: firstVariant.price,
                          color: detailsProduct.colors?.[0],
                          isInstallment: false,
                        });
                      }}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#D95B16] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B9480C]"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Быстрый заказ</span>
                    </button>
                  )}
                </div>

                <p className="flex items-center gap-1.5 text-xs text-[#6C7B70]">
                  <Check className="h-3.5 w-3.5 text-[#1F6E3D]" aria-hidden="true" />
                  Оплата только при получении и проверке товара на участке.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
