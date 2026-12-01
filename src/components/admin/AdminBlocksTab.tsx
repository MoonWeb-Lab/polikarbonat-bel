import type { ChangeEvent } from 'react';
import { Eye, EyeOff, ImagePlus, Plus, Trash2 } from 'lucide-react';
import {
  DEFAULT_BENEFITS,
  DEFAULT_DELIVERY,
  DEFAULT_FOOTER,
  DEFAULT_HEADER,
  DEFAULT_HERO,
  DEFAULT_INSTALLMENT,
} from '../../data/defaultSiteConfig';
import type { CatalogData } from '../../types/catalog';
import { assetUrl } from '../../utils/assetUrl';

interface AdminBlocksTabProps {
  draft: CatalogData;
  setDraft: (next: CatalogData) => void;
  setStatus: (msg: string) => void;
  onUploadImage: (file: File) => Promise<string>;
}

export function AdminBlocksTab({ draft, setDraft, setStatus, onUploadImage }: AdminBlocksTabProps) {
  const hero = draft.hero ?? DEFAULT_HERO;
  const benefits = draft.benefits ?? DEFAULT_BENEFITS;
  const installment = draft.installment ?? DEFAULT_INSTALLMENT;
  const delivery = draft.delivery ?? DEFAULT_DELIVERY;
  const header = draft.header ?? DEFAULT_HEADER;
  const footer = draft.footer ?? DEFAULT_FOOTER;

  const updateHero = (patch: Partial<typeof hero>) => {
    const next = structuredClone(draft);
    next.hero = { ...hero, ...patch };
    setDraft(next);
  };

  const handleHeroImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await onUploadImage(file);
      updateHero({ heroImage: url });
      setStatus('Главное фото обновлено. Нажмите «Сохранить все».');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Ошибка загрузки главного фото');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
          Главный экран (Hero)
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <img
              src={assetUrl(hero.heroImage)}
              alt="Главное фото"
              className="aspect-[4/3] w-full rounded-xl border border-[#DCE4D5] bg-[#EEF2EA] object-cover"
            />
            <label className="mt-2 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#111813] hover:bg-[#EAF5E1]">
              <ImagePlus className="h-4 w-4 text-[#1F6E3D]" />
              <span>Загрузить главное фото</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleHeroImageUpload(e)}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-3 md:col-span-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Верхний бейдж</label>
              <input
                type="text"
                value={hero.badgeText}
                onChange={(e) => updateHero({ badgeText: e.target.value })}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Главный заголовок (H1)</label>
              <input
                type="text"
                value={hero.title}
                onChange={(e) => updateHero({ title: e.target.value })}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base font-bold sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Подзаголовок</label>
              <textarea
                rows={2}
                value={hero.subtitle}
                onChange={(e) => updateHero({ subtitle: e.target.value })}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Текст оранжевой кнопки</label>
                <input
                  type="text"
                  value={hero.primaryCtaText}
                  onChange={(e) => updateHero({ primaryCtaText: e.target.value })}
                  className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Текст зеленой кнопки</label>
                <input
                  type="text"
                  value={hero.secondaryCtaText}
                  onChange={(e) => updateHero({ secondaryCtaText: e.target.value })}
                  className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Плашка доставки (заголовок)</label>
                <input
                  type="text"
                  value={hero.overlayTitle}
                  onChange={(e) => updateHero({ overlayTitle: e.target.value })}
                  className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Плашка доставки (текст)</label>
                <input
                  type="text"
                  value={hero.overlaySubtitle}
                  onChange={(e) => updateHero({ overlaySubtitle: e.target.value })}
                  className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Кнопка на плашке</label>
                <input
                  type="text"
                  value={hero.overlayButtonText}
                  onChange={(e) => updateHero({ overlayButtonText: e.target.value })}
                  className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
          Преимущества (4 карточки на главной)
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {benefits.map((b, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-[#E3E8DE] bg-[#FAFBF8] p-3">
              <input
                type="text"
                value={b.title}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  const arr = structuredClone(benefits);
                  arr[idx].title = e.target.value;
                  next.benefits = arr;
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-bold sm:text-sm"
              />
              <textarea
                rows={2}
                value={b.text}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  const arr = structuredClone(benefits);
                  arr[idx].text = e.target.value;
                  next.benefits = arr;
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
          Блок и калькулятор рассрочки
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Заголовок блока</label>
            <input
              type="text"
              value={installment.title}
              onChange={(e) => {
                const next = structuredClone(draft);
                next.installment = { ...installment, title: e.target.value };
                setDraft(next);
              }}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Подзаголовок</label>
            <input
              type="text"
              value={installment.subtitle}
              onChange={(e) => {
                const next = structuredClone(draft);
                next.installment = { ...installment, subtitle: e.target.value };
                setDraft(next);
              }}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {([
            ['step1Title', 'step1Text', 'Шаг 1'],
            ['step2Title', 'step2Text', 'Шаг 2'],
            ['step3Title', 'step3Text', 'Шаг 3'],
          ] as const).map(([tKey, dKey, label]) => (
            <div key={tKey} className="space-y-2 rounded-xl border border-[#E3E8DE] bg-[#FAFBF8] p-3">
              <span className="text-[11px] font-bold uppercase text-[#1F6E3D]">{label}</span>
              <input
                type="text"
                value={installment[tKey]}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.installment = { ...installment, [tKey]: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-bold sm:text-xs"
              />
              <textarea
                rows={2}
                value={installment[dKey]}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.installment = { ...installment, [dKey]: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
          Условия доставки и оплаты
        </h2>
        <div className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Заголовок раздела</label>
              <input
                type="text"
                value={delivery.title}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, title: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Подзаголовок</label>
              <input
                type="text"
                value={delivery.subtitle}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, subtitle: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-[#E3E8DE] bg-[#FAFBF8] p-3">
              <input
                type="text"
                value={delivery.card1Title}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, card1Title: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-bold sm:text-xs"
              />
              <textarea
                rows={2}
                value={delivery.card1Text}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, card1Text: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
            <div className="space-y-2 rounded-xl border border-[#E3E8DE] bg-[#FAFBF8] p-3">
              <input
                type="text"
                value={delivery.card2Title}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, card2Title: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base font-bold sm:text-xs"
              />
              <textarea
                rows={2}
                value={delivery.card2Text}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.delivery = { ...delivery, card2Text: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-lg border border-[#D4DDD0] bg-white px-2.5 py-1.5 text-base sm:text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
          Шапка и подвал сайта
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Плашка сверху слева (доставка)</label>
            <input
              type="text"
              value={header.topBadgeText}
              onChange={(e) => {
                const next = structuredClone(draft);
                next.header = { ...header, topBadgeText: e.target.value };
                setDraft(next);
              }}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Адрес и время в верхней полосе</label>
            <input
              type="text"
              value={header.topScheduleText}
              onChange={(e) => {
                const next = structuredClone(draft);
                next.header = { ...header, topScheduleText: e.target.value };
                setDraft(next);
              }}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#6C7B70]">Пункты меню в шапке и подвале</span>
            <button
              type="button"
              onClick={() => {
                const next = structuredClone(draft);
                const links = structuredClone(header.navLinks);
                links.push({ label: 'Новый пункт', to: '/teplicy', visible: true });
                next.header = { ...header, navLinks: links };
                setDraft(next);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#EAF5E1] px-2.5 py-1 text-xs font-semibold text-[#1F6E3D]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Пункт меню</span>
            </button>
          </div>
          <div className="space-y-2">
            {header.navLinks.map((item, idx) => (
              <div key={`${item.to}-${idx}`} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = structuredClone(draft);
                    const links = structuredClone(header.navLinks);
                    links[idx].label = e.target.value;
                    next.header = { ...header, navLinks: links };
                    setDraft(next);
                  }}
                  className="flex-1 rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-base font-medium sm:text-xs"
                />
                <input
                  type="text"
                  value={item.to}
                  onChange={(e) => {
                    const next = structuredClone(draft);
                    const links = structuredClone(header.navLinks);
                    links[idx].to = e.target.value;
                    next.header = { ...header, navLinks: links };
                    setDraft(next);
                  }}
                  className="w-36 rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-base text-[#435247] sm:text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = structuredClone(draft);
                    const links = structuredClone(header.navLinks);
                    links[idx].visible = item.visible === false ? true : false;
                    next.header = { ...header, navLinks: links };
                    setDraft(next);
                  }}
                  className="cursor-pointer rounded-lg border border-[#D4DDD0] px-2.5 py-1.5 text-xs"
                >
                  {item.visible !== false ? <Eye className="h-4 w-4 text-[#1F6E3D]" /> : <EyeOff className="h-4 w-4 text-amber-600" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = structuredClone(draft);
                    const links = header.navLinks.filter((_, i) => i !== idx);
                    next.header = { ...header, navLinks: links };
                    setDraft(next);
                  }}
                  aria-label="Удалить пункт меню"
                  className="cursor-pointer rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-2.5 border-t border-[#EEF2EA] pt-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Описание компании в подвале</label>
            <input
              type="text"
              value={footer.aboutText}
              onChange={(e) => {
                const next = structuredClone(draft);
                next.footer = { ...footer, aboutText: e.target.value };
                setDraft(next);
              }}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Копирайт внизу подвала</label>
              <input
                type="text"
                value={footer.copyrightText}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.footer = { ...footer, copyrightText: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Подпись справа внизу подвала</label>
              <input
                type="text"
                value={footer.deliveryNote}
                onChange={(e) => {
                  const next = structuredClone(draft);
                  next.footer = { ...footer, deliveryNote: e.target.value };
                  setDraft(next);
                }}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
