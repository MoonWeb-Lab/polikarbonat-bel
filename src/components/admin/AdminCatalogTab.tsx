import { useState, type ChangeEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FolderCog,
  ImageOff,
  ImagePlus,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { DEFAULT_CATEGORIES } from '../../data/defaultSiteConfig';
import type { AccessoryItem, CatalogData, CategoryMeta, ProductItem } from '../../types/catalog';
import { assetUrl } from '../../utils/assetUrl';

interface AdminCatalogTabProps {
  draft: CatalogData;
  setDraft: (next: CatalogData) => void;
  setStatus: (msg: string) => void;
  onUploadImage: (file: File) => Promise<string>;
}

export function AdminCatalogTab({
  draft,
  setDraft,
  setStatus,
  onUploadImage,
}: AdminCatalogTabProps) {
  const [filter, setFilter] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [showCategoriesPanel, setShowCategoriesPanel] = useState(false);
  const [expandedProducts, setExpandedProducts] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const desktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
    for (const p of draft.products) {
      initial[p.id] = desktop;
    }
    return initial;
  });

  const categories = draft.categories?.length ? draft.categories : DEFAULT_CATEGORIES;

  const updateCategories = (nextCats: CategoryMeta[]) => {
    const next = structuredClone(draft);
    next.categories = nextCats;
    setDraft(next);
  };

  const handleAddCategory = () => {
    const slug = `cat-${Date.now().toString().slice(-5)}`;
    const newCat: CategoryMeta = {
      id: slug,
      path: `/katalog/${slug}`,
      navLabel: 'Новый раздел',
      title: 'Новый раздел каталога',
      cardDesc: 'Краткое описание нового раздела.',
      priceLabel: 'от 100 руб.',
      subtitle: 'Описание для страницы раздела.',
      image: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
      visible: true,
    };
    const next = structuredClone(draft);
    next.categories = [...categories, newCat];
    if (next.header) {
      next.header.navLinks.push({ to: newCat.path, label: newCat.navLabel, visible: true });
    }
    setDraft(next);
    setShowCategoriesPanel(true);
    setStatus('Категория добавлена. Нажмите «Сохранить все», чтобы применить.');
  };

  const handleDeleteCategory = (catId: string) => {
    const next = structuredClone(draft);
    const target = categories.find((c) => c.id === catId);
    next.categories = categories.filter((c) => c.id !== catId);
    if (next.header && target) {
      next.header.navLinks = next.header.navLinks.filter((l) => l.to !== target.path);
    }
    setDraft(next);
    if (selectedCat === catId) setSelectedCat('all');
    setStatus('Категория удалена из черновика.');
  };

  const handleAddProduct = () => {
    const targetCat =
      selectedCat !== 'all' && selectedCat !== 'accessories'
        ? selectedCat
        : categories[0]?.id ?? 'greenhouses';

    const newItem: ProductItem = {
      id: `custom-${Date.now()}`,
      category: targetCat,
      title: 'Новая теплица или товар',
      badge: 'Новинка',
      image: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
      description: 'Краткое описание нового товара.',
      fullDescription: 'Подробное описание характеристик и комплектации товара.',
      specs: [
        { label: 'Форма / тип', value: 'Арочная' },
        { label: 'Ширина / высота', value: '3 м / 2 м' },
        { label: 'Профиль и шаг дуг', value: 'Оцинкованная труба 20x20 мм, шаг 0,67 м' },
      ],
      optionLabel: 'Длина',
      installmentAvailable: true,
      visible: true,
      variants: [{ id: 'v1', label: 'Стандарт', price: 500 }],
    };

    const next = structuredClone(draft);
    next.products.unshift(newItem);
    setDraft(next);
    setFilter('');
    if (selectedCat === 'accessories') setSelectedCat('all');
    setExpandedProducts((prev) => ({ ...prev, [newItem.id]: true }));
    setStatus('Добавлена новая карточка сверху. Заполните данные и нажмите «Сохранить все».');
  };

  const handleDeleteProduct = (id: string) => {
    const next = structuredClone(draft);
    next.products = next.products.filter((p) => p.id !== id);
    setDraft(next);
    setStatus('Товар удален из черновика. Нажмите «Сохранить все», чтобы применить.');
  };

  const handleUploadForProduct = async (pIndex: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await onUploadImage(file);
      const next = structuredClone(draft);
      next.products[pIndex].image = url;
      setDraft(next);
      setStatus(`Фото обновлено (${url.startsWith('/') ? url : 'встроено'}). Нажмите «Сохранить все».`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Не удалось загрузить фото.');
    }
  };

  const handleAddSpecRow = (pIndex: number) => {
    const next = structuredClone(draft);
    next.products[pIndex].specs.push({ label: 'Параметр', value: 'Значение' });
    setDraft(next);
  };

  const handleDeleteSpecRow = (pIndex: number, sIndex: number) => {
    const next = structuredClone(draft);
    next.products[pIndex].specs.splice(sIndex, 1);
    setDraft(next);
  };

  const handleAddVariant = (pIndex: number) => {
    const next = structuredClone(draft);
    next.products[pIndex].variants.push({
      id: `v-${Date.now()}`,
      label: 'Новый вариант',
      price: 100,
    });
    setDraft(next);
  };

  const handleDeleteVariant = (pIndex: number, vIndex: number) => {
    const next = structuredClone(draft);
    if (next.products[pIndex].variants.length <= 1) return;
    next.products[pIndex].variants.splice(vIndex, 1);
    setDraft(next);
  };

  const handleAddAccessory = () => {
    const newAcc: AccessoryItem = {
      id: `acc-${Date.now()}`,
      title: 'Новое комплектующее',
      image: '/images/accessories/acc-1.jpg',
      price: null,
      note: 'Описание назначения комплектующего',
      visible: true,
    };
    const next = structuredClone(draft);
    next.accessories.unshift(newAcc);
    setDraft(next);
    setSelectedCat('accessories');
    setStatus('Комплектующее добавлено. Заполните поля и нажмите «Сохранить все».');
  };

  const handleUploadForAccessory = async (aIndex: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await onUploadImage(file);
      const next = structuredClone(draft);
      next.accessories[aIndex].image = url;
      setDraft(next);
      setStatus('Фото комплектующего обновлено.');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Не удалось загрузить фото.');
    }
  };

  const query = filter.trim().toLowerCase();
  const showProducts = selectedCat !== 'accessories';
  const showAccessories = selectedCat === 'all' || selectedCat === 'accessories';

  const filteredProducts = draft.products.filter((p) => {
    if (selectedCat !== 'all' && selectedCat !== 'accessories' && p.category !== selectedCat) {
      return false;
    }
    return query ? p.title.toLowerCase().includes(query) : true;
  });

  const filteredAccessories = draft.accessories.filter((a) =>
    query ? a.title.toLowerCase().includes(query) : true
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-3.5 shadow-2xs sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#6C7B70] sm:top-2.5" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Найти товар или теплицу..."
              className="w-full rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] py-2.5 pl-9 pr-3 text-base focus:border-[#1F6E3D] focus:bg-white sm:py-2 sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowCategoriesPanel((prev) => !prev)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                showCategoriesPanel
                  ? 'border-[#1F6E3D] bg-[#EAF5E1] text-[#1F6E3D]'
                  : 'border-[#D4DDD0] bg-white text-[#111813] hover:bg-[#F3F6EF]'
              }`}
            >
              <FolderCog className="h-4 w-4" />
              <span>Категории ({categories.length})</span>
            </button>

            <button
              type="button"
              onClick={handleAddProduct}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#D95B16] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B9480C]"
            >
              <Plus className="h-4 w-4" />
              <span>Добавить товар</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-[#EEF2EA] pt-2.5">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
              selectedCat === 'all' ? 'bg-[#1F6E3D] text-white' : 'bg-[#F3F6EF] text-[#435247]'
            }`}
          >
            Все
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
                selectedCat === cat.id ? 'bg-[#1F6E3D] text-white' : 'bg-[#F3F6EF] text-[#435247]'
              }`}
            >
              {cat.navLabel}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSelectedCat('accessories')}
            className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold ${
              selectedCat === 'accessories' ? 'bg-[#1F6E3D] text-white' : 'bg-[#F3F6EF] text-[#435247]'
            }`}
          >
            Комплектующие
          </button>
        </div>
      </div>

      {showCategoriesPanel && (
        <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-[#111813]">
                Управление категориями каталога
              </h2>
              <p className="text-xs text-[#6C7B70]">
                Добавляйте разделы, скрывайте ненужные с витрины или редактируйте названия и цены «от».
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCategory}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#1F6E3D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16532D]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Добавить категорию</span>
            </button>
          </div>

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                className={`rounded-xl border p-3 ${
                  cat.visible !== false ? 'border-[#DCE4D5] bg-[#FAFBF8]' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6C7B70]">Название на сайте</label>
                    <input
                      type="text"
                      value={cat.title}
                      onChange={(e) => {
                        const next = structuredClone(categories);
                        next[idx].title = e.target.value;
                        updateCategories(next);
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-semibold sm:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6C7B70]">Кнопка в меню / фильтр</label>
                    <input
                      type="text"
                      value={cat.navLabel}
                      onChange={(e) => {
                        const next = structuredClone(categories);
                        next[idx].navLabel = e.target.value;
                        updateCategories(next);
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6C7B70]">Плашка цены («от ...»)</label>
                    <input
                      type="text"
                      value={cat.priceLabel}
                      onChange={(e) => {
                        const next = structuredClone(categories);
                        next[idx].priceLabel = e.target.value;
                        updateCategories(next);
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = structuredClone(categories);
                        next[idx].visible = cat.visible === false ? true : false;
                        updateCategories(next);
                      }}
                      className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        cat.visible !== false
                          ? 'border-[#1F6E3D] bg-[#EAF5E1] text-[#1F6E3D]'
                          : 'border-amber-400 bg-amber-100 text-amber-800'
                      }`}
                    >
                      {cat.visible !== false ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{cat.visible !== false ? 'Показана' : 'Скрыта'}</span>
                    </button>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label={`Удалить категорию ${cat.title}`}
                        className="cursor-pointer rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6C7B70]">Подзаголовок раздела</label>
                    <input
                      type="text"
                      value={cat.subtitle}
                      onChange={(e) => {
                        const next = structuredClone(categories);
                        next[idx].subtitle = e.target.value;
                        updateCategories(next);
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#6C7B70]">Фото раздела (путь)</label>
                    <input
                      type="text"
                      value={cat.image}
                      onChange={(e) => {
                        const next = structuredClone(categories);
                        next[idx].image = e.target.value;
                        updateCategories(next);
                      }}
                      className="mt-0.5 w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showProducts && (
        <div className="space-y-3 sm:space-y-4">
          {filteredProducts.map((product) => {
            const pIndex = draft.products.findIndex((x) => x.id === product.id);
            if (pIndex < 0) return null;
            const isExpanded = Boolean(expandedProducts[product.id]);
            const isVisible = product.visible !== false;
            const catTitle =
              categories.find((c) => c.id === product.category)?.navLabel ?? product.category;

            return (
              <div
                key={product.id}
                className={`rounded-2xl border bg-white p-3.5 shadow-2xs sm:p-5 ${
                  isVisible ? 'border-[#DCE4D5]' : 'border-amber-300 bg-amber-50/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 md:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedProducts((prev) => ({ ...prev, [product.id]: !isExpanded }))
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
                      <p className="text-xs font-semibold text-[#1F6E3D] tabular-nums">
                        {catTitle} · от {product.variants[0]?.price ?? 0} р.{!isVisible ? ' · Скрыт' : ''}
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
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => void handleUploadForProduct(pIndex, e)}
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
                            className="min-h-10 cursor-pointer rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-xs font-semibold text-[#6C7B70] hover:bg-red-50 hover:text-red-700 sm:min-h-0 sm:py-1.5"
                          >
                            Убрать
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 space-y-3">
                      <div className="grid gap-3 md:grid-cols-4">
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
                            Категория
                          </label>
                          <select
                            value={product.category}
                            onChange={(e) => {
                              const next = structuredClone(draft);
                              next.products[pIndex].category = e.target.value;
                              setDraft(next);
                            }}
                            className="w-full rounded-xl border border-[#D4DDD0] bg-white px-3 py-2 text-base sm:text-sm"
                          >
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.navLabel}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                            Бейдж на фото
                          </label>
                          <input
                            type="text"
                            value={product.badge ?? ''}
                            placeholder="Хит продаж"
                            onChange={(e) => {
                              const next = structuredClone(draft);
                              next.products[pIndex].badge = e.target.value || undefined;
                              setDraft(next);
                            }}
                            className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                            Краткое описание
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
                            Путь к фото (относительный, напр. /uploads/...)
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
                          Полное описание (в карточке характеристик)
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

                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-[#6C7B70]">
                            Характеристики (форма, ширина, высота, профиль, шаг дуг)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddSpecRow(pIndex)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#F3F6EF] px-2.5 py-1 text-xs font-semibold text-[#1F6E3D] hover:bg-[#EAF5E1]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Строка</span>
                          </button>
                        </div>
                        <div className="space-y-1.5">
                          {product.specs.map((spec, sIndex) => (
                            <div key={`${product.id}-spec-${sIndex}`} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={spec.label}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].specs[sIndex].label = e.target.value;
                                  setDraft(next);
                                }}
                                placeholder="Параметр"
                                className="w-2/5 rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-base text-[#6C7B70] sm:text-xs"
                              />
                              <input
                                type="text"
                                value={spec.value}
                                onChange={(e) => {
                                  const next = structuredClone(draft);
                                  next.products[pIndex].specs[sIndex].value = e.target.value;
                                  setDraft(next);
                                }}
                                placeholder="Значение"
                                className="flex-1 rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-base font-medium text-[#111813] sm:text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleDeleteSpecRow(pIndex, sIndex)}
                                aria-label="Удалить характеристику"
                                className="cursor-pointer rounded-lg p-1.5 text-[#8E9B92] hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-2 md:flex-col md:items-end md:justify-start">
                      <button
                        type="button"
                        onClick={() => {
                          const next = structuredClone(draft);
                          next.products[pIndex].visible = isVisible ? false : true;
                          setDraft(next);
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          isVisible
                            ? 'border-[#1F6E3D] bg-[#EAF5E1] text-[#1F6E3D]'
                            : 'border-amber-400 bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                        <span>{isVisible ? 'Виден' : 'Скрыт'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        title="Удалить товар"
                        aria-label={`Удалить ${product.title}`}
                        className="hidden cursor-pointer items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 md:inline-flex"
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
          <div className="mt-6 flex items-center justify-between gap-3">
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

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAccessories.map((acc) => {
              const aIndex = draft.accessories.findIndex((x) => x.id === acc.id);
              if (aIndex < 0) return null;
              const isVisible = acc.visible !== false;

              return (
                <div
                  key={acc.id}
                  className={`space-y-2.5 rounded-xl border bg-white p-3.5 sm:p-4 ${
                    isVisible ? 'border-[#DCE4D5]' : 'border-amber-300 bg-amber-50/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <img
                      src={assetUrl(acc.image)}
                      alt={acc.title}
                      className="h-14 w-20 shrink-0 rounded-lg border border-[#E3E8DE] bg-[#F3F6EF] object-cover"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <label className="flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#D4DDD0] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#111813] hover:bg-[#EAF5E1]">
                        <ImagePlus className="h-3.5 w-3.5 text-[#1F6E3D]" />
                        <span>Фото</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => void handleUploadForAccessory(aIndex, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = structuredClone(draft);
                          next.accessories[aIndex].visible = isVisible ? false : true;
                          setDraft(next);
                        }}
                        className="flex min-h-9 cursor-pointer items-center rounded-lg border border-[#D4DDD0] bg-white px-2 text-xs text-[#435247]"
                        title={isVisible ? 'Скрыть' : 'Показать'}
                      >
                        {isVisible ? <Eye className="h-4 w-4 text-[#1F6E3D]" /> : <EyeOff className="h-4 w-4 text-amber-600" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next = structuredClone(draft);
                          next.accessories = next.accessories.filter((a) => a.id !== acc.id);
                          setDraft(next);
                          setStatus('Комплектующее удалено. Нажмите «Сохранить все».');
                        }}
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
  );
}
