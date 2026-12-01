import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';

const COOKIE_KEY = 'polikarbonat_cookie_consent_v1';

export function CookieBanner() {
  const { openPrivacy } = useCatalog();
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const accept = (mode: 'all' | 'necessary') => {
    try {
      localStorage.setItem(COOKIE_KEY, mode);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          transition={SPRING_SNAPPY}
          aria-label="Уведомление об использовании файлов cookie"
          className="fixed bottom-3 left-3 right-3 z-40 sm:bottom-4 sm:left-auto sm:right-6 sm:max-w-md"
        >
          <div className="rounded-2xl border border-[#2D4435] bg-[#132018]/95 p-3.5 text-white shadow-2xl backdrop-blur-md sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F6E3D] text-[#A7E07B]">
                  <Cookie className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-xs font-bold sm:text-sm">Файлы cookie</span>
              </div>
              <button
                type="button"
                onClick={() => accept('necessary')}
                aria-label="Закрыть уведомление о cookie"
                className="cursor-pointer rounded-lg p-1 text-[#A8B8AC] transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#C9D6CC]">
              Мы сохраняем cookie и выбранные позиции заказа в браузере для удобства работы с сайтом.
            </p>
            <button
              type="button"
              onClick={openPrivacy}
              className="mt-1 inline-block cursor-pointer text-left text-xs font-semibold text-[#A7E07B] underline underline-offset-2 hover:text-white"
            >
              Политика конфиденциальности (Закон РБ № 99-З)
            </button>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => accept('all')}
                className="cursor-pointer rounded-xl bg-[#1F6E3D] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5BA329]"
              >
                Принять все
              </button>
              <button
                type="button"
                onClick={() => accept('necessary')}
                className="cursor-pointer rounded-xl border border-[#2D4435] bg-white/5 px-3 py-2 text-xs font-semibold text-[#DCE7DE] transition-colors hover:bg-white/10"
              >
                Только нужные
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
