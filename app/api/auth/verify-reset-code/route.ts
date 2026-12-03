// app/api/auth/verify-reset-code/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { authRateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
    const rl = authRateLimit(ip);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many attempts. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    const { email, code } = await req.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }

    const cleanCode = String(code || '').replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      return NextResponse.json(
        { error: 'Please enter the 6-digit code sent to your email' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const hashedCode = crypto.createHash('sha256').update(cleanCode).digest('hex');

    await connectDB();

    const user = await User.findOne({
      email: cleanEmail,
      passwordResetToken: hashedCode,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired 6-digit code. Please request a new code.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '6-digit code verified successfully.',
    });
  } catch (error: any) {
    console.error('[Verify Reset Code Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
