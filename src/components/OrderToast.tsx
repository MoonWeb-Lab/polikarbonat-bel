import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ShoppingCart, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';

export function OrderToast() {
  const { toastText, dismissToast, cartCount, openCartDrawer } = useCatalog();
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {toastText && (
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
          transition={SPRING_SNAPPY}
          className="fixed bottom-4 left-4 right-4 z-40 sm:left-6 sm:right-auto sm:max-w-md"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#2D4435] bg-[#132018] px-4 py-3 text-white shadow-xl">
            <div className="flex min-w-0 items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#A7E07B]" aria-hidden="true" />
              <span className="truncate text-xs font-medium sm:text-sm">{toastText}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  dismissToast();
                  openCartDrawer();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D95B16] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B9480C]"
              >
                <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Заказ ({cartCount})</span>
              </button>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Скрыть уведомление"
                className="cursor-pointer rounded-lg p-1 text-[#A8B8AC] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
