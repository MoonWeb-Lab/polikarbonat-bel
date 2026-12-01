import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarClock, CheckCircle2, Layers, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { REVEAL_VIEWPORT, SPRING_SNAPPY } from '../lib/motion';
import { CallbackInlineBanner } from '../components/CallbackInlineBanner';
import { DeliverySection } from '../components/DeliverySection';
import { FaqSection } from '../components/FaqSection';
import { InstallationTable } from '../components/InstallationTable';
import { InstallmentCalculator } from '../components/InstallmentCalculator';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { assetUrl } from '../utils/assetUrl';

const CATEGORY_CARDS = [
  {
    to: '/teplicy',
    title: 'Теплицы из поликарбоната',
    desc: '6 моделей с шагом дуг 1 м и 0,67 м, ширина от 3 до 4 м.',
    price: 'от 600 руб.',
    image: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
    span: 'lg:col-span-2',
  },
  {
    to: '/polikarbonat',
    title: 'Сотовый поликарбонат',
    desc: 'Белорусский лист от 4 до 10 мм в 9 цветах с УФ-защитой.',
    price: 'от 90 руб.',
    image: '/images/products/201020113612-polikarbonat-sotovii-master-4-6-8-1.png',
    span: '',
  },
  {
    to: '/karkasy',
    title: 'Каркасы и дуги',
    desc: 'Оцинкованная труба 20x20 и 40x20 мм, цельногнутые дуги и перемычки.',
    price: 'от 10 руб.',
    image: '/images/products/718168362722-karkas-teplitsi-34m-4020mm-shag-067.jpg',
    span: '',
  },
  {
    to: '/monolit',
    title: 'Монолитный поликарбонат',
    desc: 'Профилированные листы Greca, Sinus, МП-20 и Сэлмакс для кровли и навесов.',
    price: 'от 55 руб.',
    image: '/images/products/815013954832-profilirovannii-monolitnii-polikarb.jpg',
    span: '',
  },
  {
    to: '/besedki',
    title: 'Садовые беседки',
    desc: '13 моделей на оцинкованном каркасе со скамейками и крышей из поликарбоната.',
    price: 'от 570 руб.',
    image: '/images/products/434847825412-besedka-pion-prostor.jpg',
    span: 'lg:col-span-2',
  },
  {
    to: '/komplektuyushchie',
    title: 'Комплектующие для монтажа',
    desc: 'Соединительные и торцевые профили, термошайбы, ленты и саморезы.',
    price: '15 позиций',
    image: '/images/accessories/acc-1.jpg',
    span: '',
  },
];

const BENEFITS = [
  {
    icon: Truck,
    title: 'Бесплатная доставка по РБ',
    text: 'Привозим теплицы, каркасы и беседки прямо на ваш участок в любой регион страны.',
  },
  {
    icon: ShieldCheck,
    title: 'Оплата после проверки',
    text: 'Осматриваете трубы, поликарбонат и фурнитуру на месте и только потом оплачиваете.',
  },
  {
    icon: CalendarClock,
    title: 'Рассрочка 0% на 3 месяца',
    text: '50% при получении и по 25% в следующие два месяца без банков, справок и переплат.',
  },
  {
    icon: Layers,
    title: 'Двойная оцинковка каркаса',
    text: 'Цельногнутые дуги из трубы 20x20 и 40x20 мм защищены от коррозии снаружи и внутри.',
  },
];

const HERO_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const HERO_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: SPRING_SNAPPY },
};

export function HomePage() {
  const { catalog, openOrderModal } = useCatalog();
  const reduceMotion = useReducedMotion();

  const greenhouses = catalog?.products.filter((p) => p.category === 'greenhouses') ?? [];

  return (
    <>
      <SeoHead
        title="Теплицы из поликарбоната, сотовый и монолитный поликарбонат, беседки — поликарбонат.бел"
        description="Купить теплицы с двойной оцинковкой от 600 руб., сотовый и монолитный поликарбонат, каркасы, беседки и комплектующие. Бесплатная доставка по Беларуси и рассрочка 0% на 3 месяца."
        canonicalPath="/"
      />

      <section className="relative overflow-hidden bg-white pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              variants={reduceMotion ? undefined : HERO_CONTAINER}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              className="lg:col-span-6"
            >
              <motion.span
                variants={reduceMotion ? undefined : HERO_ITEM}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF5E1] px-3 py-1 text-xs font-semibold text-[#1F6E3D]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Прямые поставки по Беларуси · Могилев, ул. Островского, 64
              </motion.span>
              <motion.h1
                variants={reduceMotion ? undefined : HERO_ITEM}
                className="font-display mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-[#111813] sm:text-5xl"
              >
                Теплицы и поликарбонат с доставкой на участок
              </motion.h1>
              <motion.p
                variants={reduceMotion ? undefined : HERO_ITEM}
                className="mt-4 max-w-xl text-base leading-relaxed text-[#435247] sm:text-lg"
              >
                Оцинкованные теплицы от 600 руб., белорусский поликарбонат с УФ-защитой, беседки и комплектующие. Привозим бесплатно, оплата при получении или в рассрочку 0% на 3 месяца.
              </motion.p>

              <motion.div
                variants={reduceMotion ? undefined : HERO_ITEM}
                className="mt-6 flex flex-wrap gap-3"
              >
                <motion.a
                  whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  href="#featured-greenhouses"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D95B16] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#B9480C]"
                >
                  <span>Выбрать теплицу</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.a>
                <motion.a
                  whileHover={reduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  href="#rassrochka"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#1F6E3D] bg-[#EAF5E1] px-5 py-3.5 text-sm font-semibold text-[#1F6E3D] transition-colors hover:bg-[#1F6E3D] hover:text-white"
                >
                  <span>Рассрочка 0% (50/25/25)</span>
                </motion.a>
              </motion.div>

              <motion.div
                variants={reduceMotion ? undefined : HERO_ITEM}
                className="mt-7 grid grid-cols-2 gap-4 border-t border-[#EEF2EA] pt-5 sm:grid-cols-3"
              >
                <div>
                  <p className="font-display text-xl font-extrabold text-[#111813] tabular-nums">
                    от 600 руб.
                  </p>
                  <p className="text-xs text-[#6C7B70]">Теплицы 4–10 метров</p>
                </div>
                <div>
                  <p className="font-display text-xl font-extrabold text-[#111813] tabular-nums">
                    0% / 3 мес.
                  </p>
                  <p className="text-xs text-[#6C7B70]">Рассрочка без банка</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="font-display text-xl font-extrabold text-[#1F6E3D]">Бесплатно</p>
                  <p className="text-xs text-[#6C7B70]">Доставка по всей РБ</p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRING_SNAPPY}
              className="lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-3xl border border-[#DCE4D5] bg-[#EEF2EA] shadow-lg">
                <img
                  src={assetUrl('/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg')}
                  alt="Арочная теплица из сотового поликарбоната на участке"
                  width={1200}
                  height={900}
                  fetchPriority="high"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-md backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1F6E3D]" aria-hidden="true" />
                    <div>
                      <p className="font-display text-sm font-bold text-[#111813]">
                        Оплата при получении или рассрочка 0%
                      </p>
                      <p className="text-xs text-[#435247]">50% при доставке, остаток за 2 месяца без банка</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      openOrderModal({
                        productTitle: 'Консультация по выбору теплицы',
                        variantLabel: 'Бесплатный подбор под участок',
                        price: null,
                        isInstallment: false,
                      })
                    }
                    className="cursor-pointer rounded-xl bg-[#1F6E3D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#16532D]"
                  >
                    Подобрать модель
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b, i) => {
              const Icon = b.icon;
              return (
                <motion.div
                  key={b.title}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={REVEAL_VIEWPORT}
                  transition={{ ...SPRING_SNAPPY, delay: reduceMotion ? 0 : i * 0.05 }}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  className="rounded-2xl border border-[#E0E6DA] bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF5E1] text-[#1F6E3D]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-display mt-3.5 text-base font-bold text-[#111813]">
                    {b.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#435247]">{b.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-[#111813]">
                Разделы каталога
              </h2>
              <p className="mt-1.5 text-sm text-[#435247]">
                Все 6 направлений: от готовых теплиц и беседок до профилей и крепежа.
              </p>
            </div>
            <Link
              to="/teplicy"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F6E3D] hover:underline"
            >
              <span>Перейти в полный каталог теплиц</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((cat, i) => (
              <motion.div
                key={cat.to}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{ ...SPRING_SNAPPY, delay: reduceMotion ? 0 : i * 0.04 }}
                className={cat.span}
              >
                <Link
                  to={cat.to}
                  className="group relative flex min-h-[210px] h-full flex-col justify-end overflow-hidden rounded-2xl border border-[#DCE4D5] bg-[#132018] p-6 text-white shadow-xs transition-transform duration-200 hover:-translate-y-1"
                >
                  <img
                    src={assetUrl(cat.image)}
                    alt={cat.title}
                    width={800}
                    height={500}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111813]/92 via-[#111813]/50 to-transparent" />
                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-lg bg-[#1F6E3D] px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums">
                        {cat.price}
                      </span>
                      <h3 className="font-display mt-2 text-xl font-bold">{cat.title}</h3>
                      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#D8E2DA] sm:text-sm">
                        {cat.desc}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors group-hover:bg-[#D95B16]">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="featured-greenhouses" className="scroll-mt-24 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-[#111813]">
                Популярные теплицы из поликарбоната
              </h2>
              <p className="mt-1.5 text-sm text-[#435247]">
                Выбирайте длину 4, 6, 8 или 10 м прямо на карточке, цена пересчитывается сразу.
              </p>
            </div>
            <Link
              to="/teplicy"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F6E3D] hover:underline"
            >
              <span>Смотреть со сборкой и условиями</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {greenhouses.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <InstallmentCalculator />
      <InstallationTable />
      <DeliverySection />
      <CallbackInlineBanner />
      <FaqSection />
    </>
  );
}
