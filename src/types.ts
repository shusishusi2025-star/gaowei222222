export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  colors?: string[]; // Array of hex codes or color names
  stock: number;
  category: string;
  status: 'Active' | 'Draft' | 'Archived';
  description: string;
  imageUrl?: string;
  images?: string[]; // Array of images for detail view carousel
  salesCount: number;
  barcode?: string;
  sku?: string;
  rating?: number;
  reviewCount?: number;
  isGiftCard?: boolean;
  keyFeatures?: string[];
  vipPrice?: number;
  wholesalePrice?: number;
  priceList?: {
    retail: number;
    vip: number;
    wholesale: number;
  };
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  status: 'Pending' | 'Paid' | 'Shipped' | 'Delivered' | 'Refunded' | 'Cancelled';
  date: string;
  itemsList: { name: string; qty: number; price: number }[];
}

export interface DraftOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  status: 'Draft' | 'Completed';
  date: string;
  itemsList: { name: string; qty: number; price: number }[];
}

export interface AbandonedCheckout {
  id: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  amount: number;
  date: string;
  itemsList: { name: string; qty: number; price: number }[];
  recovered: boolean;
  recoveryEmailSent: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalSpent: number;
  ordersCount: number;
  country: string;
  avatarColor: string;
}

export interface Campaign {
  id: string;
  code: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  status: 'Active' | 'Expired';
  useCount: number;
}

export interface StoreSettings {
  name: string;
  currency: string;
  supportEmail: string;
  taxRate: number;
  language: string;
  themeColor: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
