import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LayoutGrid, Menu, Phone, ShieldCheck, ShoppingCart, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { DEFAULT_HEADER } from '../data/defaultSiteConfig';
import { SPRING_SNAPPY } from '../lib/motion';

export function Header() {
  const { catalog, openOrderModal, cartCount, openCartDrawer } = useCatalog();
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  const headerCfg = catalog?.header ?? DEFAULT_HEADER;
  const hiddenCategoryPaths = new Set(
    (catalog?.categories ?? []).filter((c) => c.visible === false).map((c) => c.path)
  );
  const navLinks = headerCfg.navLinks.filter(
    (item) => item.visible !== false && !hiddenCategoryPaths.has(item.to)
  );

  const handleOpenCall = () => {
    setMobileOpen(false);
    openOrderModal({
      productTitle: 'Консультация и подбор',
      variantLabel: 'Обратный звонок',
      price: null,
      isInstallment: false,
    });
  };

  const scrollToSection = (sectionId: 'catalog' | 'contacts') => {
    setMobileOpen(false);
    const el = document.getElementById(sectionId);
    if (el && (sectionId === 'contacts' || location.pathname === '/')) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E8DE] bg-white">
      <div className="border-b border-[#EEF2EA] bg-[#F3F6EF] text-[11px] text-[#435247] sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-3 py-1.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-1.5">
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start sm:gap-4">
            <span className="inline-flex items-center gap-1 font-medium text-[#1F6E3D]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{headerCfg.topBadgeText}</span>
            </span>
            <span className="hidden text-[#6C7B70] md:inline">
              {headerCfg.topScheduleText}
            </span>
            <a
              href="tel:+375298466565"
              className="font-bold text-[#111813] tabular-nums transition-colors hover:text-[#1F6E3D] sm:hidden"
            >
              +375 29 846 65 65
            </a>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => scrollToSection('catalog')}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3 py-1.5 text-[13px] font-bold text-white shadow-2xs transition-colors active:scale-[0.98]"
            >
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Каталог</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contacts')}
              className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CFD9C8] bg-white px-3 py-1.5 text-[13px] font-bold text-[#111813] shadow-2xs transition-colors active:scale-[0.98]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#1F6E3D]" aria-hidden="true" />
              <span>Контакты</span>
            </button>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <button
              type="button"
              onClick={() => scrollToSection('contacts')}
              className="cursor-pointer items-center gap-1.5 rounded-lg border border-[#CFD9C8] bg-white px-3 py-1 text-xs font-semibold text-[#111813] transition-colors hover:border-[#1F6E3D] hover:text-[#1F6E3D] sm:inline-flex xl:hidden"
            >
              <Phone className="h-3.5 w-3.5 text-[#1F6E3D]" aria-hidden="true" />
              <span>Контакты</span>
            </button>
            <a
              href="tel:+375298466565"
              className="font-bold text-[#111813] tabular-nums transition-colors hover:text-[#1F6E3D]"
            >
              +375 29 846 65 65
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-1.5 px-3 sm:h-16 sm:gap-2.5 sm:px-6">
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-[#111813] transition-opacity hover:opacity-85 sm:gap-2.5"
            aria-label="На главную поликарбонат.бел"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F6E3D] text-white shadow-xs sm:h-10 sm:w-10 sm:rounded-xl">
              <svg viewBox="0 0 32 32" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" aria-hidden="true">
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
            <span className="font-display whitespace-nowrap text-[17px] font-extrabold tracking-tight sm:text-[22px] lg:text-[23px]">
              поликарбонат<span className="text-[#1F6E3D]">.бел</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => scrollToSection('catalog')}
            className="hidden cursor-pointer items-center gap-1.5 rounded-xl bg-[#EAF5E1] px-3 py-1.5 text-xs font-bold text-[#1F6E3D] transition-colors hover:bg-[#1F6E3D] hover:text-white sm:inline-flex"
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Каталог</span>
          </button>
        </div>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-2 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors 2xl:px-2.5 2xl:text-[13px] ${
                  isActive
                    ? 'bg-[#EAF5E1] font-semibold text-[#1F6E3D]'
                    : 'text-[#435247] hover:bg-[#F3F6EF] hover:text-[#111813]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => scrollToSection('contacts')}
            className="cursor-pointer rounded-lg px-2 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-[#435247] transition-colors hover:bg-[#F3F6EF] hover:text-[#111813] 2xl:px-2.5 2xl:text-[13px]"
          >
            Контакты
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Открыть список заказа (${cartCount})`}
            className="relative inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D8E0D1] bg-white px-2 py-1.5 text-xs font-semibold text-[#111813] transition-colors hover:border-[#1F6E3D] hover:text-[#1F6E3D] sm:gap-1.5 sm:px-3 sm:py-2 sm:text-sm"
          >
            <ShoppingCart className="h-4 w-4 text-[#1F6E3D]" aria-hidden="true" />
            <span className="hidden sm:inline">Заказ</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1F6E3D] px-1.5 text-[11px] font-bold text-white tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenCall}
            aria-label="Заказать звонок"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#D95B16] text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#B9480C] active:scale-[0.98] sm:h-auto sm:w-auto sm:px-3.5 sm:py-2 sm:text-sm"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Заказать звонок</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[#D8E0D1] bg-white text-[#111813] transition-colors hover:bg-[#F3F6EF] sm:h-10 sm:w-10 xl:hidden"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={SPRING_SNAPPY}
            className="border-t border-[#E3E8DE] bg-white xl:hidden"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6" aria-label="Мобильное меню">
              <button
                type="button"
                onClick={() => scrollToSection('catalog')}
                className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#EAF5E1] px-4 py-3 text-left text-[15px] font-bold text-[#1F6E3D]"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Каталог</span>
              </button>
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#EAF5E1] font-semibold text-[#1F6E3D]'
                        : 'text-[#111813] hover:bg-[#F3F6EF]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => scrollToSection('contacts')}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#D4DDD0] bg-[#FAFBF8] px-4 py-3 text-left text-[15px] font-bold text-[#111813] hover:bg-[#F3F6EF]"
              >
                <Phone className="h-4 w-4 text-[#1F6E3D]" aria-hidden="true" />
                <span>Контакты</span>
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
