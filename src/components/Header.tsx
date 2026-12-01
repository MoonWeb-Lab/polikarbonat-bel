import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { SPRING_SNAPPY } from '../lib/motion';

const NAV_LINKS = [
  { to: '/teplicy', label: 'Теплицы' },
  { to: '/karkasy', label: 'Каркасы и дуги' },
  { to: '/polikarbonat', label: 'Сотовый поликарбонат' },
  { to: '/monolit', label: 'Монолитный' },
  { to: '/besedki', label: 'Беседки' },
  { to: '/komplektuyushchie', label: 'Комплектующие' },
  { to: '/rassrochka', label: 'Рассрочка 0%' },
];

export function Header() {
  const { catalog, openOrderModal } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const primaryPhone = catalog?.company.phones[0] ?? '+375 (29) 846-65-65';
  const primaryTel = 'tel:' + primaryPhone.replace(/[^+\d]/g, '');

  const handleOpenCall = () => {
    setMobileOpen(false);
    openOrderModal({
      productTitle: 'Консультация и подбор',
      variantLabel: 'Обратный звонок',
      price: null,
      isInstallment: false,
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E8DE] bg-white/95 backdrop-blur-md">
      <div className="border-b border-[#EEF2EA] bg-[#F3F6EF] text-xs text-[#435247]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1F6E3D]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Бесплатная доставка по Беларуси
            </span>
            <span className="hidden sm:inline text-[#6C7B70]">
              Могилев, ул. Островского, 64 · с 9:00 до 21:00 ежедневно
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={primaryTel}
              className="font-semibold text-[#111813] transition-colors hover:text-[#1F6E3D]"
            >
              {primaryPhone}
            </a>
            <Link
              to="/admin"
              className="hidden md:inline text-[#6C7B70] transition-colors hover:text-[#1F6E3D]"
            >
              Редактор цен
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-[#111813] transition-opacity hover:opacity-85"
          aria-label="На главную поликарбонат.бел"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F6E3D] text-white shadow-sm">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M5 24V15C5 8.92487 9.92487 4 16 4C22.0751 4 27 8.92487 27 15V24"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M10 24V16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16V24"
                stroke="#A7E07B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path d="M3 24H29" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            поликарбонат<span className="text-[#1F6E3D]">.бел</span>
          </span>
        </Link>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#EAF5E1] text-[#1F6E3D] font-semibold'
                    : 'text-[#435247] hover:bg-[#F3F6EF] hover:text-[#111813]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={primaryTel}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#D8E0D1] bg-white px-3 py-2 text-sm font-semibold text-[#111813] transition-colors hover:border-[#1F6E3D] hover:text-[#1F6E3D] xl:hidden"
          >
            <Phone className="h-4 w-4 text-[#1F6E3D]" aria-hidden="true" />
            <span>Позвонить</span>
          </a>

          <button
            type="button"
            onClick={handleOpenCall}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D95B16] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#B9480C] active:scale-[0.98]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Заказать звонок</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#D8E0D1] bg-white text-[#111813] transition-colors hover:bg-[#F3F6EF] xl:hidden"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={SPRING_SNAPPY}
            className="overflow-hidden border-t border-[#E3E8DE] bg-white xl:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6" aria-label="Мобильное меню">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EAF5E1] text-[#1F6E3D] font-semibold'
                        : 'text-[#111813] hover:bg-[#F3F6EF]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#6C7B70] hover:bg-[#F3F6EF]"
              >
                Редактор цен (для владельца)
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
