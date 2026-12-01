import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import type { CategoryId } from '../types/catalog';
import { CallbackInlineBanner } from '../components/CallbackInlineBanner';
import { DeliverySection } from '../components/DeliverySection';
import { FaqSection } from '../components/FaqSection';
import { InstallationTable } from '../components/InstallationTable';
import { InstallmentCalculator } from '../components/InstallmentCalculator';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';

interface CategoryMeta {
  id: CategoryId;
  path: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  subtitle: string;
  showInstallment?: boolean;
  showInstallation?: boolean;
}

const CATEGORY_CONFIG: Record<CategoryId, CategoryMeta> = {
  greenhouses: {
    id: 'greenhouses',
    path: '/teplicy',
    title: 'Теплицы из поликарбоната',
    seoTitle: 'Купить теплицу из поликарбоната в Беларуси от 600 руб. — поликарбонат.бел',
    seoDescription:
      'Арочные теплицы с двойной оцинковкой 20x20 и 40x20 мм, шагом дуг 1 м и 0,67 м. Рассрочка 0% на 3 месяца без банка и бесплатная доставка по Беларуси.',
    subtitle:
      'Цельногнутые дуги с двойной оцинковкой, две двери и две форточки уже в комплекте. Выберите длину на карточке и посмотрите платеж по рассрочке.',
    showInstallment: true,
    showInstallation: true,
  },
  frames: {
    id: 'frames',
    path: '/karkasy',
    title: 'Каркасы теплиц, дуги и перемычки',
    seoTitle: 'Каркасы теплиц 20x20 и 40x20 мм, цельногнутые дуги — поликарбонат.бел',
    seoDescription:
      'Оцинкованные каркасы теплиц шириной 3 м, 3,5 м и 4 м без поликарбоната, цельногнутые дуги и перемычки с доставкой по Беларуси.',
    subtitle:
      'Двойная оцинковка, шаг дуг 0,67 м. Удобно, если листы поликарбоната у вас уже есть или нужно усилить существующую теплицу.',
    showInstallment: true,
  },
  polycarbonate: {
    id: 'polycarbonate',
    path: '/polikarbonat',
    title: 'Сотовый поликарбонат от 4 до 10 мм',
    seoTitle: 'Сотовый поликарбонат в Беларуси 4, 6, 8, 10 мм от 90 руб. — поликарбонат.бел',
    seoDescription:
      'Белорусский сотовый поликарбонат ЭкоСот, Парничок, Master, Скарб и Скарб-про ЛЮКС размером 2,10х6 м и 2,10х12 м в 12 цветах.',
    subtitle:
      'Стандартный лист 2,10 x 6 м (под заказ привозим 2,10 x 12 м). Выбирайте толщину и цвет листа прямо на карточке.',
  },
  monolit: {
    id: 'monolit',
    path: '/monolit',
    title: 'Профилированный монолитный поликарбонат',
    seoTitle: 'Профилированный монолитный поликарбонат Greca, Sinus, МП-20 — поликарбонат.бел',
    seoDescription:
      'Листы профилированного монолитного поликарбоната толщиной от 0,8 до 1,3 мм для навесов, террас и кровли. Бесплатная доставка по РБ от 5 листов.',
    subtitle:
      'Волна Sinus, трапеция Greca, профиль МП-20 и усиленные белорусские листы Сэлмакс Групп ПК. Бесплатная доставка по РБ от 5 листов.',
  },
  besedki: {
    id: 'besedki',
    path: '/besedki',
    title: 'Садовые беседки из поликарбоната',
    seoTitle: 'Купить садовую беседку из поликарбоната от 570 руб. — поликарбонат.бел',
    seoDescription:
      '13 моделей беседок на оцинкованном каркасе 40x20x1,2 мм со столешницей и скамьями из шлифованной сухой обрезной доски. Доставка по Беларуси и рассрочка 0%.',
    subtitle:
      'Оцинкованная сварная труба 40x20x1,2 мм (болтовая сборка), шлифованная сухая обрезная доска и крыша из сотового поликарбоната 4–10 мм. Вместимость от 8 до 12 человек.',
    showInstallment: true,
    showInstallation: true,
  },
};

export function CategoryPage({ category }: { category: CategoryId }) {
  const { catalog, loading } = useCatalog();
  const [search, setSearch] = useState('');
  const location = useLocation();
  const meta = CATEGORY_CONFIG[category];

  useEffect(() => {
    setSearch('');
  }, [category]);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  const items =
    catalog?.products.filter((p) => {
      if (p.category !== category) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.specs.some((s) => s.value.toLowerCase().includes(q))
      );
    }) ?? [];

  return (
    <>
      <SeoHead
        title={meta.seoTitle}
        description={meta.seoDescription}
        canonicalPath={meta.path}
      />

      <section className="border-b border-[#E3E8DE] bg-white py-6 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6C7B70]">
            <Link to="/" className="hover:text-[#1F6E3D]">Главная</Link>
            <span>/</span>
            <span className="font-medium text-[#111813]">{meta.title}</span>
          </div>

          <div className="mt-3 flex flex-col justify-between gap-3 sm:mt-4 sm:gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#111813] sm:text-4xl">
                {meta.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#435247] sm:mt-2.5 sm:text-base">{meta.subtitle}</p>
            </div>

            <div className="w-full md:w-72">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию или размеру..."
                aria-label="Поиск в категории"
                className="w-full rounded-xl border border-[#D4DDD0] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-[#111813] placeholder:text-[#6C7B70] focus:border-[#1F6E3D] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {category === 'greenhouses' && (
            <div className="mt-6 flex flex-wrap gap-2">
              <a
                href="#catalog-grid"
                className="rounded-lg bg-[#EAF5E1] px-3 py-1.5 text-xs font-semibold text-[#1F6E3D]"
              >
                Каталог теплиц
              </a>
              <a
                href="#rassrochka"
                className="rounded-lg border border-[#DCE4D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#435247] hover:border-[#1F6E3D]"
              >
                Рассрочка 0%
              </a>
              <a
                href="#installation"
                className="rounded-lg border border-[#DCE4D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#435247] hover:border-[#1F6E3D]"
              >
                Стоимость сборки
              </a>
              <a
                href="#delivery"
                className="rounded-lg border border-[#DCE4D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#435247] hover:border-[#1F6E3D]"
              >
                Доставка по РБ
              </a>
              <Link
                to="/komplektuyushchie"
                className="inline-flex items-center gap-1 rounded-lg border border-[#DCE4D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#435247] hover:border-[#1F6E3D]"
              >
                <span>Комплектующие</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section id="catalog-grid" className="py-6 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {loading ? (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-[440px] animate-pulse rounded-2xl bg-[#E9EDE4]" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE4D5] bg-white p-8 text-center sm:p-10">
              <p className="text-base font-medium text-[#111813]">
                По запросу «{search}» ничего не найдено.
              </p>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mt-3 cursor-pointer rounded-xl bg-[#1F6E3D] px-4 py-2 text-sm font-semibold text-white"
              >
                Показать все модели
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {meta.showInstallment && <InstallmentCalculator />}
      {meta.showInstallation && <InstallationTable />}
      <CallbackInlineBanner />
      <DeliverySection />
      <FaqSection />
    </>
  );
}
