import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarClock, Check, ShoppingBag } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { REVEAL_VIEWPORT, SPRING_SNAPPY } from '../lib/motion';
import type { ProductItem } from '../types/catalog';
import { assetUrl } from '../utils/assetUrl';

interface ProductCardProps {
  product: ProductItem;
  onSelectInstallmentLocal?: () => void;
}

export function ProductCard({ product, onSelectInstallmentLocal }: ProductCardProps) {
  const { openOrderModal, setSelectedInstallment } = useCatalog();
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id ?? '');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] ?? '');
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const currentVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const discount =
    currentVariant?.oldPrice && currentVariant.oldPrice > currentVariant.price
      ? currentVariant.oldPrice - currentVariant.price
      : 0;

  const firstInstallmentPay = currentVariant ? Math.round(currentVariant.price * 0.5) : 0;

  const handleOrder = (isInstallment: boolean) => {
    if (!currentVariant) return;
    openOrderModal({
      productTitle: product.title,
      variantLabel: currentVariant.label,
      price: currentVariant.price,
      color: selectedColor || undefined,
      isInstallment,
    });
  };

  const handleJumpToInstallment = () => {
    if (!currentVariant) return;
    setSelectedInstallment({
      productTitle: product.title,
      variantLabel: currentVariant.label,
      price: currentVariant.price,
      color: selectedColor || undefined,
      isInstallment: true,
    });

    if (onSelectInstallmentLocal) {
      onSelectInstallmentLocal();
      return;
    }

    const el = document.getElementById('rassrochka');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/teplicy#rassrochka');
    }
  };

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={SPRING_SNAPPY}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E0E6DA] bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#B8CBB2] hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF2EA]">
        <img
          src={assetUrl(product.image)}
          alt={product.title}
          width={640}
          height={480}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-lg bg-[#1F6E3D] px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="rounded-lg bg-[#D95B16] px-2.5 py-1 text-xs font-semibold text-white shadow-xs tabular-nums">
              Выгода {discount} р.
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-[#111813]">
          {product.title}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-[#435247]">{product.description}</p>

        <dl className="mt-3.5 space-y-1.5 rounded-xl bg-[#F7F8F5] p-3 text-xs">
          {product.specs.map((spec) => (
            <div key={spec.label} className="flex items-start justify-between gap-3">
              <dt className="shrink-0 text-[#6C7B70]">{spec.label}:</dt>
              <dd className="text-right font-medium text-[#111813]">{spec.value}</dd>
            </div>
          ))}
        </dl>

        {product.variants.length > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#435247]">{product.optionLabel}:</span>
              {currentVariant?.sublabel && (
                <span className="font-medium text-[#1F6E3D] tabular-nums">
                  {currentVariant.sublabel}
                </span>
              )}
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              role="radiogroup"
              aria-label={`${product.optionLabel} для ${product.title}`}
            >
              {product.variants.map((variant) => {
                const active = variant.id === currentVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all tabular-nums ${
                      active
                        ? 'border-[#1F6E3D] bg-[#1F6E3D] text-white shadow-xs'
                        : 'border-[#D4DDD0] bg-white text-[#435247] hover:border-[#1F6E3D] hover:text-[#111813]'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {product.colors && product.colors.length > 0 && (
          <div className="mt-3">
            <span className="mb-1.5 block text-xs font-semibold text-[#435247]">
              Цвет листа: <span className="font-normal text-[#111813]">{selectedColor}</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {product.colors.map((color) => {
                const active = color === selectedColor;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#1F6E3D] bg-[#EAF5E1] text-[#1F6E3D]'
                        : 'border-[#E0E6DA] bg-white text-[#6C7B70] hover:border-[#B8CBB2]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between gap-2 border-t border-[#EEF2EA] pt-4">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#111813] tabular-nums">
                  {currentVariant?.price} руб.
                </span>
                {currentVariant?.oldPrice && currentVariant.oldPrice > currentVariant.price && (
                  <span className="text-sm text-[#6C7B70] line-through tabular-nums">
                    {currentVariant.oldPrice} руб.
                  </span>
                )}
              </div>
              {product.installmentAvailable && currentVariant && (
                <p className="mt-0.5 text-xs font-medium text-[#1F6E3D] tabular-nums">
                  Рассрочка 0%: первый взнос {firstInstallmentPay} руб.
                </p>
              )}
            </div>
          </div>

          <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleOrder(false)}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#D95B16] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B9480C] ${
                product.installmentAvailable ? '' : 'sm:col-span-2'
              }`}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Заказать</span>
            </button>

            {product.installmentAvailable && (
              <button
                type="button"
                onClick={handleJumpToInstallment}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#1F6E3D] bg-[#EAF5E1] px-3 py-2.5 text-sm font-semibold text-[#1F6E3D] transition-colors hover:bg-[#1F6E3D] hover:text-white"
              >
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
                <span>Рассрочка 0%</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
