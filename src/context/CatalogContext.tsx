import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CatalogData, OrderDraft } from '../types/catalog';
import { assetUrl } from '../utils/assetUrl';

const STORAGE_KEY = 'polikarbonat_bel_catalog_v1';

interface CatalogContextValue {
  catalog: CatalogData | null;
  loading: boolean;
  error: string | null;
  selectedInstallment: OrderDraft | null;
  setSelectedInstallment: (draft: OrderDraft | null) => void;
  orderModalDraft: OrderDraft | null;
  openOrderModal: (draft: OrderDraft) => void;
  closeOrderModal: () => void;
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

  const loadInitialCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const localDraft = localStorage.getItem(STORAGE_KEY);
      if (localDraft) {
        const parsed = JSON.parse(localDraft) as CatalogData;
        if (parsed?.products?.length) {
          setCatalog(parsed);
          setLoading(false);
          return;
        }
      }
      const res = await fetch(assetUrl('/data/catalog.json'), { cache: 'no-store' });
      if (!res.ok) throw new Error('Не удалось загрузить каталог');
      const data = (await res.json()) as CatalogData;
      setCatalog(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialCatalog();
  }, [loadInitialCatalog]);

  const openOrderModal = useCallback((draft: OrderDraft) => {
    setOrderModalDraft(draft);
  }, []);

  const closeOrderModal = useCallback(() => {
    setOrderModalDraft(null);
  }, []);

  const saveCatalog = useCallback(async (nextCatalog: CatalogData, pin: string) => {
    const stamped: CatalogData = {
      ...nextCatalog,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    try {
      const res = await fetch(assetUrl('/api/catalog.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, catalog: stamped }),
      });

      if (res.status === 401) {
        return { ok: false, error: 'Неверный пароль администратора' };
      }

      if (res.ok) {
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

    if (pin !== '2026') {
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
