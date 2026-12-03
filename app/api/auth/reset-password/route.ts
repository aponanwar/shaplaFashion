// app/api/auth/reset-password/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email, code, token, password } = await req.json();

    const verificationCode = String(code || token || '').replace(/\D/g, '');
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email address is required' }, { status: 400 });
    }
    if (verificationCode.length !== 6) {
      return NextResponse.json(
        { error: 'A valid 6-digit verification code is required' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const hashedCode = crypto.createHash('sha256').update(verificationCode).digest('hex');

    await connectDB();

    const user = await User.findOne({
      email: cleanEmail,
      passwordResetToken: hashedCode,
      passwordResetExpires: { $gt: new Date() },
    }).select('+password +passwordResetToken +passwordResetExpires');

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid or expired 6-digit code. Please request a new one.' },
        { status: 400 }
      );
    }

    // Assign plain password — UserSchema.pre('save') hashes once cleanly
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.loginAttempts = 0;
    user.lockUntil = undefined;

    await user.save();

    return NextResponse.json({
      success: true,
      message: 'Password reset successful! You can now log in with your new password.',
    });
  } catch (error: any) {
    console.error('[Reset Password Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
