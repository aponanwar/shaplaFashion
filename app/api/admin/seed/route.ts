// app/api/admin/seed/route.ts — Admin Seed & Snapshot Sync API
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { revalidatePath } from 'next/cache';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import SeedSnapshot from '@/models/SeedSnapshot';
import {
  syncDatabaseToDefaultSeed,
  reseedDatabaseFromDefaults,
  fixCategoryImagesInDB,
} from '@/lib/seedService';

export const dynamic = 'force-dynamic';

function isAdmin(session: any) {
  return session?.user?.role === 'admin' || session?.user?.role === 'superadmin';
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const [categoriesCount, productsCount, snapshot] = await Promise.all([
      Category.countDocuments(),
      Product.countDocuments(),
      SeedSnapshot.findOne({ key: 'store-defaults' }).lean(),
    ]);

    if (req.nextUrl.searchParams.get('download') === '1') {
      const synced = await syncDatabaseToDefaultSeed(session?.user?.email || 'admin');
      return new NextResponse(JSON.stringify(synced.payload, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': 'attachment; filename="default-seed.json"',
        },
      });
    }

    return NextResponse.json({
      success: true,
      dbCategories: categoriesCount,
      dbProducts: productsCount,
      hasSnapshot: Boolean(snapshot),
      snapshotUpdatedAt: snapshot?.updatedAt || null,
      snapshotUpdatedBy: snapshot?.updatedBy || null,
      snapshotCategoriesCount: snapshot?.categories?.length || 0,
      snapshotProductsCount: snapshot?.products?.length || 0,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to read seed status' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { action } = await req.json();

    if (action === 'sync-from-db') {
      const result = await syncDatabaseToDefaultSeed(session?.user?.email || 'admin');
      revalidatePath('/');
      revalidatePath('/products');
      return NextResponse.json({
        success: true,
        message: result.fileUpdated
          ? `Synced ${result.categoriesCount} categories & ${result.productsCount} products to DB Snapshot & default-seed.json!`
          : `Saved ${result.categoriesCount} categories & ${result.productsCount} products to MongoDB Default Seed Snapshot!`,
        ...result,
      });
    }

    if (action === 'seed-missing') {
      const result = await reseedDatabaseFromDefaults('missing');
      revalidatePath('/');
      revalidatePath('/products');
      return NextResponse.json({
        success: true,
        message: `Verified & seeded missing defaults from ${result.source}.`,
        ...result,
      });
    }

    if (action === 'reset-from-default') {
      const result = await reseedDatabaseFromDefaults('reset');
      revalidatePath('/');
      revalidatePath('/products');
      return NextResponse.json({
        success: true,
        message: `Refreshed ${result.categoriesProcessed} categories & ${result.productsProcessed} products from ${result.source}.`,
        ...result,
      });
    }

    if (action === 'fix-category-images') {
      const result = await fixCategoryImagesInDB();
      revalidatePath('/');
      revalidatePath('/products');
      return NextResponse.json({
        success: true,
        message: `Updated ${result.updatedCount} categories with distinct category-wise high-res images!`,
        ...result,
      });
    }

    return NextResponse.json({ error: 'Invalid seed action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Seed action failed' }, { status: 500 });
  }
}
