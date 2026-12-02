import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { mergeCatalogWithDefaults } from '../data/defaultSiteConfig';
import type { CatalogData, OrderCartItem, OrderDraft, ProductItem } from '../types/catalog';
import { verifyAdminPin } from '../utils/adminAuth';
import { assetUrl } from '../utils/assetUrl';

const STORAGE_KEY = 'polikarbonat_bel_catalog_v6';
const CART_KEY = 'polikarbonat_bel_order_cart_v1';

export interface DetailsSelection {
  product: ProductItem;
  variantId?: string;
  color?: string;
}

interface CatalogContextValue {
  catalog: CatalogData | null;
  loading: boolean;
  error: string | null;
  selectedInstallment: OrderDraft | null;
  setSelectedInstallment: (draft: OrderDraft | null) => void;
  orderModalDraft: OrderDraft | null;
  openOrderModal: (draft: OrderDraft) => void;
  closeOrderModal: () => void;
  detailsSelection: DetailsSelection | null;
  openDetailsModal: (product: ProductItem, variantId?: string, color?: string) => void;
  closeDetailsModal: () => void;
  privacyOpen: boolean;
  openPrivacy: () => void;
  closePrivacy: () => void;
  cart: OrderCartItem[];
  cartCount: number;
  cartTotal: number;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (item: Omit<OrderCartItem, 'key' | 'quantity'>) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toastText: string | null;
  dismissToast: () => void;
  saveCatalog: (nextCatalog: CatalogData, pin: string) => Promise<{ ok: boolean; error?: string; localOnly?: boolean }>;
  resetLocalCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedInstallment, setSelectedInstallment] = useState<OrderDraft | null>(null);
  const [orderModalDraft, setOrderModalDraft] = useState<OrderDraft | null>(null);
  const [detailsSelection, setDetailsSelection] = useState<DetailsSelection | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);
  const [cart, setCart] = useState<OrderCartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as OrderCartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toastText) return;
    const timer = window.setTimeout(() => setToastText(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastText]);

  const anyOverlayOpen = Boolean(
    cartDrawerOpen || orderModalDraft || detailsSelection || privacyOpen
  );

  useEffect(() => {
    if (!anyOverlayOpen) return;
    const scrollY = window.scrollY;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;
    const prevBodyPadding = document.body.style.paddingRight;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;
      document.body.style.paddingRight = prevBodyPadding;
      window.scrollTo(0, scrollY);
    };
  }, [anyOverlayOpen]);

  const loadInitialCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const localDraft = localStorage.getItem(STORAGE_KEY);
      if (localDraft) {
        const parsed = JSON.parse(localDraft) as Partial<CatalogData>;
        if (parsed?.products?.length) {
          setCatalog(mergeCatalogWithDefaults(parsed));
          setLoading(false);
          return;
        }
      }

      try {
        const cfgRes = await fetch(assetUrl('/config.php'), { cache: 'no-store' });
        const ct = cfgRes.headers.get('content-type') || '';
        if (cfgRes.ok && ct.includes('application/json')) {
          const cfgData = (await cfgRes.json()) as Partial<CatalogData>;
          if (cfgData?.products?.length) {
            setCatalog(mergeCatalogWithDefaults(cfgData));
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to static catalog.json
      }

      const res = await fetch(assetUrl('/data/catalog.json'), { cache: 'no-store' });
      if (!res.ok) throw new Error('Не удалось загрузить каталог');
      const data = (await res.json()) as Partial<CatalogData>;
      setCatalog(mergeCatalogWithDefaults(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialCatalog();
  }, [loadInitialCatalog]);

  const openOrderModal = useCallback((draft: OrderDraft) => setOrderModalDraft(draft), []);
  const closeOrderModal = useCallback(() => setOrderModalDraft(null), []);
  const openDetailsModal = useCallback(
    (product: ProductItem, variantId?: string, color?: string) =>
      setDetailsSelection({ product, variantId, color }),
    []
  );
  const closeDetailsModal = useCallback(() => setDetailsSelection(null), []);
  const openPrivacy = useCallback(() => setPrivacyOpen(true), []);
  const closePrivacy = useCallback(() => setPrivacyOpen(false), []);
  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);
  const dismissToast = useCallback(() => setToastText(null), []);

  const addToCart = useCallback((item: Omit<OrderCartItem, 'key' | 'quantity'>) => {
    const key = `${item.productId}::${item.variantLabel}::${item.color ?? ''}`;
    setCart((prev) => {
      const existing = prev.find((x) => x.key === key);
      if (existing) {
        return prev.map((x) => (x.key === key ? { ...x, quantity: x.quantity + 1 } : x));
      }
      return [...prev, { ...item, key, quantity: 1 }];
    });
    setToastText(`Добавлено в заказ: ${item.productTitle}`);
  }, []);

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, quantity: x.quantity + delta } : x))
        .filter((x) => x.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((x) => x.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0);

  const saveCatalog = useCallback(async (nextCatalog: CatalogData, pin: string) => {
    const stamped = mergeCatalogWithDefaults({
      ...nextCatalog,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    try {
      const res = await fetch(assetUrl('/config.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, catalog: stamped }),
      });

      if (res.status === 401) {
        return { ok: false, error: 'Неверный пароль администратора' };
      }

      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (json.ok) {
          localStorage.removeItem(STORAGE_KEY);
          setCatalog(stamped);
          return { ok: true };
        }
        return { ok: false, error: json.error || 'Ошибка сервера' };
      }
    } catch {
      // Static preview fallback when PHP/Vite middleware is unavailable
    }

    const isPinValid = await verifyAdminPin(pin);
    if (!isPinValid) {
      return { ok: false, error: 'Неверный пароль администратора' };
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    setCatalog(stamped);
    return { ok: true, localOnly: true };
  }, []);

  const resetLocalCatalog = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    await loadInitialCatalog();
  }, [loadInitialCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        catalog,
        loading,
        error,
        selectedInstallment,
        setSelectedInstallment,
        orderModalDraft,
        openOrderModal,
        closeOrderModal,
        detailsSelection,
        openDetailsModal,
        closeDetailsModal,
        privacyOpen,
        openPrivacy,
        closePrivacy,
        cart,
        cartCount,
        cartTotal,
        cartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toastText,
        dismissToast,
        saveCatalog,
        resetLocalCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
