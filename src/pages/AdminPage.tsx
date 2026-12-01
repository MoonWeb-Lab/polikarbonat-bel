import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  LayoutTemplate,
  Lock,
  Package,
  Phone,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import type { CatalogData } from '../types/catalog';
import { verifyAdminPin } from '../utils/adminAuth';
import { uploadAdminImage } from '../utils/adminImageUpload';
import { AdminBlocksTab } from '../components/admin/AdminBlocksTab';
import { AdminCatalogTab } from '../components/admin/AdminCatalogTab';
import { AdminContactsTab } from '../components/admin/AdminContactsTab';
import { AdminSeoTab } from '../components/admin/AdminSeoTab';
import { SeoHead } from '../components/SeoHead';

type MainAdminTab = 'catalog' | 'blocks' | 'contacts' | 'seo';

const MAIN_TABS: { id: MainAdminTab; label: string; icon: typeof Package }[] = [
  { id: 'catalog', label: 'Каталог и товары', icon: Package },
  { id: 'blocks', label: 'Блоки и тексты', icon: LayoutTemplate },
  { id: 'contacts', label: 'Контакты и заявки', icon: Phone },
  { id: 'seo', label: 'Настройки SEO', icon: Globe },
];

export function AdminPage() {
  const { catalog, saveCatalog, resetLocalCatalog } = useCatalog();
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [checkingPin, setCheckingPin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [draft, setDraft] = useState<CatalogData | null>(null);
  const [activeMainTab, setActiveMainTab] = useState<MainAdminTab>('catalog');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (catalog) {
      setDraft(structuredClone(catalog));
    }
  }, [catalog]);

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    setAuthError('');
    try {
      const ok = await verifyAdminPin(pin);
      if (ok) {
        setUnlocked(true);
      } else {
        setAuthError('Неверный пароль администратора.');
      }
    } finally {
      setCheckingPin(false);
    }
  };

  const handleSaveAll = async () => {
    if (!draft) return;
    setSaving(true);
    setStatusMessage('');
    const result = await saveCatalog(draft, pin.trim());
    setSaving(false);
    if (result.ok) {
      setStatusMessage(
        result.localOnly
          ? 'Сохранено в текущем браузере. Для глобального применения без PHP скачайте JSON.'
          : 'Изменения сохранены на сервере (config.php) и видны всем покупателям.'
      );
    } else {
      setStatusMessage(result.error || 'Не удалось сохранить изменения.');
    }
  };

  const handleDownloadJson = () => {
    if (!draft) return;
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <>
        <SeoHead
          title="Панель управления — поликарбонат.бел"
          description="Закрытый раздел управления сайтом."
          canonicalPath="/admin"
        />
        <section className="py-10 sm:py-16">
          <div className="mx-auto max-w-md px-4">
            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5E1] text-[#1F6E3D]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display mt-4 text-2xl font-extrabold text-[#111813]">
                Панель управления сайтом
              </h1>
              <p className="mt-1.5 text-sm text-[#435247]">
                Введите пароль владельца для редактирования товаров, текстов, контактов и SEO.
              </p>
              <form onSubmit={(e) => void handleUnlock(e)} className="mt-5 space-y-3">
                <div>
                  <label htmlFor="admin-pin" className="mb-1 block text-xs font-semibold text-[#435247]">
                    Пароль доступа
                  </label>
                  <input
                    id="admin-pin"
                    type="password"
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Введите пароль"
                    className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-base focus:border-[#1F6E3D] sm:text-sm"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  disabled={checkingPin}
                  className="w-full cursor-pointer rounded-xl bg-[#1F6E3D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#16532D] disabled:opacity-60"
                >
                  {checkingPin ? 'Проверка...' : 'Войти'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead
        title="Управление сайтом — поликарбонат.бел"
        description="Редактор каталога, блоков главной, контактов и SEO."
        canonicalPath="/admin"
      />
      <section className="py-5 pb-24 sm:py-10 md:pb-12">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-3.5 shadow-sm sm:p-4 lg:sticky lg:top-[98px] lg:z-30">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h1 className="font-display text-lg font-extrabold text-[#111813] sm:text-xl">
                  Управление каталогом и сайтом
                </h1>
                <p className="mt-0.5 text-xs text-[#6C7B70]">
                  Данные сохраняются в единый JSON через `config.php` без MySQL.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-xs font-semibold text-[#111813] hover:bg-[#F3F6EF]"
                >
                  <Download className="h-4 w-4" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => void resetLocalCatalog()}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-xs font-semibold text-[#435247] hover:bg-[#F3F6EF]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Сброс</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={saving}
                  className="hidden min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#1F6E3D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16532D] disabled:opacity-60 md:inline-flex"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Сохранение...' : 'Сохранить все'}</span>
                </button>
              </div>
            </div>

            <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-[#EEF2EA] pt-2.5">
              {MAIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeMainTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveMainTab(tab.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#1F6E3D] text-white'
                        : 'bg-[#F3F6EF] text-[#435247] hover:bg-[#E5ECE0] hover:text-[#111813]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {statusMessage && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#B8D8B0] bg-[#EAF5E1] px-4 py-3 text-xs font-medium text-[#1F6E3D] sm:mt-4 sm:text-sm">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {draft && (
            <div className="mt-4">
              {activeMainTab === 'catalog' && (
                <AdminCatalogTab
                  draft={draft}
                  setDraft={setDraft}
                  setStatus={setStatusMessage}
                  onUploadImage={(file) => uploadAdminImage(file, pin.trim())}
                />
              )}
              {activeMainTab === 'blocks' && (
                <AdminBlocksTab
                  draft={draft}
                  setDraft={setDraft}
                  setStatus={setStatusMessage}
                  onUploadImage={(file) => uploadAdminImage(file, pin.trim())}
                />
              )}
              {activeMainTab === 'contacts' && (
                <AdminContactsTab draft={draft} setDraft={setDraft} />
              )}
              {activeMainTab === 'seo' && (
                <AdminSeoTab
                  draft={draft}
                  setDraft={setDraft}
                  setStatus={setStatusMessage}
                  onUploadImage={(file) => uploadAdminImage(file, pin.trim())}
                />
              )}
            </div>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[#DCE4D5] bg-white px-3.5 py-2.5 shadow-lg md:hidden">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-3 py-2 text-xs font-bold text-[#111813]"
          >
            <Download className="h-4 w-4" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex min-h-11 flex-[2] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Сохраняем...' : 'Сохранить все'}</span>
          </button>
        </div>
      </section>
    </>
  );
}
