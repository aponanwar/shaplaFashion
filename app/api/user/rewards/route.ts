// app/api/user/rewards/route.ts
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import connectDB from '@/lib/db';
import User from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({
        rewardPoints: 0,
        takaValue: 0,
        pointsHistory: [],
        isAuthenticated: false,
      });
    }

    await connectDB();
    const user = await User.findById(session.user.id).select('rewardPoints pointsHistory name email');

    if (!user) {
      return NextResponse.json({
        rewardPoints: 0,
        takaValue: 0,
        pointsHistory: [],
        isAuthenticated: true,
      });
    }

    const points = user.rewardPoints || 0;

    return NextResponse.json({
      rewardPoints: points,
      takaValue: points, // 1 point = 1 BDT
      pointsHistory: (user.pointsHistory || []).reverse(),
      isAuthenticated: true,
      tier: points >= 1000 ? 'Gold' : points >= 300 ? 'Silver' : 'Bronze',
    });
  } catch (error: any) {
    console.error('Error fetching rewards:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
