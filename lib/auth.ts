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
        email: { label: 'Username or Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Username/email and password are required');
        }

        const inputIdentifier = (credentials.email || '').toLowerCase().trim();
        const inputPassword = credentials.password;

        // ── 1. Direct .env.local Admin Authentication ──
        const envAdminUsername = (process.env.ADMIN_USERNAME || 'admin').toLowerCase().trim();
        const envAdminEmail = (process.env.ADMIN_EMAIL || 'admin@shaplafashion.com').toLowerCase().trim();
        const envAdminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        const isEnvAdmin =
          (inputIdentifier === envAdminUsername || inputIdentifier === envAdminEmail) &&
          inputPassword === envAdminPassword;

        if (isEnvAdmin) {
          let dbUserId = 'admin-env-user';
          let dbUserAvatar: string | undefined;

          try {
            await connectDB();
            let existing = await User.findOne({ email: envAdminEmail });
            if (!existing) {
              existing = await User.create({
                name: 'Shapla Admin',
                username: envAdminUsername,
                email: envAdminEmail,
                password: envAdminPassword,
                role: 'superadmin',
                isActive: true,
                isEmailVerified: true,
              });
            } else {
              if (!existing.username) {
                existing.username = envAdminUsername;
              }
              existing.lastLogin = new Date();
              await existing.save();
            }
            dbUserId = existing._id.toString();
            dbUserAvatar = existing.avatar;
          } catch (syncErr) {
            console.warn('[Auth] Database sync skipped, granting env admin access:', syncErr);
          }

          return {
            id: dbUserId,
            name: 'Shapla Admin',
            email: envAdminEmail,
            role: 'superadmin',
            image: dbUserAvatar,
          };
        }

        // Rate limit by IP for login attempts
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
            { username: inputIdentifier },
            { phone: inputIdentifier },
          ],
          isActive: true,
        }).select('+password +loginAttempts +lockUntil');

        if (!user) throw new Error('Invalid username/email or password');

        // Account lock check
        if (user.isLocked()) {
          throw new Error('Account locked. Try again in 15 minutes.');
        }

        const isValid = await user.comparePassword(credentials.password);

        if (!isValid) {
          user.loginAttempts += 1;
          if (user.loginAttempts >= 5) {
            user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
          }
          await user.save();
          throw new Error('Invalid username/email or password');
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
        const googlePicture =
          user.image ||
          (profile as { picture?: string } | undefined)?.picture ||
          undefined;

        try {
          await connectDB();
          const cleanEmail = user.email.toLowerCase().trim();
          const existingUser = await User.findOne({ email: cleanEmail });

          if (!existingUser) {
            const randomPassword = Math.random().toString(36).slice(-10) + 'A1!z';
            await User.create({
              name: user.name || 'Google Shopper',
              email: cleanEmail,
              password: randomPassword,
              avatar: googlePicture,
              role: 'customer',
              isActive: true,
              isEmailVerified: true,
              lastLogin: new Date(),
              rewardPoints: 100,
              pointsHistory: [
                {
                  points: 100,
                  type: 'earned',
                  description: 'Welcome Bonus for joining Shapla Fashion',
                  createdAt: new Date(),
                },
              ],
            });
          } else {
            if (googlePicture && existingUser.avatar !== googlePicture) {
              existingUser.avatar = googlePicture;
            }
            if (!existingUser.name && user.name) {
              existingUser.name = user.name;
            }
            existingUser.lastLogin = new Date();
            await existingUser.save();
          }

          if (googlePicture) {
            user.image = googlePicture;
          }
          return true;
        } catch (err) {
          console.error('[Google SignIn Error]:', err);
          // Even if DB is temporarily unreachable, allow Google OAuth session
          if (googlePicture) {
            user.image = googlePicture;
          }
          return true;
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (trigger === 'update' && session?.user) {
        if (session.user.name) token.name = session.user.name;
        if (session.user.image) token.picture = session.user.image;
      }

      if (user) {
        token.picture = user.image || token.picture;
        token.name = user.name || token.name;

        try {
          await connectDB();
          const cleanEmail = (user.email || token.email || '').toLowerCase().trim();
          const dbUser = await User.findOne({ email: cleanEmail }).lean();
          if (dbUser) {
            token.id = dbUser._id.toString();
            token.role = dbUser.role;
            token.name = dbUser.name || token.name;
            if (dbUser.avatar) token.picture = dbUser.avatar;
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
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.name = (token.name as string) || session.user.name;
        session.user.image = (token.picture as string) || session.user.image || null;
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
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
