import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

function isAdminSession(session: any) {
  return session?.user?.role === 'admin' || session?.user?.role === 'superadmin';
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdminSession(session)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    await connectDB();
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, users: users || [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdminSession(session)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin privileges required.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      name,
      username,
      email,
      password,
      phone,
      role = 'customer',
      isActive = true,
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Name, email and password are required' },
        { status: 400 }
      );
    }

    if (typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    if (!['customer', 'admin', 'superadmin'].includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role specified' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanUsername = username?.toLowerCase().trim() || undefined;

    await connectDB();

    const duplicateQuery: any[] = [{ email: cleanEmail }];
    if (cleanUsername) duplicateQuery.push({ username: cleanUsername });

    const existing = await User.findOne({ $or: duplicateQuery });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A user with this email or username already exists' },
        { status: 400 }
      );
    }

    // Pass raw password so UserSchema pre('save') hashes once cleanly (never double hash)
    const newUser = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      password,
      phone: phone?.trim() || undefined,
      role,
      isActive: Boolean(isActive),
      isEmailVerified: true,
      rewardPoints: role === 'customer' ? 100 : 0,
    });

    return NextResponse.json({
      success: true,
      user: {
        _id: newUser._id.toString(),
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        isActive: newUser.isActive,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdminSession(session)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 });
    }

    await connectDB();
    await User.findByIdAndDelete(userId);

    return NextResponse.json({ success: true, message: 'User deleted' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
