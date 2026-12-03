// lib/defaultData.ts — Centralized high-resolution default data & category-wise image mapping
import defaultSeedJson from '@/data/default-seed.json';

export interface DefaultCategory {
  name: string;
  slug: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
}

export interface DefaultProduct {
  name: string;
  slug: string;
  categorySlug: string;
  description: string;
  shortDescription?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku: string;
  sizes: string[];
  colors: string[];
  tags: string[];
  isFeatured: boolean;
  isNewArrival: boolean;
  isOnSale: boolean;
  isActive?: boolean;
  rating: number;
  reviewCount: number;
  images: { url: string; publicId: string; alt?: string }[];
}

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=90',
  panjabi: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1200&q=90',
  kurti: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=90',
  'salwar-kameez': 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=90',
  dresses: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=90',
  dress: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1200&q=90',
  'jute-crafts': 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=90',
  'jute-bags': 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=90',
  'wall-art': 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=90',
  pottery: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=90',
  'nakshi-kantha': 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=90',
  kantha: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=90',
  'bamboo-crafts': 'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=1200&q=90',
  bamboo: 'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=1200&q=90',
};

export const CATEGORY_EMOJI_MAP: Record<string, string> = {
  sarees: '🥻',
  panjabi: '👔',
  kurti: '👗',
  'salwar-kameez': '👘',
  dresses: '👗',
  'jute-crafts': '🧺',
  'wall-art': '🎨',
  pottery: '🏺',
  'nakshi-kantha': '🪡',
  'bamboo-crafts': '🎋',
};

const GENERIC_SAREE_IMAGE_FRAGMENT = 'photo-1610030469983-98e550d6193c';

export function getCategoryDefaultImage(slug?: string, name?: string): string {
  const key = (slug || '').toLowerCase().trim();
  if (key && CATEGORY_IMAGE_MAP[key]) {
    return CATEGORY_IMAGE_MAP[key];
  }

  const lowerName = (name || '').toLowerCase();
  if (lowerName.includes('saree')) return CATEGORY_IMAGE_MAP.sarees;
  if (lowerName.includes('panjabi')) return CATEGORY_IMAGE_MAP.panjabi;
  if (lowerName.includes('kurti')) return CATEGORY_IMAGE_MAP.kurti;
  if (lowerName.includes('salwar')) return CATEGORY_IMAGE_MAP['salwar-kameez'];
  if (lowerName.includes('jute')) return CATEGORY_IMAGE_MAP['jute-crafts'];
  if (lowerName.includes('wall') || lowerName.includes('art')) return CATEGORY_IMAGE_MAP['wall-art'];
  if (lowerName.includes('pottery') || lowerName.includes('clay')) return CATEGORY_IMAGE_MAP.pottery;
  if (lowerName.includes('kantha')) return CATEGORY_IMAGE_MAP['nakshi-kantha'];
  if (lowerName.includes('bamboo')) return CATEGORY_IMAGE_MAP['bamboo-crafts'];
  if (lowerName.includes('dress')) return CATEGORY_IMAGE_MAP.dresses;

  return CATEGORY_IMAGE_MAP.sarees;
}

export function resolveCategoryImage(existingImage: string | undefined, slug?: string, name?: string): string {
  const cleanSlug = (slug || '').toLowerCase().trim();
  const isNonSaree = cleanSlug && cleanSlug !== 'sarees' && !(name || '').toLowerCase().includes('saree');
  // If a non-saree category accidentally received the generic saree fallback earlier, replace with category-wise image
  if (!existingImage || (isNonSaree && existingImage.includes(GENERIC_SAREE_IMAGE_FRAGMENT))) {
    return getCategoryDefaultImage(slug, name);
  }
  return existingImage;
}

export function getCategoryEmoji(slug?: string, name?: string): string {
  const key = (slug || '').toLowerCase().trim();
  if (key && CATEGORY_EMOJI_MAP[key]) return CATEGORY_EMOJI_MAP[key];
  const lower = (name || '').toLowerCase();
  if (lower.includes('panjabi')) return '👔';
  if (lower.includes('kurti')) return '👗';
  if (lower.includes('salwar')) return '👘';
  if (lower.includes('jute')) return '🧺';
  if (lower.includes('pottery') || lower.includes('clay')) return '🏺';
  if (lower.includes('kantha')) return '🪡';
  if (lower.includes('bamboo')) return '🎋';
  if (lower.includes('art')) return '🎨';
  return '🌸';
}

export function getDefaultCategories(): DefaultCategory[] {
  return defaultSeedJson.categories as DefaultCategory[];
}

export function getDefaultProducts(): DefaultProduct[] {
  return defaultSeedJson.products as DefaultProduct[];
}
