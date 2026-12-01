import { Link } from 'react-router-dom';
import { Clock, MapPin, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export function Footer() {
  const { catalog, openOrderModal } = useCatalog();
  const company = catalog?.company;

  return (
    <footer id="contacts" className="border-t border-[#223528] bg-[#132018] text-[#E5ECE6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F6E3D]">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path
                    d="M5 24V15C5 8.92487 9.92487 4 16 4C22.0751 4 27 8.92487 27 15V24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M3 24H29" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className="font-display text-lg font-extrabold">поликарбонат.бел</span>
            </Link>
            <p className="text-sm leading-relaxed text-[#A8B8AC]">
              Теплицы из поликарбоната, сотовый и монолитный поликарбонат, каркасы и садовые беседки с доставкой по всей Беларуси.
            </p>
            <button
              type="button"
              onClick={() =>
                openOrderModal({
                  productTitle: 'Обратный звонок',
                  variantLabel: 'Консультация менеджера',
                  price: null,
                  isInstallment: false,
                })
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#D95B16] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B9480C]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Заказать звонок
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Каталог
            </h3>
            <ul className="space-y-2 text-sm text-[#B7C6BA]">
              <li><Link to="/teplicy" className="hover:text-white transition-colors">Теплицы из поликарбоната</Link></li>
              <li><Link to="/karkasy" className="hover:text-white transition-colors">Каркасы и дуги</Link></li>
              <li><Link to="/polikarbonat" className="hover:text-white transition-colors">Сотовый поликарбонат</Link></li>
              <li><Link to="/monolit" className="hover:text-white transition-colors">Монолитный поликарбонат</Link></li>
              <li><Link to="/besedki" className="hover:text-white transition-colors">Беседки садовые</Link></li>
              <li><Link to="/komplektuyushchie" className="hover:text-white transition-colors">Комплектующие</Link></li>
              <li><Link to="/rassrochka" className="hover:text-white transition-colors">Рассрочка 0% на 3 месяца</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Контакты
            </h3>
            <ul className="space-y-2.5 text-sm text-[#B7C6BA]">
              {(company?.phones ?? ['+375 (29) 846-65-65', '+375 (25) 905-72-18', '+375 (29) 673-25-02']).map(
                (phone) => (
                  <li key={phone}>
                    <a
                      href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex items-center gap-2 font-medium text-white hover:text-[#A7E07B]"
                    >
                      <Phone className="h-4 w-4 text-[#5BA329]" aria-hidden="true" />
                      {phone}
                    </a>
                  </li>
                )
              )}
              <li className="flex items-start gap-2 pt-1">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#5BA329]" aria-hidden="true" />
                <span>{company?.workingHours ?? 'с 9:00 до 21:00 ежедневно'}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5BA329]" aria-hidden="true" />
                <span>{company?.address ?? 'г. Могилев, ул. Островского, 64'}</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={company?.viberUrl ?? 'viber://chat?number=+375259057218'}
                className="rounded-lg border border-[#2D4435] px-3 py-1.5 text-xs font-medium text-[#D6E4D8] transition-colors hover:border-[#5BA329] hover:text-white"
              >
                Viber
              </a>
              <a
                href={company?.instagramUrl ?? 'https://www.instagram.com/borikov.nikolay'}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-[#2D4435] px-3 py-1.5 text-xs font-medium text-[#D6E4D8] transition-colors hover:border-[#5BA329] hover:text-white"
              >
                Instagram
              </a>
              <a
                href={company?.tiktokUrl ?? 'https://www.tiktok.com/@borikovnikolai'}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-[#2D4435] px-3 py-1.5 text-xs font-medium text-[#D6E4D8] transition-colors hover:border-[#5BA329] hover:text-white"
              >
                TikTok
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Реквизиты
            </h3>
            <div className="space-y-1.5 rounded-xl border border-[#253B2C] bg-[#18291E] p-4 text-xs leading-relaxed text-[#B7C6BA]">
              <p>УНП: {company?.unp ?? '791383026'}</p>
              <p className="break-all">р/с: {company?.iban ?? 'BY77ALFA30132G51780010270000'}</p>
              <p>{company?.bankName ?? 'ЗАО «Альфа-Банк»'}, BIC {company?.bic ?? 'ALFABY2X'}</p>
              <p className="pt-1 text-[#8EA293]">Самовывоз: {company?.address ?? 'г. Могилев, ул. Островского, 64'}</p>
            </div>
            <Link
              to="/admin"
              className="inline-block text-xs text-[#8EA293] underline decoration-[#3A5442] underline-offset-4 hover:text-white"
            >
              Управление ценами и описаниями
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#223528] pt-6 text-xs text-[#8EA293] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} поликарбонат.бел. Оплата при получении и проверке товара.</p>
          <p>Бесплатная доставка по всем областям Республики Беларусь.</p>
        </div>
      </div>
    </footer>
  );
}
