// app/api/categories/route.ts
import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Category from '@/models/Category';
import { ensureDatabaseSeeded } from '@/lib/seedService';
import { getDefaultCategories, resolveCategoryImage } from '@/lib/defaultData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    await ensureDatabaseSeeded();
    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    if (categories && categories.length > 0) {
      return NextResponse.json({
        categories: categories.map((c: any) => ({
          ...c,
          _id: String(c._id),
          image: resolveCategoryImage(c.image, c.slug, c.name),
        })),
      });
    }
  } catch (error) {
    console.warn('MongoDB category fetch failed, falling back to default categories:', error);
  }

  return NextResponse.json({
    categories: getDefaultCategories().map((c, idx) => ({
      _id: String(idx + 1),
      ...c,
    })),
  });
}
