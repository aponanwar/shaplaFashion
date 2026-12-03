// app/(store)/products/[slug]/page.tsx
// Server component: queries MongoDB first (auto-seeding if empty), falling back to default catalog.

import connectDB from '@/lib/db';
import Product from '@/models/Product';
import { ensureDatabaseSeeded } from '@/lib/seedService';
import { getDefaultProducts, getDefaultCategories } from '@/lib/defaultData';
import ProductDetailClient, { ProductDetailData } from '@/components/product/ProductDetailClient';

export const revalidate = 60;

async function getProductBySlug(slug: string): Promise<ProductDetailData> {
  try {
    await connectDB();
    await ensureDatabaseSeeded();

    const doc: any = await Product.findOne({ slug, isActive: true })
      .populate('category', 'name slug')
      .lean();

    if (doc) {
      return {
        id: String(doc._id),
        name: doc.name,
        slug: doc.slug,
        price: doc.price,
        discountPrice: doc.discountPrice,
        category: doc.category?.name || 'Clothes & Crafts',
        categorySlug: doc.category?.slug || 'clothes',
        stock: doc.stock ?? 10,
        sku: doc.sku || `SKU-${slug.slice(0, 6).toUpperCase()}`,
        rating: doc.rating ?? 4.8,
        reviewCount: doc.reviewCount ?? 12,
        images: (doc.images || []).map((img: any) => (typeof img === 'string' ? img : img.url)),
        sizes: doc.sizes?.length ? doc.sizes : ['Standard'],
        colors: doc.colors?.length ? doc.colors : ['Natural'],
        shortDescription: doc.shortDescription || doc.description?.slice(0, 150) || '',
        description: doc.description || '',
      };
    }
  } catch (err) {
    console.warn('[ProductDetailPage] MongoDB fetch fallback to defaults:', err);
  }

  const defaultProducts = getDefaultProducts();
  const defaultCategories = getDefaultCategories();
  const matched = defaultProducts.find((p) => p.slug === slug);

  if (matched) {
    const cat = defaultCategories.find((c) => c.slug === matched.categorySlug);
    return {
      id: `def-${matched.sku}`,
      name: matched.name,
      slug: matched.slug,
      price: matched.price,
      discountPrice: matched.discountPrice,
      category: cat?.name || 'Clothes & Crafts',
      categorySlug: matched.categorySlug,
      stock: matched.stock,
      sku: matched.sku,
      rating: matched.rating,
      reviewCount: matched.reviewCount,
      images: matched.images.map((i) => i.url),
      sizes: matched.sizes,
      colors: matched.colors,
      shortDescription: matched.shortDescription || matched.description.slice(0, 150),
      description: matched.description,
    };
  }

  return {
    id: `fallback-${slug}`,
    name: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    slug,
    price: 1800,
    discountPrice: 1450,
    category: 'Clothes & Crafts',
    categorySlug: 'sarees',
    stock: 15,
    sku: `SKU-${slug.slice(0, 6).toUpperCase()}`,
    rating: 4.8,
    reviewCount: 16,
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=90',
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=90',
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Maroon', 'Beige', 'Black'],
    shortDescription:
      'Handcrafted authentic Bangladeshi garment designed with premium materials and traditional artisan techniques.',
    description:
      'Experience the heritage of Bangladeshi fashion with our artisanal creations. Breathable fabric, tailored comfort, and durable craftsmanship.',
  };
}

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  return <ProductDetailClient product={product} />;
}
