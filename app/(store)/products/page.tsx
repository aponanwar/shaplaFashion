// app/(store)/products/page.tsx
// Server component — queries MongoDB first (auto-seeding if empty), falling back gracefully to defaults.

import { Suspense } from 'react';
import type { Metadata } from 'next';
import ProductGrid from '@/components/product/ProductGrid';
import ProductFilters from '@/components/product/ProductFilters';
import ProductListSkeleton from '@/components/skeletons/ProductListSkeleton';
import SortDropdown from '@/components/product/SortDropdown';
import Pagination from '@/components/product/Pagination';
import MobileFilterButton from '@/components/product/MobileFilterButton';
import connectDB from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import { ensureDatabaseSeeded } from '@/lib/seedService';
import { getDefaultCategories, getDefaultProducts } from '@/lib/defaultData';

export const metadata: Metadata = {
  title: 'Shop All Products',
  description:
    'Browse our collection of authentic Bangladeshi handloom sarees, panjabi, kurtis, and homemade crafts.',
};

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: {
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sizes?: string;
    sort?: string;
    tag?: string;
    featured?: string;
    search?: string;
    q?: string;
    page?: string;
  };
}

const SLUG_ALIAS_MAP: Record<string, string[]> = {
  clothes: ['sarees', 'panjabi', 'kurti', 'salwar-kameez', 'dresses'],
  crafts: ['jute-crafts', 'pottery', 'nakshi-kantha', 'bamboo-crafts', 'wall-art'],
  'jute-bags': ['jute-crafts'],
  kantha: ['nakshi-kantha'],
  bamboo: ['bamboo-crafts'],
  dress: ['dresses'],
};

async function getProducts(searchParams: ProductsPageProps['searchParams']) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const limit = 12;
  const skip = (page - 1) * limit;

  try {
    await connectDB();
    await ensureDatabaseSeeded();

    const filter: Record<string, any> = { isActive: true };

    if (searchParams.category) {
      const catParam = searchParams.category.toLowerCase().trim();
      const aliasSlugs = SLUG_ALIAS_MAP[catParam];
      if (aliasSlugs) {
        const cats = await Category.find({ slug: { $in: aliasSlugs } }).lean();
        if (cats.length > 0) {
          filter.category = { $in: cats.map((c: any) => c._id) };
        }
      } else {
        const cat = await Category.findOne({ slug: catParam }).lean();
        if (cat) {
          filter.category = cat._id;
        }
      }
    }

    if (searchParams.featured === 'true') {
      filter.isFeatured = true;
    }

    if (searchParams.tag) {
      if (searchParams.tag === 'flash-sale') {
        filter.$or = [{ isOnSale: true }, { tags: 'flash-sale' }];
      } else {
        filter.tags = searchParams.tag.toLowerCase().trim();
      }
    }

    const searchQuery = (searchParams.search || searchParams.q || '').trim();
    if (searchQuery) {
      const regex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { tags: regex }];
    }

    if (searchParams.minPrice || searchParams.maxPrice) {
      filter.price = {};
      if (searchParams.minPrice) filter.price.$gte = Number(searchParams.minPrice);
      if (searchParams.maxPrice) filter.price.$lte = Number(searchParams.maxPrice);
    }

    if (searchParams.sizes) {
      filter.sizes = { $in: searchParams.sizes.split(',').map((s) => s.trim()) };
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (searchParams.sort === 'price-asc') sortObj = { price: 1 };
    else if (searchParams.sort === 'price-desc') sortObj = { price: -1 };
    else if (searchParams.sort === 'rating') sortObj = { rating: -1 };

    const [productsDocs, total] = await Promise.all([
      Product.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    const formatted = productsDocs.map((p: any) => ({
      id: String(p._id),
      name: p.name,
      slug: p.slug,
      images: (p.images || []).map((img: any) => (typeof img === 'string' ? img : img.url)),
      price: p.price,
      discountPrice: p.discountPrice,
      rating: p.rating || 4.8,
      reviewCount: p.reviewCount || 10,
      isFeatured: p.isFeatured,
      isNewArrival: p.isNewArrival,
      isOnSale: p.isOnSale,
      stock: p.stock ?? 10,
      sizes: p.sizes,
      colors: p.colors,
    }));

    return {
      products: formatted,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    };
  } catch (error) {
    console.warn('MongoDB getProducts failed, falling back to default products:', error);
  }

  const fallback = getDefaultProducts().map((p, idx) => ({
    id: `def-${idx + 1}`,
    name: p.name,
    slug: p.slug,
    images: p.images.map((i) => i.url),
    price: p.price,
    discountPrice: p.discountPrice,
    rating: p.rating,
    reviewCount: p.reviewCount,
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
    isOnSale: p.isOnSale,
    stock: p.stock,
    sizes: p.sizes,
    colors: p.colors,
  }));

  return {
    products: fallback,
    total: fallback.length,
    pages: 1,
  };
}

async function getCategories() {
  try {
    await connectDB();
    await ensureDatabaseSeeded();
    const cats = await Category.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (cats && cats.length > 0) {
      return cats.map((c: any) => ({
        id: String(c._id),
        name: c.name,
        slug: c.slug,
        count: 0,
      }));
    }
  } catch (error) {
    console.warn('MongoDB getCategories failed, falling back to default categories:', error);
  }

  return getDefaultCategories().map((c, idx) => ({
    id: String(idx + 1),
    name: c.name,
    slug: c.slug,
    count: 0,
  }));
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [{ products, total, pages }, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
  ]);

  const currentPage = Number(searchParams.page ?? 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            {searchParams.category
              ? `${searchParams.category.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}`
              : searchParams.search || searchParams.q
              ? `Results for "${searchParams.search || searchParams.q}"`
              : 'All Products'}
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-secondary">
            {total > 0 ? `${total} product${total !== 1 ? 's' : ''} found` : 'No products found'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <ProductFilters categories={categories} searchParams={searchParams} />
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5 gap-3">
              <MobileFilterButton categories={categories} searchParams={searchParams} />
              <div className="ml-auto">
                <SortDropdown currentSort={searchParams.sort} />
              </div>
            </div>

            <Suspense fallback={<ProductListSkeleton />}>
              <ProductGrid products={products} />
            </Suspense>

            {pages > 1 && (
              <div className="mt-10">
                <Pagination
                  currentPage={currentPage}
                  totalPages={pages}
                  searchParams={searchParams}
                />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
