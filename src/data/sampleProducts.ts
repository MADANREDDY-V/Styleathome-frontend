import type { Product } from '../types';

/** Fallback catalogue when API is empty or unreachable (development / demos). */
export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 9001,
    name: 'Slim Fit Oxford Shirt',
    description: 'Breathable cotton oxford with a refined collar.',
    price: 1299,
    mrp: 2299,
    rating: 4.6,
    reviewCount: 342,
    imageUrl:
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80',
    category: 'Men',
    subCategory: 'Shirt',
    badge: 'new',
  },
  {
    id: 9002,
    name: 'Tapered Dark Denim',
    description: 'Stretch denim with a modern tapered leg.',
    price: 1899,
    mrp: 2799,
    rating: 4.4,
    reviewCount: 891,
    imageUrl:
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80',
    category: 'Men',
    subCategory: 'Jeans',
    badge: 'trending',
  },
  {
    id: 9003,
    name: 'Linen Summer Kurta',
    description: 'Lightweight linen blend for everyday comfort.',
    price: 1599,
    mrp: 2499,
    rating: 4.5,
    reviewCount: 156,
    imageUrl:
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=80',
    category: 'Men',
    subCategory: 'Kurta',
    badge: null,
  },
  {
    id: 9004,
    name: 'Wool Blend Blazer',
    description: 'Structured silhouette for work or evenings out.',
    price: 4999,
    mrp: 7999,
    rating: 4.7,
    reviewCount: 67,
    imageUrl:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80',
    category: 'Men',
    subCategory: 'Blazer',
    badge: 'trending',
  },
  {
    id: 9101,
    name: 'Silk Drape Saree',
    description: 'Hand-finished pleats with subtle sheen.',
    price: 4599,
    mrp: 6999,
    rating: 4.8,
    reviewCount: 412,
    imageUrl:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    category: 'Women',
    subCategory: 'Saree',
    badge: 'new',
  },
  {
    id: 9102,
    name: 'Floral Midi Dress',
    description: 'Soft viscose with a flattering waist seam.',
    price: 2199,
    mrp: 3499,
    rating: 4.5,
    reviewCount: 523,
    imageUrl:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80',
    category: 'Women',
    subCategory: 'Dress',
    badge: 'trending',
  },
  {
    id: 9103,
    name: 'High-Rise Skinny Jeans',
    description: 'Power stretch with recovery for all-day wear.',
    price: 1799,
    mrp: 2599,
    rating: 4.3,
    reviewCount: 1204,
    imageUrl:
      'https://images.unsplash.com/photo-1541099649105-f69ad21fb324?w=800&auto=format&fit=crop&q=80',
    category: 'Women',
    subCategory: 'Jeans',
    badge: null,
  },
  {
    id: 9104,
    name: 'Embroidered Lehenga Set',
    description: 'Statement occasion wear with intricate threadwork.',
    price: 12999,
    mrp: 18999,
    rating: 4.9,
    reviewCount: 88,
    imageUrl:
      'https://images.unsplash.com/photo-1583391733953-6c78269977e9?w=800&auto=format&fit=crop&q=80',
    category: 'Women',
    subCategory: 'Lehenga',
    badge: 'new',
  },
];

export function getSampleProductsByCategory(section: 'Men' | 'Women'): Product[] {
  return SAMPLE_PRODUCTS.filter((p) => p.category === section);
}
