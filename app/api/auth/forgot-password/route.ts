// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/db';
import User from '@/models/User';
import { sendPasswordResetEmail } from '@/lib/email';
import { authRateLimit } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
    const rl = authRateLimit(ip);
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a few minutes before trying again.' },
        { status: 429 }
      );
    }

    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    await connectDB();
    const user = await User.findOne({ email: cleanEmail });

    // Security: avoid email enumeration
    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a 6-digit verification code has been sent.',
      });
    }

    // Generate cryptographically random 6-digit numeric OTP code
    const resetCode = crypto.randomInt(100000, 999999).toString();
    const hashedCode = crypto.createHash('sha256').update(resetCode).digest('hex');
    const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    user.passwordResetToken = hashedCode;
    user.passwordResetExpires = resetExpires;
    await user.save();

    // Send 6-digit code via Gmail SMTP
    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name || 'Valued Customer',
      resetCode,
    });

    return NextResponse.json({
      success: true,
      message: 'A 6-digit password reset code has been sent to your email.',
      ...(emailResult.previewMode
        ? {
            previewMode: true,
            debugResetCode: resetCode,
            debugResetUrl: emailResult.resetUrl,
          }
        : {}),
    });
  } catch (error: any) {
    console.error('[Forgot Password Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
