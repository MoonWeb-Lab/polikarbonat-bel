export type CategoryId =
  | 'greenhouses'
  | 'frames'
  | 'polycarbonate'
  | 'monolit'
  | 'besedki';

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
  specs: Array<{ label: string; value: string }>;
  variants: ProductVariant[];
  optionLabel: string;
  colors?: string[];
  installmentAvailable?: boolean;
}

export interface AccessoryItem {
  id: string;
  title: string;
  image: string;
  price: number | null;
  note: string;
}

export interface CatalogData {
  updatedAt: string;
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
    instagramUrl: string;
    tiktokUrl: string;
    legalNameHint: string;
  };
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
