import type {
  BenefitItem,
  CatalogData,
  CategoryMeta,
  DeliveryConfig,
  FooterConfig,
  HeaderConfig,
  HeroConfig,
  InstallmentConfig,
  SeoConfig,
} from '../types/catalog';

export const DEFAULT_CATEGORIES: CategoryMeta[] = [
  {
    id: 'greenhouses',
    path: '/teplicy',
    navLabel: 'Теплицы',
    title: 'Теплицы из поликарбоната',
    cardDesc: '6 моделей с шагом дуг 1 м и 0,67 м, ширина от 3 до 4 м.',
    priceLabel: 'от 600 руб.',
    subtitle:
      'Цельногнутые дуги с двойной оцинковкой, две двери и две форточки уже в комплекте. Выберите длину на карточке и посмотрите платеж по рассрочке.',
    image: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
    spanWide: true,
    visible: true,
    showInstallment: true,
    showInstallation: true,
  },
  {
    id: 'polycarbonate',
    path: '/polikarbonat',
    navLabel: 'Сотовый поликарбонат',
    title: 'Сотовый поликарбонат от 4 до 10 мм',
    cardDesc: 'Белорусский лист от 4 до 10 мм в 12 цветах с УФ-защитой.',
    priceLabel: 'от 90 руб.',
    subtitle:
      'Стандартный лист 2,10 x 6 м (под заказ привозим 2,10 x 12 м). Выбирайте толщину и цвет листа прямо на карточке.',
    image: '/images/products/201020113612-polikarbonat-sotovii-master-4-6-8-1.png',
    visible: true,
  },
  {
    id: 'frames',
    path: '/karkasy',
    navLabel: 'Каркасы и дуги',
    title: 'Каркасы теплиц, дуги и перемычки',
    cardDesc: 'Оцинкованная труба 20x20 и 40x20 мм, цельногнутые дуги и перемычки.',
    priceLabel: 'от 10 руб.',
    subtitle:
      'Двойная оцинковка, шаг дуг 0,67 м. Удобно, если листы поликарбоната у вас уже есть или нужно усилить существующую теплицу.',
    image: '/images/products/718168362722-karkas-teplitsi-34m-4020mm-shag-067.jpg',
    visible: true,
    showInstallment: true,
  },
  {
    id: 'monolit',
    path: '/monolit',
    navLabel: 'Монолитный',
    title: 'Профилированный монолитный поликарбонат',
    cardDesc: 'Профилированные листы Greca, Sinus, МП-20 и Сэлмакс для кровли и навесов.',
    priceLabel: 'от 55 руб.',
    subtitle:
      'Волна Sinus, трапеция Greca, профиль МП-20 и усиленные белорусские листы Сэлмакс Групп ПК. Бесплатная доставка по РБ от 5 листов.',
    image: '/images/products/815013954832-profilirovannii-monolitnii-polikarb.jpg',
    visible: true,
  },
  {
    id: 'besedki',
    path: '/besedki',
    navLabel: 'Беседки',
    title: 'Садовые беседки из поликарбоната',
    cardDesc: '13 моделей на оцинкованном каркасе со скамейками и крышей из поликарбоната.',
    priceLabel: 'от 570 руб.',
    subtitle:
      'Оцинкованная сварная труба 40x20x1,2 мм (болтовая сборка), шлифованная сухая обрезная доска и крыша из сотового поликарбоната 4–10 мм. Вместимость от 8 до 12 человек.',
    image: '/images/products/434847825412-besedka-pion-prostor.jpg',
    spanWide: true,
    visible: true,
    showInstallment: true,
    showInstallation: true,
  },
];

export const DEFAULT_HERO: HeroConfig = {
  badgeText: 'Прямые поставки по РБ · Могилев, ул. Островского, 64',
  title: 'Теплицы и поликарбонат с доставкой на участок',
  subtitle:
    'Оцинкованные теплицы от 600 руб., белорусский поликарбонат с УФ-защитой, беседки и комплектующие. Привозим бесплатно, оплата после доставки на адрес или в рассрочку 0% на 3 месяца.',
  primaryCtaText: 'Выбрать теплицу',
  secondaryCtaText: 'Рассрочка 0% (50/25/25)',
  heroImage: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
  overlayTitle: 'Оплата после доставки на адрес или рассрочка 0%',
  overlaySubtitle: '50% при доставке, остаток за 2 месяца без банка',
  overlayButtonText: 'Подобрать модель',
  stats: [
    { value: 'от 600 руб.', label: 'Теплицы 4–10 метров' },
    { value: '0% / 3 мес.', label: 'Рассрочка без банка' },
    { value: 'Бесплатно', label: 'Доставка в 4 области' },
  ],
};

export const DEFAULT_BENEFITS: BenefitItem[] = [
  {
    title: 'Бесплатная доставка по 4 областям',
    text: 'Привозим теплицы, каркасы и беседки по Могилевской, Минской, Гомельской и Витебской областям.',
  },
  {
    title: 'Оплата после доставки на адрес',
    text: 'Осматриваете трубы, поликарбонат и фурнитуру на месте и только потом оплачиваете.',
  },
  {
    title: 'Рассрочка 0% на 3 месяца',
    text: '50% при получении и по 25% в следующие два месяца без банков, справок и переплат.',
  },
  {
    title: 'Двойная оцинковка каркаса',
    text: 'Цельногнутые дуги из трубы 20x20 и 40x20 мм защищены от коррозии снаружи и внутри.',
  },
];

export const DEFAULT_INSTALLMENT: InstallmentConfig = {
  badgeText: 'Без банка и переплат',
  title: 'Рассрочка 0% на 3 месяца от продавца',
  subtitle:
    'Выберите модель ниже и сразу посмотрите точный график платежей в белорусских рублях.',
  step1Title: '1-й месяц: 50%',
  step1Text:
    'Оплачиваете половину стоимости при получении теплицы и проверке комплектности на участке.',
  step2Title: '2-й месяц: 25%',
  step2Text:
    'Через 30 дней вносите вторую часть без визита в банк, справок о доходах и скрытых комиссий.',
  step3Title: '3-й месяц: 25%',
  step3Text: 'Последний платеж через 60 дней. Переплата за весь срок составляет ровно 0 рублей.',
};

export const DEFAULT_DELIVERY: DeliveryConfig = {
  badgeText: 'Доставка и оплата',
  title: 'Бесплатная доставка по 4 областям',
  subtitle:
    'Привозим теплицы, каркасы и беседки по Могилевской, Минской, Гомельской и Витебской областям. Монолитный профилированный поликарбонат доставляем бесплатно при заказе от 5 листов.',
  card1Title: 'Оплата после доставки на адрес',
  card1Text:
    'Сначала осматриваете каркас, поликарбонат и комплектацию фурнитуры, и только потом рассчитываетесь на месте.',
  card2Title: 'Рассрочка 0% на 3 месяца без банка',
  card2Text:
    '50% при получении на участке, еще 25% во второй месяц и оставшиеся 25% в третий месяц без справок о доходах.',
};

export const DEFAULT_HEADER: HeaderConfig = {
  topBadgeText: 'Доставка по 4 областям РБ',
  topScheduleText: 'Могилев, ул. Островского, 64 · с 9:00 до 21:00 ежедневно',
  navLinks: [
    { to: '/teplicy', label: 'Теплицы', visible: true },
    { to: '/karkasy', label: 'Каркасы и дуги', visible: true },
    { to: '/polikarbonat', label: 'Поликарбонат', visible: true },
    { to: '/monolit', label: 'Монолитный', visible: true },
    { to: '/besedki', label: 'Беседки', visible: true },
    { to: '/komplektuyushchie', label: 'Комплектующие', visible: true },
    { to: '/rassrochka', label: 'Рассрочка 0%', visible: true },
  ],
};

export const DEFAULT_FOOTER: FooterConfig = {
  aboutText:
    'Теплицы из поликарбоната, сотовый и монолитный поликарбонат, каркасы и садовые беседки с доставкой по Могилевской, Минской, Гомельской и Витебской областям.',
  copyrightText: 'поликарбонат.бел. Оплата после доставки на адрес.',
  deliveryNote: 'Бесплатная доставка по Могилевской, Минской, Гомельской и Витебской областям.',
};

export const DEFAULT_SEO: SeoConfig = {
  homeTitle: 'Теплицы из поликарбоната, сотовый и монолитный поликарбонат, беседки — поликарбонат.бел',
  homeDescription:
    'Купить теплицы с двойной оцинковкой от 600 руб., сотовый и монолитный поликарбонат, каркасы, беседки и комплектующие. Бесплатная доставка по Беларуси и рассрочка 0% на 3 месяца.',
  keywords:
    'теплицы из поликарбоната беларусь, купить теплицу могилев, сотовый поликарбонат, монолитный поликарбонат, каркасы теплиц, садовые беседки',
  ogTitle: 'Теплицы из поликарбоната с доставкой по Беларуси — поликарбонат.бел',
  ogDescription:
    'Теплицы от 600 руб. с двойной оцинковкой, сотовый поликарбонат, каркасы и беседки. Рассрочка 0% на 3 месяца без банка.',
  ogImage: '/images/products/691672157322-teplitsa-iz-polikarbonata-dachnaya-.jpg',
};

export function mergeCatalogWithDefaults(raw: Partial<CatalogData>): CatalogData {
  return {
    updatedAt: raw.updatedAt ?? new Date().toISOString().slice(0, 10),
    leadSettings: {
      email: raw.leadSettings?.email || 'vladgaluhin260@gmail.com',
    },
    company: {
      brandName: raw.company?.brandName || 'поликарбонат.бел',
      phones: raw.company?.phones?.length
        ? raw.company.phones
        : ['+375 (29) 846-65-65', '+375 (25) 905-72-18', '+375 (29) 673-25-02', '+375 (29) 160-68-46'],
      workingHours: raw.company?.workingHours || 'с 9:00 до 21:00 ежедневно',
      address: raw.company?.address || 'г. Могилев, ул. Островского, 64',
      unp: raw.company?.unp || '791383026',
      iban: raw.company?.iban || 'BY77ALFA30132G51780010270000',
      bankName: raw.company?.bankName || 'ЗАО «Альфа-Банк»',
      bic: raw.company?.bic || 'ALFABY2X',
      viberUrl: raw.company?.viberUrl || 'viber://chat?number=%2B375298466565',
      viberPhone: raw.company?.viberPhone || '+375 (29) 846-65-65',
      instagramUrl: raw.company?.instagramUrl || 'https://www.instagram.com/borikov.nikolay',
      tiktokUrl: raw.company?.tiktokUrl || 'https://www.tiktok.com/@borikovnikolai',
      legalNameHint: raw.company?.legalNameHint || 'Реквизиты: УНП 791383026',
    },
    categories: raw.categories?.length ? raw.categories : DEFAULT_CATEGORIES,
    hero: { ...DEFAULT_HERO, ...(raw.hero ?? {}) },
    benefits: raw.benefits?.length ? raw.benefits : DEFAULT_BENEFITS,
    installment: { ...DEFAULT_INSTALLMENT, ...(raw.installment ?? {}) },
    delivery: { ...DEFAULT_DELIVERY, ...(raw.delivery ?? {}) },
    header: {
      topBadgeText: raw.header?.topBadgeText ?? DEFAULT_HEADER.topBadgeText,
      topScheduleText: raw.header?.topScheduleText ?? DEFAULT_HEADER.topScheduleText,
      navLinks: raw.header?.navLinks?.length ? raw.header.navLinks : DEFAULT_HEADER.navLinks,
    },
    footer: { ...DEFAULT_FOOTER, ...(raw.footer ?? {}) },
    seo: { ...DEFAULT_SEO, ...(raw.seo ?? {}) },
    products: (raw.products ?? []).map((p) => ({
      ...p,
      visible: p.visible ?? true,
    })),
    accessories: (raw.accessories ?? []).map((a) => ({
      ...a,
      visible: a.visible ?? true,
    })),
  };
}
