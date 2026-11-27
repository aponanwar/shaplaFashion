// app/api/products/[slug]/reviews/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { authOptions } from '@/lib/auth';
import Product from '@/models/Product';
import Order from '@/models/Order';
import mongoose from 'mongoose';

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000),
  images: z.array(z.string().url()).optional().default([]),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    await connectDB();
    const product = await Product.findOne({ slug: params.slug }).select('reviews rating reviewCount').lean();
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const reviews = (product.reviews || []).map((r: any) => ({
      id: String(r._id),
      authorName: r.name || 'Anonymous Customer',
      rating: r.rating,
      comment: r.comment,
      images: r.images || [],
      isVerifiedPurchase: r.isVerifiedPurchase !== false,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
    })).reverse();

    return NextResponse.json({
      reviews,
      rating: product.rating || 5,
      reviewCount: product.reviewCount || reviews.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } },
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  await connectDB();

  const product = await Product.findOne({ slug: params.slug, isActive: true });
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  // Check if user already reviewed
  const alreadyReviewed = product.reviews.some(
    (r) => r.user?.toString() === session.user.id,
  );
  if (alreadyReviewed) {
    return NextResponse.json(
      { error: 'You have already reviewed this product' },
      { status: 409 },
    );
  }

  const { rating, comment, images } = parsed.data;

  // Check if user purchased this product
  let isVerified = false;
  try {
    const purchasedOrder = await Order.findOne({
      user: session.user.id,
      'items.product': product._id,
      orderStatus: { $in: ['delivered', 'shipped', 'confirmed'] },
    });
    isVerified = !!purchasedOrder;
  } catch {}

  const newReview = {
    user: new mongoose.Types.ObjectId(session.user.id),
    name: session.user.name ?? 'Valued Customer',
    rating,
    comment,
    images: images || [],
    isVerifiedPurchase: isVerified,
    createdAt: new Date(),
  };

  product.reviews.push(newReview as any);

  // Recalculate average rating
  const total = product.reviews.reduce((sum, r) => sum + r.rating, 0);
  product.rating = parseFloat((total / product.reviews.length).toFixed(1));
  product.reviewCount = product.reviews.length;

  await product.save();

  return NextResponse.json(
    {
      message: 'Review added successfully',
      rating: product.rating,
      reviewCount: product.reviewCount,
      review: {
        id: String(newReview.user),
        authorName: newReview.name,
        rating: newReview.rating,
        comment: newReview.comment,
        images: newReview.images,
        isVerifiedPurchase: newReview.isVerifiedPurchase,
        createdAt: newReview.createdAt.toISOString(),
      },
    },
    { status: 201 },
  );
}
