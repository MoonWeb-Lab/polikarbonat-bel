export type CategoryId = string;

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  oldPrice?: number;
  sublabel?: string;
}

export interface ProductItem {
  id: string;
  category: CategoryId;
  title: string;
  badge?: string;
  image: string;
  description: string;
  fullDescription: string;
  specs: ProductSpec[];
  variants: ProductVariant[];
  optionLabel: string;
  colors?: string[];
  installmentAvailable?: boolean;
  visible?: boolean;
}

export interface AccessoryItem {
  id: string;
  title: string;
  image: string;
  price: number | null;
  note: string;
  visible?: boolean;
}

export interface CategoryMeta {
  id: string;
  path: string;
  navLabel: string;
  title: string;
  cardDesc: string;
  priceLabel: string;
  subtitle: string;
  image: string;
  spanWide?: boolean;
  visible: boolean;
  showInstallment?: boolean;
  showInstallation?: boolean;
}

export interface HeroConfig {
  badgeText: string;
  title: string;
  subtitle: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  heroImage: string;
  overlayTitle: string;
  overlaySubtitle: string;
  overlayButtonText: string;
  stats: Array<{ value: string; label: string }>;
}

export interface BenefitItem {
  title: string;
  text: string;
}

export interface InstallmentConfig {
  badgeText: string;
  title: string;
  subtitle: string;
  step1Title: string;
  step1Text: string;
  step2Title: string;
  step2Text: string;
  step3Title: string;
  step3Text: string;
}

export interface DeliveryConfig {
  badgeText: string;
  title: string;
  subtitle: string;
  card1Title: string;
  card1Text: string;
  card2Title: string;
  card2Text: string;
}

export interface NavLinkItem {
  label: string;
  to: string;
  visible: boolean;
}

export interface HeaderConfig {
  topBadgeText: string;
  topScheduleText: string;
  navLinks: NavLinkItem[];
}

export interface FooterConfig {
  aboutText: string;
  copyrightText: string;
  deliveryNote: string;
}

export interface SeoConfig {
  homeTitle: string;
  homeDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
}

export interface CatalogData {
  updatedAt: string;
  leadSettings?: {
    email: string;
  };
  company: {
    brandName: string;
    phones: string[];
    workingHours: string;
    address: string;
    unp: string;
    iban: string;
    bankName: string;
    bic: string;
    viberUrl: string;
    viberPhone: string;
    instagramUrl: string;
    tiktokUrl: string;
    legalNameHint: string;
  };
  categories?: CategoryMeta[];
  hero?: HeroConfig;
  benefits?: BenefitItem[];
  installment?: InstallmentConfig;
  delivery?: DeliveryConfig;
  header?: HeaderConfig;
  footer?: FooterConfig;
  seo?: SeoConfig;
  products: ProductItem[];
  accessories: AccessoryItem[];
}

export interface OrderDraft {
  productTitle: string;
  variantLabel: string;
  price: number | null;
  color?: string;
  isInstallment: boolean;
}

export interface OrderCartItem {
  key: string;
  productId: string;
  productTitle: string;
  variantLabel: string;
  color?: string;
  price: number | null;
  image: string;
  quantity: number;
}
