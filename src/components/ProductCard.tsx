import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarClock, Info, Plus, ShoppingBag, ShoppingCart } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { REVEAL_VIEWPORT, SPRING_SNAPPY } from '../lib/motion';
import type { ProductItem } from '../types/catalog';
import { assetUrl } from '../utils/assetUrl';

const COLOR_SWATCHES: Record<string, string> = {
  Прозрачный: '#E8F3F5',
  Зеленый: '#2E8B57',
  Красный: '#C93B3B',
  Синий: '#2B6CB0',
  Бирюза: '#2C9CA8',
  Оранжевый: '#E07A22',
  Молочный: '#F3EFE6',
  Бронза: '#8B5E3C',
  Тонированный: '#4B5563',
  Желтый: '#EAB308',
  Серый: '#9CA3AF',
  Коричневый: '#6B4423',
  Бордо: '#7F1D1D',
};

interface ProductCardProps {
  product: ProductItem;
  onSelectInstallmentLocal?: () => void;
}

export function ProductCard({ product, onSelectInstallmentLocal }: ProductCardProps) {
  const {
    openOrderModal,
    setSelectedInstallment,
    openDetailsModal,
    addToCart,
    cart,
    openCartDrawer,
  } = useCatalog();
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

  const currentCartKey = `${product.id}::${currentVariant?.label ?? ''}::${selectedColor || ''}`;
  const inCartCount = cart.find((c) => c.key === currentCartKey)?.quantity ?? 0;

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

  const handleAddToCart = () => {
    if (!currentVariant) return;
    addToCart({
      productId: product.id,
      productTitle: product.title,
      variantLabel: currentVariant.label,
      color: selectedColor || undefined,
      price: currentVariant.price,
      image: product.image,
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
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E0E6DA] bg-white shadow-xs transition-shadow duration-200 hover:border-[#B8CBB2] hover:shadow-md"
    >
      <div
        onClick={() => openDetailsModal(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDetailsModal(product);
          }
        }}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#EEF2EA]"
      >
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

        <button
          type="button"
          onClick={() => openDetailsModal(product)}
          className="mt-2 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-[#1F6E3D] hover:underline"
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Полное описание и характеристики</span>
        </button>

        <dl className="mt-3 space-y-1.5 rounded-xl bg-[#F7F8F5] p-3 text-xs">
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
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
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
          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#435247]">Цвет листа:</span>
              <span className="font-medium text-[#111813]">{selectedColor}</span>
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
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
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
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="border-t border-[#EEF2EA] pt-4">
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
              <button
                type="button"
                onClick={handleJumpToInstallment}
                className="mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#1F6E3D] hover:underline tabular-nums"
              >
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Рассрочка 0%: первый взнос {firstInstallmentPay} руб.</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
            {inCartCount > 0 ? (
              <button
                type="button"
                onClick={openCartDrawer}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#1F6E3D] bg-[#EAF5E1] px-3 py-2.5 text-sm font-semibold text-[#1F6E3D] transition-colors hover:bg-[#1F6E3D] hover:text-white"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>В заказе ({inCartCount})</span>
              </button>
            ) : (
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                onClick={handleAddToCart}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#16532D]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>В заявку</span>
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => handleOrder(false)}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#D95B16] px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#B9480C]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Быстрый заказ</span>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
