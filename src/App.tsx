import { Suspense, lazy } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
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
import { ScrollProgress } from './components/ScrollProgress';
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
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/teplicy" element={<CategoryPage category="greenhouses" />} />
          <Route path="/karkasy" element={<CategoryPage category="frames" />} />
          <Route path="/polikarbonat" element={<CategoryPage category="polycarbonate" />} />
          <Route path="/monolit" element={<CategoryPage category="monolit" />} />
          <Route path="/besedki" element={<CategoryPage category="besedki" />} />
          <Route path="/komplektuyushchie" element={<AccessoriesPage />} />
          <Route path="/rassrochka" element={<InstallmentPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CatalogProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <ScrollProgress />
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
