import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { CatalogProvider } from './context/CatalogContext';
import { CookieBanner } from './components/CookieBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LeadModal } from './components/LeadModal';
import { OrderDrawer } from './components/OrderDrawer';
import { OrderToast } from './components/OrderToast';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { HomePage } from './pages/HomePage';

const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const AccessoriesPage = lazy(() =>
  import('./pages/AccessoriesPage').then((m) => ({ default: m.AccessoriesPage }))
);
const InstallmentPage = lazy(() =>
  import('./pages/InstallmentPage').then((m) => ({ default: m.InstallmentPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function NotFoundPage() {
  return (
    <section className="py-20 text-center">
      <div className="mx-auto max-w-lg px-4">
        <p className="font-display text-6xl font-extrabold text-[#1F6E3D]">404</p>
        <h1 className="font-display mt-3 text-2xl font-bold text-[#111813]">
          Страница не найдена
        </h1>
        <p className="mt-2 text-sm text-[#435247]">
          Проверьте адрес или перейдите в каталог теплиц и поликарбоната.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-[#1F6E3D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#16532D]"
        >
          На главную
        </Link>
      </div>
    </section>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={location.pathname}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
    >
      <Routes location={location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/teplicy" element={<CategoryPage category="greenhouses" />} />
        <Route path="/karkasy" element={<CategoryPage category="frames" />} />
        <Route path="/polikarbonat" element={<CategoryPage category="polycarbonate" />} />
        <Route path="/monolit" element={<CategoryPage category="monolit" />} />
        <Route path="/besedki" element={<CategoryPage category="besedki" />} />
        <Route path="/katalog/:slug" element={<CategoryPage />} />
        <Route path="/komplektuyushchie" element={<AccessoriesPage />} />
        <Route path="/rassrochka" element={<InstallmentPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </motion.div>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0 });
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CatalogProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <ScrollManager />
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">
                <Suspense
                  fallback={
                    <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#6C7B70]">
                      Загрузка раздела...
                    </div>
                  }
                >
                  <AnimatedRoutes />
                </Suspense>
              </main>
              <Footer />
              <LeadModal />
              <OrderDrawer />
              <ProductDetailsModal />
              <PrivacyPolicyModal />
              <OrderToast />
              <CookieBanner />
            </div>
          </BrowserRouter>
        </CatalogProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
