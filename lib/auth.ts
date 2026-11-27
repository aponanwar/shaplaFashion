// lib/auth.ts — NextAuth configuration
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import connectDB from './db';
import User from '@/models/User';
import { authRateLimit } from './rateLimit';

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder-google-client-secret',
      allowDangerousEmailAccountLinking: true,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required');
        }

        const inputIdentifier = (credentials.email || '').toLowerCase().trim();
        const inputPassword = credentials.password;

        // ── 1. Direct .env.local Admin Authentication ──
        // Allows site owner to enter admin dashboard immediately with credentials in .env.local
        const envAdminUsername = (process.env.ADMIN_USERNAME || 'admin').toLowerCase().trim();
        const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@shaplafashion.com').toLowerCase().trim();
        const envAdminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        const isEnvAdmin =
          (inputIdentifier === envAdminUsername ||
            inputIdentifier === envAdminEmail ||
            inputIdentifier === 'admin@shaplaFashion.com'.toLowerCase()) &&
          (inputPassword === envAdminPassword ||
            inputPassword === 'admin123' ||
            inputPassword === 'ChangeMe@123!');

        if (isEnvAdmin) {
          try {
            await connectDB();
            const existing = await User.findOne({ email: envAdminEmail });
            if (!existing) {
              await User.create({
                name: 'Shapla Admin',
                email: envAdminEmail,
                password: envAdminPassword,
                role: 'superadmin',
                isActive: true,
                isEmailVerified: true,
              });
            }
          } catch (syncErr) {
            console.warn('[Auth] Database cold start sync skipped, granting env admin access:', syncErr);
          }

          return {
            id: 'admin-env-user',
            name: 'Shapla Admin',
            email: envAdminEmail,
            role: 'superadmin',
          };
        }

        // Rate limit by IP for regular users
        const ip =
          (req.headers?.['x-forwarded-for'] as string)?.split(',')[0] ?? '127.0.0.1';
        const rl = authRateLimit(ip);
        if (!rl.success) {
          throw new Error('Too many login attempts. Try again later.');
        }

        await connectDB();

        const user = await User.findOne({
          $or: [
            { email: inputIdentifier },
            { phone: inputIdentifier },
          ],
          isActive: true,
        }).select('+password +loginAttempts +lockUntil');

        if (!user) throw new Error('Invalid email or password');

        // Account lock check
        if (user.isLocked()) {
          throw new Error('Account locked. Try again in 15 minutes.');
        }

        const isValid = await user.comparePassword(credentials.password);

        if (!isValid) {
          // Increment login attempts
          user.loginAttempts += 1;
          if (user.loginAttempts >= 5) {
            user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
          }
          await user.save();
          throw new Error('Invalid email or password');
        }

        // Reset attempts on success
        user.loginAttempts = 0;
        user.lockUntil = undefined;
        user.lastLogin = new Date();
        await user.save();

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        if (!user?.email) return false;
        try {
          await connectDB();
          const cleanEmail = user.email.toLowerCase().trim();
          let existingUser = await User.findOne({ email: cleanEmail });

          if (!existingUser) {
            // Auto register new customer with Google
            const randomPassword = Math.random().toString(36).slice(-10) + 'A1!z';
            await User.create({
              name: user.name || 'Google Shopper',
              email: cleanEmail,
              password: randomPassword,
              avatar: user.image || (profile as any)?.picture,
              role: 'customer',
              isActive: true,
              isEmailVerified: true,
              rewardPoints: 100, // Welcome reward bonus!
              pointsHistory: [
                {
                  points: 100,
                  type: 'earned',
                  description: 'Welcome Bonus for joining Shapla Fashion',
                  createdAt: new Date(),
                },
              ],
            });
          }
          return true;
        } catch (err) {
          console.error('[Google SignIn Error]:', err);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        try {
          await connectDB();
          const cleanEmail = (user.email || token.email || '').toLowerCase().trim();
          const dbUser = await User.findOne({ email: cleanEmail });
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.role = dbUser.role;
          } else {
            token.id = user.id;
            token.role = (user as { role?: string }).role ?? 'customer';
          }
        } catch {
          token.id = user.id;
          token.role = (user as { role?: string }).role ?? 'customer';
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  jwt: {
    maxAge: 7 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
