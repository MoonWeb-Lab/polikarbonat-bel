import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  ImageOff,
  ImagePlus,
  Lock,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import type { AccessoryItem, CatalogData, CategoryId, ProductItem } from '../types/catalog';
import { assetUrl } from '../utils/assetUrl';
import { SeoHead } from '../components/SeoHead';

const DEFAULT_PIN_HINT = '2026';

const CATEGORY_LABELS: Record<CategoryId, string> = {
  greenhouses: 'Теплицы',
  frames: 'Каркасы и дуги',
  polycarbonate: 'Сотовый поликарбонат',
  monolit: 'Монолитный поликарбонат',
  besedki: 'Беседки',
};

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
  const [authError, setAuthError] = useState('');
  const [draft, setDraft] = useState<CatalogData | null>(null);
  const [filter, setFilter] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (catalog) {
      setDraft(structuredClone(catalog));
    }
  }, [catalog]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === DEFAULT_PIN_HINT) {
      setUnlocked(true);
      setAuthError('');
    } else {
      setAuthError('Неверный пароль. По умолчанию для проверки используется 2026.');
    }
  };

  const handleSaveAll = async () => {
    if (!draft) return;
    setSaving(true);
    setStatusMessage('');
    const result = await saveCatalog(draft, pin.trim() || DEFAULT_PIN_HINT);
    setSaving(false);
    if (result.ok) {
      setStatusMessage(
        result.localOnly
          ? 'Изменения сохранены в браузере (для переноса на другой сервер скачайте catalog.json).'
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
    const newItem: ProductItem = {
      id: `custom-${Date.now()}`,
      category: 'greenhouses',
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
      const url = await uploadOrInlineImage(file, pin.trim() || DEFAULT_PIN_HINT);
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
    setStatusMessage('Новое комплектующее добавлено внизу в раздел комплектующих.');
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
      const url = await uploadOrInlineImage(file, pin.trim() || DEFAULT_PIN_HINT);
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
          title="Редактор товаров и цен — поликарбонат.бел"
          description="Панель управления товарами, ценами, описаниями и картинками каталога."
          canonicalPath="/admin"
        />
        <section className="py-16">
          <div className="mx-auto max-w-md px-4">
            <div className="rounded-3xl border border-[#DCE4D5] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5E1] text-[#1F6E3D]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display mt-4 text-2xl font-extrabold text-[#111813]">
                Редактор товаров и цен
              </h1>
              <p className="mt-1.5 text-sm text-[#435247]">
                Введите пароль владельца, чтобы добавлять и удалять товары, менять фото, описания и цены.
              </p>
              <form onSubmit={handleUnlock} className="mt-5 space-y-3">
                <div>
                  <label htmlFor="admin-pin" className="mb-1 block text-xs font-semibold text-[#435247]">
                    Пароль доступа
                  </label>
                  <input
                    id="admin-pin"
                    type="password"
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    placeholder="Введите пароль"
                    className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-sm focus:border-[#1F6E3D]"
                  />
                </div>
                {authError && <p className="text-xs text-red-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-xl bg-[#1F6E3D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#16532D]"
                >
                  Войти
                </button>
                <p className="text-center text-xs text-[#6C7B70]">
                  Пароль по умолчанию: <code className="rounded bg-[#F3F6EF] px-1.5 py-0.5 font-semibold">2026</code> (меняется в <code>api/config.php</code>).
                </p>
              </form>
            </div>
          </div>
        </section>
      </>
    );
  }

  const filteredProducts =
    draft?.products.filter((p) =>
      filter.trim() ? p.title.toLowerCase().includes(filter.trim().toLowerCase()) : true
    ) ?? [];

  const filteredAccessories =
    draft?.accessories.filter((a) =>
      filter.trim() ? a.title.toLowerCase().includes(filter.trim().toLowerCase()) : true
    ) ?? [];

  return (
    <>
      <SeoHead
        title="Редактор товаров и цен — поликарбонат.бел"
        description="Управление каталогом товаров, ценами, описаниями и фотографиями."
        canonicalPath="/admin"
      />
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="sticky top-[98px] z-30 flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE4D5] bg-white/95 p-4 shadow-sm backdrop-blur-md lg:flex-row lg:items-center">
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#111813]">
                Управление каталогом и ценами
              </h1>
              <p className="text-xs text-[#6C7B70]">
                Добавляйте или удаляйте позиции, загружайте фото, меняйте цены и нажмите «Сохранить все».
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6C7B70]" />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Найти товар..."
                  className="rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] py-2 pl-9 pr-3 text-sm focus:border-[#1F6E3D] focus:bg-white"
                />
              </div>

              <button
                type="button"
                onClick={handleAddProduct}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#D95B16] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
              >
                <Plus className="h-4 w-4" />
                <span>Добавить товар</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#111813] hover:bg-[#F3F6EF]"
              >
                <Download className="h-4 w-4" />
                <span>JSON</span>
              </button>

              <button
                type="button"
                onClick={() => void resetLocalCatalog()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#435247] hover:bg-[#F3F6EF]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Сброс</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1F6E3D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16532D] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Сохранение...' : 'Сохранить все'}</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#B8D8B0] bg-[#EAF5E1] px-4 py-3 text-sm font-medium text-[#1F6E3D]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {draft && (
            <div className="mt-5 rounded-2xl border border-[#DCE4D5] bg-white p-5">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#1F6E3D]" />
                <h2 className="font-display text-base font-bold text-[#111813]">
                  Настройка приема заявок (для статического хостинга GitHub Pages)
                </h2>
              </div>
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
                    className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm"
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
                    className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-5">
            {filteredProducts.map((product) => {
              const pIndex = draft?.products.findIndex((x) => x.id === product.id) ?? -1;
              if (pIndex < 0 || !draft) return null;

              return (
                <div
                  key={product.id}
                  className="rounded-2xl border border-[#DCE4D5] bg-white p-5 shadow-2xs"
                >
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
                        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-2.5 py-1.5 text-xs font-semibold text-[#111813] hover:bg-[#EAF5E1]">
                          <ImagePlus className="h-3.5 w-3.5 text-[#1F6E3D]" />
                          <span>Фото</span>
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
                            className="cursor-pointer rounded-xl border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#6C7B70] hover:bg-red-50 hover:text-red-700"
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
                            className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm font-semibold text-[#111813]"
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
                            className="w-full rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-sm"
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
                            className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm text-[#435247]"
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
                            className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-xs text-[#435247]"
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
                          className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm text-[#435247]"
                        />
                      </div>
                    </div>

                    <div className="flex shrink-0 items-start justify-end">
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

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-[#6C7B70]">
                      Варианты и цены ({product.optionLabel})
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddVariant(pIndex)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EAF5E1] px-2.5 py-1 text-xs font-semibold text-[#1F6E3D] hover:bg-[#1F6E3D] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Добавить вариант</span>
                    </button>
                  </div>

                  <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                            className="w-full rounded-md border border-[#D4DDD0] bg-white px-2 py-1 text-xs font-bold text-[#111813]"
                          />
                          {product.variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteVariant(pIndex, vIndex)}
                              aria-label="Удалить вариант"
                              className="cursor-pointer rounded p-1 text-[#8E9B92] hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
                              className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-sm font-bold text-[#1F6E3D] tabular-nums"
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
                              className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-sm text-[#6C7B70] tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-extrabold text-[#111813]">
              Комплектующие ({filteredAccessories.length})
            </h2>
            <button
              type="button"
              onClick={handleAddAccessory}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1F6E3D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#16532D]"
            >
              <Plus className="h-4 w-4" />
              <span>Добавить комплектующее</span>
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAccessories.map((acc) => {
              const aIndex = draft?.accessories.findIndex((x) => x.id === acc.id) ?? -1;
              if (aIndex < 0 || !draft) return null;
              return (
                <div
                  key={acc.id}
                  className="space-y-2.5 rounded-xl border border-[#DCE4D5] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <img
                      src={assetUrl(acc.image)}
                      alt={acc.title}
                      className="h-14 w-20 shrink-0 rounded-lg border border-[#E3E8DE] object-cover bg-[#F3F6EF]"
                    />
                    <div className="flex gap-1.5">
                      <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#D4DDD0] bg-[#F7F8F5] px-2.5 py-1 text-[11px] font-semibold text-[#111813] hover:bg-[#EAF5E1]">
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
                        className="cursor-pointer rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
                    className="w-full rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-sm font-bold text-[#111813]"
                  />

                  <input
                    type="text"
                    value={acc.note}
                    onChange={(e) => {
                      const next = structuredClone(draft);
                      next.accessories[aIndex].note = e.target.value;
                      setDraft(next);
                    }}
                    className="w-full rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-xs text-[#435247]"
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
                      className="mt-1 w-full rounded-lg border border-[#D4DDD0] px-3 py-1.5 text-sm font-semibold tabular-nums"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
