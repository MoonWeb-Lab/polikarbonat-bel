import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, Check, ImageOff, Plus, ShoppingBag, ShoppingCart, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';
import { assetUrl } from '../utils/assetUrl';
import { COLOR_SWATCHES } from '../utils/colorSwatches';

export function ProductDetailsModal() {
  const {
    detailsSelection,
    closeDetailsModal,
    addToCart,
    openOrderModal,
    cart,
    openCartDrawer,
  } = useCatalog();
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const reduceMotion = useReducedMotion();

  const product = detailsSelection?.product ?? null;

  useEffect(() => {
    if (detailsSelection) {
      setSelectedVariantId(
        detailsSelection.variantId || detailsSelection.product.variants[0]?.id || ''
      );
      setSelectedColor(
        detailsSelection.color || detailsSelection.product.colors?.[0] || ''
      );
    }
  }, [detailsSelection]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && product) closeDetailsModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, closeDetailsModal]);

  const currentVariant =
    product?.variants.find((v) => v.id === selectedVariantId) ?? product?.variants[0];

  const discount =
    currentVariant?.oldPrice && currentVariant.oldPrice > currentVariant.price
      ? currentVariant.oldPrice - currentVariant.price
      : 0;

  const firstInstallment = currentVariant ? Math.round(currentVariant.price * 0.5) : 0;
  const currentCartKey = product
    ? `${product.id}::${currentVariant?.label ?? ''}::${selectedColor || ''}`
    : '';
  const inCartCount = cart.find((c) => c.key === currentCartKey)?.quantity ?? 0;

  return (
    <AnimatePresence>
      {product && (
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
            className="fixed inset-0 touch-none bg-[#111813]/60"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={SPRING_SNAPPY}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white shadow-2xl sm:rounded-3xl"
          >
            <button
              type="button"
              onClick={closeDetailsModal}
              aria-label="Закрыть карточку товара"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#111813] shadow-sm transition-colors hover:bg-[#EFF2EB] sm:right-4 sm:top-4"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="overflow-y-auto overscroll-contain">
              {product.image ? (
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#EEF2EA]">
                  <img
                    src={assetUrl(product.image)}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-36 w-full flex-col items-center justify-center gap-1.5 bg-[#F2F5EE] text-[#6C7B70]">
                  <ImageOff className="h-7 w-7 text-[#92A395]" aria-hidden="true" />
                  <span className="text-xs font-medium">Фото пока не добавлено</span>
                </div>
              )}

              <div className="space-y-5 p-6">
                <div>
                  {product.badge && (
                    <span className="inline-block rounded-lg bg-[#EAF5E1] px-2.5 py-0.5 text-xs font-semibold text-[#1F6E3D]">
                      {product.badge}
                    </span>
                  )}
                  <h2 id="product-details-title" className="font-display mt-2 text-2xl font-extrabold text-[#111813]">
                    {product.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#435247]">
                    {product.fullDescription || product.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-sm font-bold text-[#111813]">
                    Технические характеристики
                  </h3>
                  <dl className="mt-2 divide-y divide-[#EEF2EA] border-y border-[#EEF2EA] text-sm">
                    {product.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:gap-4"
                      >
                        <dt className="text-[#6C7B70]">{spec.label}</dt>
                        <dd className="font-medium text-[#111813] sm:text-right">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {product.variants.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-display font-bold text-[#111813]">
                        Выберите {product.optionLabel.toLowerCase()}:
                      </span>
                      {currentVariant?.sublabel && (
                        <span className="text-xs font-semibold text-[#1F6E3D] tabular-nums">
                          {currentVariant.sublabel}
                        </span>
                      )}
                    </div>
                    <div
                      className="grid gap-2 sm:grid-cols-2"
                      role="radiogroup"
                      aria-label={`${product.optionLabel} для ${product.title}`}
                    >
                      {product.variants.map((v) => {
                        const active = v.id === currentVariant?.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setSelectedVariantId(v.id)}
                            className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                              active
                                ? 'border-[#1F6E3D] bg-[#1F6E3D] text-white shadow-xs'
                                : 'border-[#DCE4D5] bg-white text-[#111813] hover:border-[#1F6E3D]'
                            }`}
                          >
                            <span className="font-medium">
                              {v.label}
                              {v.sublabel ? ` (${v.sublabel})` : ''}
                            </span>
                            <span
                              className={`font-display font-bold tabular-nums ${
                                active ? 'text-white' : 'text-[#1F6E3D]'
                              }`}
                            >
                              {v.price} руб.
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {product.colors && product.colors.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-display font-bold text-[#111813]">Цвет поликарбоната:</span>
                      <span className="text-xs font-medium text-[#435247]">{selectedColor}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {product.colors.map((color) => {
                        const active = color === selectedColor;
                        const swatch = COLOR_SWATCHES[color] ?? '#D1D5DB';
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setSelectedColor(color)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? 'border-[#1F6E3D] bg-[#1F6E3D] text-white'
                                : 'border-[#E0E6DA] bg-white text-[#435247] hover:border-[#1F6E3D]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              style={{ backgroundColor: swatch }}
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                            />
                            <span>{color}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-1.5 text-xs text-[#6C7B70]">
                      Цветной поликарбонат под заказ от 2 дней.
                    </p>
                  </div>
                )}

                {currentVariant && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2EA] pt-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-2xl font-extrabold text-[#111813] tabular-nums">
                          {currentVariant.price} руб.
                        </span>
                        {discount > 0 && currentVariant.oldPrice && (
                          <span className="text-sm text-[#6C7B70] line-through tabular-nums">
                            {currentVariant.oldPrice} руб.
                          </span>
                        )}
                      </div>
                      {product.installmentAvailable && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#1F6E3D] tabular-nums">
                          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                          Рассрочка 0%: первый взнос {firstInstallment} руб.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  {currentVariant && (
                    inCartCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          closeDetailsModal();
                          openCartDrawer();
                        }}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#1F6E3D] bg-[#EAF5E1] px-4 py-3 text-sm font-semibold text-[#1F6E3D] hover:bg-[#1F6E3D] hover:text-white"
                      >
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                        <span>В заказе ({inCartCount}) · Открыть</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          addToCart({
                            productId: product.id,
                            productTitle: product.title,
                            variantLabel: currentVariant.label,
                            color: selectedColor || undefined,
                            price: currentVariant.price,
                            image: product.image,
                          });
                        }}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1F6E3D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16532D]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Добавить в заказ</span>
                      </button>
                    )
                  )}

                  {currentVariant && (
                    <button
                      type="button"
                      onClick={() => {
                        closeDetailsModal();
                        openOrderModal({
                          productTitle: product.title,
                          variantLabel: currentVariant.label,
                          price: currentVariant.price,
                          color: selectedColor || undefined,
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
                  Оплата после доставки на адрес и проверки товара на участке.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
