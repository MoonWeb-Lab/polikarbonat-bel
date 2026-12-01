import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Download, Lock, RotateCcw, Save, Search } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import type { CatalogData } from '../types/catalog';
import { SeoHead } from '../components/SeoHead';

const DEFAULT_PIN_HINT = '2026';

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
          ? 'Сохранено локально в браузере (для сервера используйте кнопку «Скачать catalog.json» или PHP-хостинг).'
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

  if (!unlocked) {
    return (
      <>
        <SeoHead
          title="Редактор цен — поликарбонат.бел"
          description="Панель управления ценами и описаниями каталога."
          canonicalPath="/admin"
        />
        <section className="py-16">
          <div className="mx-auto max-w-md px-4">
            <div className="rounded-3xl border border-[#DCE4D5] bg-white p-7 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5E1] text-[#1F6E3D]">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display mt-4 text-2xl font-extrabold text-[#111813]">
                Редактор цен и описаний
              </h1>
              <p className="mt-1.5 text-sm text-[#435247]">
                Введите пароль владельца, чтобы менять стоимость теплиц, поликарбоната, беседок и комплектующих.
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
                    className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-sm focus:border-[#1F6E3D] focus:outline-none"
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
        title="Редактор цен — поликарбонат.бел"
        description="Управление ценами и описаниями каталога."
        canonicalPath="/admin"
      />
      <section className="py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="sticky top-[98px] z-30 flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE4D5] bg-white/95 p-4 shadow-sm backdrop-blur-md md:flex-row md:items-center">
            <div>
              <h1 className="font-display text-xl font-extrabold text-[#111813]">
                Управление ценами и описаниями
              </h1>
              <p className="text-xs text-[#6C7B70]">
                Меняйте любую цифру или текст и нажмите «Сохранить все».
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
                  className="rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] py-2 pl-9 pr-3 text-sm focus:border-[#1F6E3D] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#111813] hover:bg-[#F3F6EF]"
              >
                <Download className="h-4 w-4" />
                <span>Скачать JSON</span>
              </button>

              <button
                type="button"
                onClick={() => void resetLocalCatalog()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#435247] hover:bg-[#F3F6EF]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Сбросить</span>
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

          <div className="mt-6 space-y-5">
            {filteredProducts.map((product) => {
              const pIndex = draft?.products.findIndex((x) => x.id === product.id) ?? -1;
              if (pIndex < 0 || !draft) return null;

              return (
                <div
                  key={product.id}
                  className="rounded-2xl border border-[#DCE4D5] bg-white p-5 shadow-2xs"
                >
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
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
                        className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-sm text-[#435247]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {product.variants.map((variant, vIndex) => (
                      <div
                        key={variant.id}
                        className="rounded-xl border border-[#E3E8DE] bg-[#F7F8F5] p-3"
                      >
                        <p className="text-xs font-bold text-[#111813]">{variant.label}</p>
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

          <h2 className="font-display mt-10 text-xl font-extrabold text-[#111813]">
            Комплектующие ({filteredAccessories.length})
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAccessories.map((acc) => {
              const aIndex = draft?.accessories.findIndex((x) => x.id === acc.id) ?? -1;
              if (aIndex < 0 || !draft) return null;
              return (
                <div
                  key={acc.id}
                  className="rounded-xl border border-[#DCE4D5] bg-white p-4"
                >
                  <p className="text-sm font-bold text-[#111813]">{acc.title}</p>
                  <div className="mt-2">
                    <label className="block text-[11px] text-[#6C7B70]">
                      Цена в руб. (оставьте пустым для «по запросу»)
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
