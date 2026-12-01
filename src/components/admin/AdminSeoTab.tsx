import type { ChangeEvent } from 'react';
import { Globe, ImagePlus } from 'lucide-react';
import { DEFAULT_SEO } from '../../data/defaultSiteConfig';
import type { CatalogData } from '../../types/catalog';
import { assetUrl } from '../../utils/assetUrl';

interface AdminSeoTabProps {
  draft: CatalogData;
  setDraft: (next: CatalogData) => void;
  setStatus: (msg: string) => void;
  onUploadImage: (file: File) => Promise<string>;
}

export function AdminSeoTab({ draft, setDraft, setStatus, onUploadImage }: AdminSeoTabProps) {
  const seo = draft.seo ?? DEFAULT_SEO;

  const updateSeo = (patch: Partial<typeof seo>) => {
    const next = structuredClone(draft);
    next.seo = { ...seo, ...patch };
    setDraft(next);
  };

  const handleOgImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await onUploadImage(file);
      updateSeo({ ogImage: url });
      setStatus('Изображение Open Graph обновлено. Нажмите «Сохранить все».');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Ошибка загрузки');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#1F6E3D]" />
          <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
            Поисковая оптимизация (SEO и Open Graph)
          </h2>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
              Заголовок главной страницы (Title)
            </label>
            <input
              type="text"
              value={seo.homeTitle}
              onChange={(e) => updateSeo({ homeTitle: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base font-semibold sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
              Мета-описание (Description)
            </label>
            <textarea
              rows={2}
              value={seo.homeDescription}
              onChange={(e) => updateSeo({ homeDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
              Ключевые слова (Keywords)
            </label>
            <input
              type="text"
              value={seo.keywords}
              onChange={(e) => updateSeo({ keywords: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>

          <div className="grid gap-3 border-t border-[#EEF2EA] pt-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                Open Graph заголовок (og:title)
              </label>
              <input
                type="text"
                value={seo.ogTitle}
                onChange={(e) => updateSeo({ ogTitle: e.target.value })}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                Open Graph картинка (og:image)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={seo.ogImage}
                  onChange={(e) => updateSeo({ ogImage: e.target.value })}
                  className="flex-1 rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
                />
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold hover:bg-[#EAF5E1]">
                  <ImagePlus className="h-4 w-4 text-[#1F6E3D]" />
                  <span>Фото</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleOgImageUpload(e)}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
              Open Graph описание (og:description)
            </label>
            <textarea
              rows={2}
              value={seo.ogDescription}
              onChange={(e) => updateSeo({ ogDescription: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#6C7B70]">
          Предпросмотр в поиске Google / Яндекс
        </p>
        <div className="flex flex-col gap-3 rounded-xl border border-[#EEF2EA] bg-[#FAFBF8] p-4 sm:flex-row sm:items-center">
          <img
            src={assetUrl(seo.ogImage)}
            alt="OG превью"
            className="h-20 w-28 shrink-0 rounded-lg border border-[#DCE4D5] object-cover"
          />
          <div className="min-w-0">
            <p className="text-xs text-[#1F6E3D]">https://поликарбонат.бел/</p>
            <p className="font-display mt-0.5 text-base font-bold text-[#1a0dab]">{seo.homeTitle}</p>
            <p className="mt-1 line-clamp-2 text-xs text-[#435247]">{seo.homeDescription}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
