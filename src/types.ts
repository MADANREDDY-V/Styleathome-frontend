export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  rating: number;
  imageUrl: string;
  /** Broad section, e.g. Men / Women */
  category: string;
  /** Garment type shown on cards: shirt, saree, jeans, etc. */
  type?: string;
  /** Backward-compatible alias used by the current UI */
  subCategory?: string;
  /** Max retail price for strikethrough & discount % */
  mrp?: number;
  badge?: 'new' | 'trending' | null;
  reviewCount?: number;
}

export interface ServiceOffering {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface OrderItem {
  id: number;
  product: Product;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: number;
  orderItems: OrderItem[];
  orderDate: string;
  totalAmount: number;
  status: string;
}

export interface Booking {
  id: number;
  serviceOffering?: ServiceOffering;
  relatedProduct?: Product;
  sessionDate: string;
  startTime: string;
  sessionType: 'ONLINE' | 'OFFLINE';
  status: string;
}
