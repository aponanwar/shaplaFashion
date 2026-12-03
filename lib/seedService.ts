// lib/seedService.ts — Database-first rendering with auto-seed & admin snapshot synchronization
import fs from 'fs/promises';
import path from 'path';
import connectDB from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import SeedSnapshot from '@/models/SeedSnapshot';
import {
  getDefaultCategories,
  getDefaultProducts,
  resolveCategoryImage,
} from '@/lib/defaultData';

const SNAPSHOT_KEY = 'store-defaults';

let activeSeedPromise: Promise<void> | null = null;
let lastCheckedAt = 0;
const CHECK_COOLDOWN_MS = 15_000;

async function getAuthoritativeSeedPayload() {
  try {
    const snapshot = await SeedSnapshot.findOne({ key: SNAPSHOT_KEY }).lean();
    if (
      snapshot &&
      Array.isArray(snapshot.categories) &&
      snapshot.categories.length > 0 &&
      Array.isArray(snapshot.products) &&
      snapshot.products.length > 0
    ) {
      return {
        categories: snapshot.categories,
        products: snapshot.products,
        source: 'mongodb-snapshot' as const,
      };
    }
  } catch {
    // Fall back to JSON defaults
  }

  return {
    categories: getDefaultCategories(),
    products: getDefaultProducts(),
    source: 'default-json' as const,
  };
}

/**
 * Ensures MongoDB has categories and products before storefront renders.
 * 1. If categories/products are empty, auto-seeds from SeedSnapshot (if saved) or default-seed.json.
 * 2. Heals missing or duplicated placeholder images on categories so each category has its own image.
 */
export async function ensureDatabaseSeeded(): Promise<void> {
  if (Date.now() - lastCheckedAt < CHECK_COOLDOWN_MS) {
    return;
  }

  if (activeSeedPromise) {
    return activeSeedPromise;
  }

  activeSeedPromise = (async () => {
    try {
      await connectDB();

      const [catCount, prodCount] = await Promise.all([
        Category.countDocuments(),
        Product.countDocuments(),
      ]);

      if (catCount === 0 || prodCount === 0) {
        const payload = await getAuthoritativeSeedPayload();
        const categoryMap = new Map<string, any>();

        for (const cat of payload.categories) {
          const resolvedImg = resolveCategoryImage(cat.image, cat.slug, cat.name);
          const doc = await Category.findOneAndUpdate(
            { slug: cat.slug },
            {
              $setOnInsert: {
                name: cat.name,
                slug: cat.slug,
                description: cat.description || '',
                image: resolvedImg,
                order: cat.order ?? 0,
                isActive: cat.isActive !== false,
              },
            },
            { upsert: true, new: true }
          );
          categoryMap.set(cat.slug, doc._id);
        }

        if (prodCount === 0) {
          for (const p of payload.products) {
            const catId = categoryMap.get(p.categorySlug) || (await Category.findOne({ slug: p.categorySlug }))?._id;
            if (!catId) continue;

            const { categorySlug, ...rest } = p;
            await Product.findOneAndUpdate(
              { slug: p.slug },
              {
                $setOnInsert: {
                  ...rest,
                  category: catId,
                  isActive: p.isActive !== false,
                },
              },
              { upsert: true, new: true }
            );
          }
        }
      } else {
        // Ensure existing categories without proper category-wise images get their distinct image
        const existingCats = await Category.find({});
        for (const cat of existingCats) {
          const betterImage = resolveCategoryImage(cat.image, cat.slug, cat.name);
          if (betterImage !== cat.image) {
            cat.image = betterImage;
            await cat.save();
          }
        }
      }

      lastCheckedAt = Date.now();
    } catch (err) {
      console.warn('[SeedService] ensureDatabaseSeeded skipped:', err);
    } finally {
      activeSeedPromise = null;
    }
  })();

  return activeSeedPromise;
}

/**
 * Captures the current enriched MongoDB catalog (categories & products) and saves it as
 * the authoritative default seed snapshot (both in MongoDB SeedSnapshot and locally to data/default-seed.json when writable).
 */
export async function syncDatabaseToDefaultSeed(updatedBy = 'admin') {
  await connectDB();

  const categories = await Category.find({ isActive: true })
    .sort({ order: 1, createdAt: 1 })
    .lean();
  const products = await Product.find({ isActive: true })
    .populate('category', 'slug')
    .sort({ createdAt: 1 })
    .lean();

  const formattedCategories = categories.map((c: any, idx: number) => ({
    name: c.name,
    slug: c.slug,
    description: c.description || '',
    image: resolveCategoryImage(c.image, c.slug, c.name),
    order: c.order ?? idx + 1,
    isActive: c.isActive !== false,
  }));

  const formattedProducts = products.map((p: any) => ({
    name: p.name,
    slug: p.slug,
    categorySlug: (p.category as any)?.slug || 'sarees',
    description: p.description,
    shortDescription: p.shortDescription || '',
    price: p.price,
    discountPrice: p.discountPrice,
    stock: p.stock ?? 0,
    sku: p.sku,
    sizes: p.sizes || [],
    colors: p.colors || [],
    tags: p.tags || [],
    isFeatured: Boolean(p.isFeatured),
    isNewArrival: Boolean(p.isNewArrival),
    isOnSale: Boolean(p.isOnSale),
    rating: p.rating ?? 4.8,
    reviewCount: p.reviewCount ?? 0,
    images: (p.images || []).map((img: any) => ({
      url: typeof img === 'string' ? img : img.url,
      publicId: typeof img === 'string' ? 'product-img' : img.publicId || 'product-img',
      ...(img?.alt ? { alt: img.alt } : {}),
    })),
  }));

  const snapshot = await SeedSnapshot.findOneAndUpdate(
    { key: SNAPSHOT_KEY },
    {
      key: SNAPSHOT_KEY,
      categories: formattedCategories,
      products: formattedProducts,
      updatedBy,
    },
    { upsert: true, new: true }
  );

  // Also try writing data/default-seed.json when running locally (Vercel serverless FS is read-only)
  let fileUpdated = false;
  try {
    const filePath = path.join(process.cwd(), 'data', 'default-seed.json');
    await fs.writeFile(
      filePath,
      JSON.stringify(
        {
          categories: formattedCategories,
          products: formattedProducts,
        },
        null,
        2
      ),
      'utf-8'
    );
    fileUpdated = true;
  } catch {
    fileUpdated = false;
  }

  return {
    categoriesCount: formattedCategories.length,
    productsCount: formattedProducts.length,
    fileUpdated,
    snapshotUpdatedAt: snapshot.updatedAt,
    payload: {
      categories: formattedCategories,
      products: formattedProducts,
    },
  };
}

/**
 * Seeds MongoDB from the saved default snapshot (or default-seed.json).
 */
export async function reseedDatabaseFromDefaults(mode: 'missing' | 'reset' = 'missing') {
  await connectDB();
  const payload = await getAuthoritativeSeedPayload();
  const categoryMap = new Map<string, any>();

  let catsProcessed = 0;
  let prodsProcessed = 0;

  for (const cat of payload.categories) {
    const resolvedImage = resolveCategoryImage(cat.image, cat.slug, cat.name);
    const update =
      mode === 'reset'
        ? {
            name: cat.name,
            slug: cat.slug,
            description: cat.description || '',
            image: resolvedImage,
            order: cat.order ?? 0,
            isActive: cat.isActive !== false,
          }
        : {
            $setOnInsert: {
              name: cat.name,
              slug: cat.slug,
              description: cat.description || '',
              image: resolvedImage,
              order: cat.order ?? 0,
              isActive: cat.isActive !== false,
            },
          };

    const doc = await Category.findOneAndUpdate({ slug: cat.slug }, update, {
      upsert: true,
      new: true,
    });
    categoryMap.set(cat.slug, doc._id);
    catsProcessed++;
  }

  for (const p of payload.products) {
    const categoryId =
      categoryMap.get(p.categorySlug) ||
      (await Category.findOne({ slug: p.categorySlug }))?._id;
    if (!categoryId) continue;

    const { categorySlug, ...rest } = p;
    const update =
      mode === 'reset'
        ? { ...rest, category: categoryId, isActive: true }
        : { $setOnInsert: { ...rest, category: categoryId, isActive: true } };

    await Product.findOneAndUpdate({ slug: p.slug }, update, {
      upsert: true,
      new: true,
    });
    prodsProcessed++;
  }

  lastCheckedAt = Date.now();
  return {
    source: payload.source,
    categoriesProcessed: catsProcessed,
    productsProcessed: prodsProcessed,
  };
}

/**
 * Updates all existing DB categories that have missing or duplicated fallback images.
 */
export async function fixCategoryImagesInDB() {
  await connectDB();
  const categories = await Category.find({});
  let updatedCount = 0;

  for (const cat of categories) {
    const resolved = resolveCategoryImage(cat.image, cat.slug, cat.name);
    if (resolved !== cat.image) {
      cat.image = resolved;
      await cat.save();
      updatedCount++;
    }
  }

  lastCheckedAt = 0;
  return { totalCategories: categories.length, updatedCount };
}
