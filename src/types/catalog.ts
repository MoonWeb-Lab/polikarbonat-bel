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
  fullDescription: string;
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
  leadSettings?: {
    email: string;
    web3formsKey?: string;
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
