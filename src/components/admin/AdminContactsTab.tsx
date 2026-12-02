import { Building2, Mail, MessageCircle, Phone } from 'lucide-react';
import type { CatalogData } from '../../types/catalog';

interface AdminContactsTabProps {
  draft: CatalogData;
  setDraft: (next: CatalogData) => void;
}

export function AdminContactsTab({ draft, setDraft }: AdminContactsTabProps) {
  const company = draft.company;

  const updateCompany = (patch: Partial<typeof company>) => {
    const next = structuredClone(draft);
    next.company = { ...company, ...patch };
    setDraft(next);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#1F6E3D]" />
          <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
            Прием заявок на почту (send.php)
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6C7B70]">
          Все заказы и обратные звонки с форм на сайте автоматически отправляются на этот email через `send.php`.
        </p>
        <div className="mt-3 max-w-md">
          <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
            Email получателя заявок
          </label>
          <input
            type="email"
            value={draft.leadSettings?.email ?? 'vladgaluhin260@gmail.com'}
            onChange={(e) => {
              const next = structuredClone(draft);
              next.leadSettings = { email: e.target.value };
              setDraft(next);
            }}
            className="w-full rounded-xl border border-[#D4DDD0] px-3.5 py-2.5 text-base font-medium sm:text-sm"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex items-center gap-2">
          <Phone className="h-4 w-4 text-[#1F6E3D]" />
          <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
            Телефоны и адрес самовывоза
          </h2>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx}>
              <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">
                Телефон {idx + 1}
              </label>
              <input
                type="text"
                value={company.phones[idx] ?? ''}
                onChange={(e) => {
                  const nextPhones = [0, 1, 2, 3].map((i) =>
                    i === idx ? e.target.value : (company.phones[i] ?? '')
                  );
                  updateCompany({ phones: nextPhones.filter((p, i) => i === 0 || p.trim() !== '') });
                }}
                className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base tabular-nums sm:text-sm"
              />
            </div>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Режим работы</label>
            <input
              type="text"
              value={company.workingHours}
              onChange={(e) => updateCompany({ workingHours: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Адрес самовывоза</label>
            <input
              type="text"
              value={company.address}
              onChange={(e) => updateCompany({ address: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-[#1F6E3D]" />
          <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
            Мессенджеры и соцсети
          </h2>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Номер Viber</label>
            <input
              type="text"
              value={company.viberPhone}
              onChange={(e) => updateCompany({ viberPhone: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Ссылка Viber</label>
            <input
              type="text"
              value={company.viberUrl}
              onChange={(e) => updateCompany({ viberUrl: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Instagram</label>
            <input
              type="url"
              value={company.instagramUrl}
              onChange={(e) => updateCompany({ instagramUrl: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">TikTok</label>
            <input
              type="url"
              value={company.tiktokUrl}
              onChange={(e) => updateCompany({ tiktokUrl: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#DCE4D5] bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#1F6E3D]" />
          <h2 className="font-display text-base font-bold text-[#111813] sm:text-lg">
            Юридические реквизиты
          </h2>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">УНП</label>
            <input
              type="text"
              value={company.unp}
              onChange={(e) => updateCompany({ unp: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base tabular-nums sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Расчетный счет (IBAN)</label>
            <input
              type="text"
              value={company.iban}
              onChange={(e) => updateCompany({ iban: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">Банк</label>
            <input
              type="text"
              value={company.bankName}
              onChange={(e) => updateCompany({ bankName: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#6C7B70]">БИК (BIC)</label>
            <input
              type="text"
              value={company.bic}
              onChange={(e) => updateCompany({ bic: e.target.value })}
              className="w-full rounded-xl border border-[#D4DDD0] px-3 py-2 text-base sm:text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
