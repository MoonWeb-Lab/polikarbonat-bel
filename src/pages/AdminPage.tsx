import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ImageOff,
  ImagePlus,
  Lock,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import type { AccessoryItem, CatalogData, CategoryId, ProductItem } from '../types/catalog';
import { verifyAdminPin } from '../utils/adminAuth';
import { assetUrl } from '../utils/assetUrl';
import { SeoHead } from '../components/SeoHead';

const CATEGORY_LABELS: Record<CategoryId, string> = {
  greenhouses: 'Теплицы',
  frames: 'Каркасы и дуги',
  polycarbonate: 'Сотовый поликарбонат',
  monolit: 'Монолитный поликарбонат',
  besedki: 'Беседки',
};

type AdminTab = 'all' | CategoryId | 'accessories';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'greenhouses', label: 'Теплицы' },
  { id: 'frames', label: 'Каркасы' },
  { id: 'polycarbonate', label: 'Сотовый' },
  { id: 'monolit', label: 'Монолитный' },
  { id: 'besedki', label: 'Беседки' },
  { id: 'accessories', label: 'Комплектующие' },
];

async function compressImageFile(file: File): Promise<{ dataUrl: string; blob: Blob }> {
  const bitmap = await createImageBitmap(file);
  const maxW = 900;
  const scale = bitmap.width > maxW ? maxW / bitmap.width : 1;
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);

  const mime = 'image/webp';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image compression failed'))),
      mime,
      0.82
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(blob);
  });

  return { dataUrl, blob };
}

async function uploadOrInlineImage(file: File, pin: string): Promise<string> {
  const { dataUrl, blob } = await compressImageFile(file);

  const isStaticHost = window.location.hostname.endsWith('github.io');
  if (!isStaticHost) {
    try {
      const form = new FormData();
      form.append('pin', pin);
      form.append('image', blob, 'upload.webp');
      const res = await fetch(assetUrl('/api/upload-image.php'), {
        method: 'POST',
        body: form,
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const json = (await res.json()) as { ok?: boolean; url?: string };
        if (json.ok && json.url) return json.url;
      }
    } catch {
      // fallback to embedded compressed dataUrl
    }
  }

  return dataUrl;
}

export function AdminPage() {
  const { catalog, saveCatalog, resetLocalCatalog } = useCatalog();
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [checkingPin, setCheckingPin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [draft, setDraft] = useState<CatalogData | null>(null);
  const [filter, setFilter] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (catalog) {
      setDraft(structuredClone(catalog));
      const defaultDesktopExpand = window.innerWidth >= 768;
      const initialExpanded: Record<string, boolean> = {};
      for (const p of catalog.products) {
        initialExpanded[p.id] = defaultDesktopExpand;
      }
      setExpandedIds(initialExpanded);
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
          ? 'Сохранено в текущем браузере. Для обновления каталога для всех на GitHub Pages скачайте JSON.'
          : 'Изменения сохранены на сервере и сразу видны всем покупателям.'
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

  const handleAddProduct = () => {
    if (!draft) return;
    const defaultCat: CategoryId =
      activeTab !== 'all' && activeTab !== 'accessories' ? activeTab : 'greenhouses';
    const newItem: ProductItem = {
      id: `custom-${Date.now()}`,
      category: defaultCat,
      title: 'Новая теплица или товар',
      badge: 'Новинка',
      image: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
      description: 'Краткое описание нового товара.',
      fullDescription: 'Подробное описание характеристик и комплектации нового товара.',
      specs: [
        { label: 'Материал', value: 'Оцинкованная сталь + поликарбонат' },
        { label: 'Производство', value: 'Республика Беларусь' },
      ],
      optionLabel: 'Размер',
      installmentAvailable: true,
      variants: [{ id: 'v1', label: 'Стандарт', price: 500 }],
    };
    const next = structuredClone(draft);
    next.products.unshift(newItem);
    setDraft(next);
    setFilter('');
    if (activeTab === 'accessories') setActiveTab('all');
    setExpandedIds((prev) => ({ ...prev, [newItem.id]: true }));
    setStatusMessage('Добавлена новая карточка сверху. Заполните данные и нажмите «Сохранить все».');
  };

  const handleDeleteProduct = (id: string) => {
    if (!draft) return;
    const next = structuredClone(draft);
    next.products = next.products.filter((p) => p.id !== id);
    setDraft(next);
    setStatusMessage('Товар удален из черновика. Нажмите «Сохранить все», чтобы применить.');
  };

  const handleAddVariant = (pIndex: number) => {
    if (!draft) return;
    const next = structuredClone(draft);
    next.products[pIndex].variants.push({
      id: `v-${Date.now()}`,
      label: 'Новый вариант',
      price: 100,
    });
    setDraft(next);
  };

  const handleDeleteVariant = (pIndex: number, vIndex: number) => {
    if (!draft) return;
    const next = structuredClone(draft);
    if (next.products[pIndex].variants.length <= 1) return;
    next.products[pIndex].variants.splice(vIndex, 1);
    setDraft(next);
  };

  const handleProductImageUpload = async (
    pIndex: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    try {
      const url = await uploadOrInlineImage(file, pin.trim());
      const next = structuredClone(draft);
      next.products[pIndex].image = url;
      setDraft(next);
      setStatusMessage('Картинка обновлена. Не забудьте нажать «Сохранить все».');
    } catch {
      setStatusMessage('Не удалось обработать изображение.');
    }
  };

  const handleAddAccessory = () => {
    if (!draft) return;
    const newAcc: AccessoryItem = {
      id: `acc-${Date.now()}`,
      title: 'Новое комплектующее',
      image: '/images/accessories/acc-1.jpg',
      price: null,
      note: 'Описание назначения комплектующего',
    };
    const next = structuredClone(draft);
    next.accessories.unshift(newAcc);
    setDraft(next);
    setActiveTab('accessories');
    setStatusMessage('Новое комплектующее добавлено. Заполните поля и нажмите «Сохранить все».');
  };

  const handleDeleteAccessory = (id: string) => {
    if (!draft) return;
    const next = structuredClone(draft);
    next.accessories = next.accessories.filter((a) => a.id !== id);
    setDraft(next);
    setStatusMessage('Комплектующее удалено. Нажмите «Сохранить все», чтобы применить.');
  };

  const handleAccessoryImageUpload = async (
    aIndex: number,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !draft) return;
    try {
      const url = await uploadOrInlineImage(file, pin.trim());
      const next = structuredClone(draft);
      next.accessories[aIndex].image = url;
      setDraft(next);
      setStatusMessage('Картинка комплектующего обновлена.');
    } catch {
      setStatusMessage('Не удалось обработать изображение.');
    }
  };

  if (!unlocked) {
    return (
      <>
        <SeoHead
          title="Панель управления каталогом — поликарбонат.бел"
          description="Закрытый раздел управления товарами, ценами, описаниями и картинками."
          canonicalPath="/admin"
        />
        <section className="py-10 sm:py-16">
          <div className="mx-auto max-w-md px-4">
            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5E1] text-[#1F6E3D]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display mt-4 text-2xl font-extrabold text-[#111813]">
                Редактор товаров и цен
              </h1>
              <p className="mt-1.5 text-sm text-[#435247]">
                Введите пароль владельца для управления товарами, фотографиями и ценами каталога.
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

  const query = filter.trim().toLowerCase();
  const showProducts = activeTab !== 'accessories';
  const showAccessories = activeTab === 'all' || activeTab === 'accessories';

  const filteredProducts =
    draft?.products.filter((p) => {
      if (activeTab !== 'all' && activeTab !== 'accessories' && p.category !== activeTab) {
        return false;
      }
      return query ? p.title.toLowerCase().includes(query) : true;
    }) ?? [];

  const filteredAccessories =
    draft?.accessories.filter((a) => (query ? a.title.toLowerCase().includes(query) : true)) ?? [];

  return (
    <>
      <SeoHead
        title="Управление каталогом — поликарбонат.бел"
        description="Управление каталогом товаров, ценами, описаниями и фотографиями."
        canonicalPath="/admin"
      />
      <section className="py-5 pb-24 sm:py-10 md:pb-12">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
          <div className="rounded-2xl border border-[#DCE4D5] bg-white p-3.5 shadow-sm sm:p-4 lg:sticky lg:top-[98px] lg:z-30">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h1 className="font-display text-lg font-extrabold text-[#111813] sm:text-xl">
                  Управление каталогом и ценами
                </h1>
                <p className="mt-0.5 text-xs text-[#6C7B70]">
                  На телефоне нажмите на карточку товара, чтобы раскрыть поля, затем сохраните изменения.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                <div className="relative col-span-2 sm:w-56">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6C7B70] sm:top-2.5" />
                  <input
                    type="search"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    placeholder="Найти товар..."
                    className="w-full rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] py-2.5 pl-9 pr-3 text-base focus:border-[#1F6E3D] focus:bg-white sm:py-2 sm:text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddProduct}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#D95B16] px-3 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить товар</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={saving}
                  className="hidden min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#16532D] disabled:opacity-60 md:inline-flex"
                >
                  <Save className="h-4 w-4" />
                  <span>{saving ? 'Сохранение...' : 'Сохранить все'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSettings((prev) => !prev)}
                  className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    showSettings
                      ? 'border-[#1F6E3D] bg-[#EAF5E1] text-[#1F6E3D]'
                      : 'border-[#D4DDD0] bg-white text-[#111813] hover:bg-[#F3F6EF]'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                  <span>Почта и хостинг</span>
                </button>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D4DDD0] bg-white px-2.5 py-2 text-xs font-semibold text-[#111813] hover:bg-[#F3F6EF]"
                  >
                    <Download className="h-4 w-4" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void resetLocalCatalog()}
                    className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#D4DDD0] bg-white px-2.5 py-2 text-xs font-semibold text-[#435247] hover:bg-[#F3F6EF]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Сброс</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-[#EEF2EA] pt-2.5">
              {ADMIN_TABS.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#1F6E3D] text-white'
                        : 'bg-[#F3F6EF] text-[#435247] hover:bg-[#E5ECE0] hover:text-[#111813]'
                    }`}
                  >
                    {tab.label}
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

          {showSettings && draft && (
            <div className="mt-4 rounded-2xl border border-[#DCE4D5] bg-white p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#1F6E3D]" />
                <h2 className="font-display text-sm font-bold text-[#111813] sm:text-base">
                  Настройка приема заявок и сохранения каталога
                </h2>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#435247]">
                На обычном PHP-хостинге (.бел) заявки и изменения из админки сохраняются прямо на сервере (`api/send-lead.php`, `api/catalog.php`, `api/config.php`). На GitHub Pages письма идут через FormSubmit (после однократного подтверждения ссылки в Gmail) или Web3Forms Key, а для переноса правки каталога для всех пользователей скачайте `catalog.json`.
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                    Email для заявок
                  </label>
                  <input
                    type="email"
                    value={draft.leadSettings?.email ?? 'vladgaluhin260@gmail.com'}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next.leadSettings = {
                        email: e.target.value,
                        web3formsKey: next.leadSettings?.web3formsKey ?? '',
                      };
                      setDraft(next);
                    }}
                    className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                    Web3Forms Access Key (необязательно — для автоотправки с github.io)
                  </label>
                  <input
                    type="text"
                    value={draft.leadSettings?.web3formsKey ?? ''}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next.leadSettings = {
                        email: next.leadSettings?.email ?? 'vladgaluhin260@gmail.com',
                        web3formsKey: e.target.value,
                      };
                      setDraft(next);
                    }}
                    placeholder="Ключ с web3forms.com (на PHP-хостинге не нужен)"
                    className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {showProducts && (
            <div className="mt-4 space-y-3 sm:mt-6 sm:space-y-5">
              {filteredProducts.map((product) => {
                const pIndex = draft?.products.findIndex((x) => x.id === product.id) ?? -1;
                if (pIndex < 0 || !draft) return null;
                const isExpanded = Boolean(expandedIds[product.id]);
                const basePrice = product.variants[0]?.price;

                return (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-[#DCE4D5] bg-white p-3.5 shadow-2xs sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2.5 md:hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedIds((prev) => ({
                            ...prev,
                            [product.id]: !isExpanded,
                          }))
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                      >
                        {product.image ? (
                          <img
                            src={assetUrl(product.image)}
                            alt=""
                            className="h-12 w-14 shrink-0 rounded-lg border border-[#E3E8DE] bg-[#F3F6EF] object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E3E8DE] bg-[#F3F6EF] text-[#92A395]">
                            <ImageOff className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-bold text-[#111813]">
                            {product.title}
                          </p>
                          <p className="text-xs text-[#1F6E3D] font-semibold tabular-nums">
                            {CATEGORY_LABELS[product.category]} · {basePrice ? `от ${basePrice} р.` : 'без цены'}
                          </p>
                        </div>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3F6EF] text-[#435247]">
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        aria-label={`Удалить ${product.title}`}
                        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className={isExpanded ? 'mt-3 border-t border-[#EEF2EA] pt-3 md:mt-0 md:border-t-0 md:pt-0' : 'hidden md:block'}>
                      <div className="flex flex-col gap-4 md:flex-row">
                        <div className="w-full shrink-0 md:w-48">
                          {product.image ? (
                            <img
                              src={assetUrl(product.image)}
                              alt={product.title}
                              className="aspect-[4/3] w-full rounded-xl border border-[#E3E8DE] bg-[#F3F6EF] object-cover"
                            />
                          ) : (
                            <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-xl border border-[#E3E8DE] bg-[#F3F6EF] text-xs text-[#6C7B70]">
                              <ImageOff className="h-6 w-6 text-[#92A395]" />
                              <span>Без фото</span>
                            </div>
                          )}
                          <div className="mt-2 flex gap-1.5">
                            <label className="flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-2.5 py-2 text-xs font-semibold text-[#111813] hover:bg-[#EAF5E1] sm:min-h-0 sm:py-1.5">
                              <ImagePlus className="h-4 w-4 text-[#1F6E3D]" />
                              <span>Загрузить фото</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handleProductImageUpload(pIndex, e)}
                                className="hidden"
                              />
                            </label>
                            {product.image && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].image = '';
                                  setDraft(next);
                                }}
                                title="Убрать фото"
                                className="min-h-10 cursor-pointer rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-xs font-semibold text-[#6C7B70] hover:bg-red-50 hover:text-red-700 sm:min-h-0 sm:py-1.5"
                              >
                                Убрать
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex-1 space-y-3">
                          <div className="grid gap-3 md:grid-cols-3">
                            <div className="md:col-span-2">
                              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                                Название позиции
                              </label>
                              <input
                                type="text"
                                value={product.title}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].title = e.target.value;
                                  setDraft(next);
                                }}
                                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base font-semibold text-[#111813] sm:text-sm"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                                Раздел каталога
                              </label>
                              <select
                                value={product.category}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].category = e.target.value as CategoryId;
                                  setDraft(next);
                                }}
                                className="w-full rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-base sm:text-sm"
                              >
                                {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => (
                                  <option key={cat} value={cat}>
                                    {CATEGORY_LABELS[cat]}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="grid gap-3 md:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                                Краткое описание на карточке
                              </label>
                              <input
                                type="text"
                                value={product.description}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].description = e.target.value;
                                  setDraft(next);
                                }}
                                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base text-[#435247] sm:text-sm"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                                Путь или ссылка на фото
                              </label>
                              <input
                                type="text"
                                value={product.image}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].image = e.target.value;
                                  setDraft(next);
                                }}
                                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base text-[#435247] sm:text-xs"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                              Полное описание (в окне «Полное описание и характеристики»)
                            </label>
                            <textarea
                              rows={2}
                              value={product.fullDescription ?? ''}
                              onChange={(e) => {
                                const next = structuredClone(draft);
                                next.products[pIndex].fullDescription = e.target.value;
                                setDraft(next);
                              }}
                              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base text-[#435247] sm:text-sm"
                            />
                          </div>
                        </div>

                        <div className="hidden shrink-0 items-start justify-end md:flex">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id)}
                            title="Удалить товар"
                            aria-label={`Удалить ${product.title}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Удалить</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-[#6C7B70]">
                          Варианты и цены ({product.optionLabel})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAddVariant(pIndex)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EAF5E1] px-2.5 py-1.5 text-xs font-semibold text-[#1F6E3D] hover:bg-[#1F6E3D] hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Добавить вариант</span>
                        </button>
                      </div>

                      <div className="mt-2 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                        {product.variants.map((variant, vIndex) => (
                          <div
                            key={variant.id}
                            className="rounded-xl border border-[#E3E8DE] bg-[#F7F8F5] p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <input
                                type="text"
                                value={variant.label}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].variants[vIndex].label = e.target.value;
                                  setDraft(next);
                                }}
                                aria-label="Название варианта"
                                className="w-full rounded-md border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-bold text-[#111813] sm:text-xs"
                              />
                              {product.variants.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteVariant(pIndex, vIndex)}
                                  aria-label="Удалить вариант"
                                  className="cursor-pointer rounded p-1.5 text-[#8E9B92] hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                                </button>
                              )}
                            </div>
                            <div className="mt-2 grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[11px] text-[#6C7B70]">Цена (руб.)</label>
                                <input
                                  type="number"
                                  min={0}
                                  value={variant.price}
                                  onChange={(e) => {
                                    const next = structuredClone(draft);
                                    next.products[pIndex].variants[vIndex].price = Number(e.target.value) || 0;
                                    setDraft(next);
                                  }}
                                  className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-2 text-base font-bold text-[#1F6E3D] tabular-nums sm:py-1.5 sm:text-sm"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] text-[#6C7B70]">Старая цена</label>
                                <input
                                  type="number"
                                  min={0}
                                  value={variant.oldPrice ?? ''}
                                  placeholder="—"
                                  onChange={(e) => {
                                    const next = structuredClone(draft);
                                    const val = e.target.value.trim();
                                    next.products[pIndex].variants[vIndex].oldPrice = val
                                      ? Number(val)
                                      : undefined;
                                    setDraft(next);
                                  }}
                                  className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-2 text-base text-[#6C7B70] tabular-nums sm:py-1.5 sm:text-sm"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {showAccessories && (
            <>
              <div className="mt-8 flex items-center justify-between gap-3 sm:mt-10">
                <h2 className="font-display text-lg font-extrabold text-[#111813] sm:text-xl">
                  Комплектующие ({filteredAccessories.length})
                </h2>
                <button
                  type="button"
                  onClick={handleAddAccessory}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16532D]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Добавить комплектующее</span>
                </button>
              </div>

              <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAccessories.map((acc) => {
                  const aIndex = draft?.accessories.findIndex((x) => x.id === acc.id) ?? -1;
                  if (aIndex < 0 || !draft) return null;
                  return (
                    <div
                      key={acc.id}
                      className="space-y-2.5 rounded-xl border border-[#DCE4D5] bg-white p-3.5 sm:p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <img
                          src={assetUrl(acc.image)}
                          alt={acc.title}
                          className="h-14 w-20 shrink-0 rounded-lg border border-[#E3E8DE] bg-[#F3F6EF] object-cover"
                        />
                        <div className="flex gap-1.5">
                          <label className="flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#D4DDD0] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#111813] hover:bg-[#EAF5E1]">
                            <ImagePlus className="h-3.5 w-3.5 text-[#1F6E3D]" />
                            <span>Фото</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => void handleAccessoryImageUpload(aIndex, e)}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteAccessory(acc.id)}
                            aria-label={`Удалить ${acc.title}`}
                            className="flex min-h-9 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-50 px-2.5 text-red-700 hover:bg-red-100"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={acc.title}
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.accessories[aIndex].title = e.target.value;
                          setDraft(next);
                        }}
                        className="w-full rounded-lg border border-[#D4DDD0] px-2.5 py-2 text-base font-bold text-[#111813] sm:py-1.5 sm:text-sm"
                      />

                      <input
                        type="text"
                        value={acc.note}
                        onChange={(e) => {
                          const next = structuredClone(draft);
                          next.accessories[aIndex].note = e.target.value;
                          setDraft(next);
                        }}
                        className="w-full rounded-lg border border-[#D4DDD0] px-2.5 py-2 text-base text-[#435247] sm:py-1.5 sm:text-xs"
                      />

                      <div>
                        <label className="block text-[11px] text-[#6C7B70]">
                          Цена в руб. (пусто = по запросу)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={acc.price ?? ''}
                          placeholder="По запросу"
                          onChange={(e) => {
                            const next = structuredClone(draft);
                            const val = e.target.value.trim();
                            next.accessories[aIndex].price = val ? Number(val) : null;
                            setDraft(next);
                          }}
                          className="mt-1 w-full rounded-lg border border-[#D4DDD0] px-3 py-2 text-base font-semibold tabular-nums sm:py-1.5 sm:text-sm"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[#DCE4D5] bg-white px-3.5 py-2.5 shadow-lg md:hidden">
          <button
            type="button"
            onClick={handleAddProduct}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D95B16] bg-[#FFF6F0] px-3 py-2 text-xs font-bold text-[#D95B16]"
          >
            <Plus className="h-4 w-4" />
            <span>Товар</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex min-h-11 flex-[1.6] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1F6E3D] px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Сохраняем...' : 'Сохранить все'}</span>
          </button>
        </div>
      </section>
    </>
  );
}
