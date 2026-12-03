'use client';

// app/auth/forgot-password/page.tsx
// 3-Step Password Recovery: 1) Send 6-Digit Email Code -> 2) Verify 6-Digit Code -> 3) Reset Password

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FiMail,
  FiArrowLeft,
  FiCheckCircle,
  FiKey,
  FiLock,
  FiEye,
  FiEyeOff,
  FiRefreshCw,
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'otp' | 'password' | 'done'>('email');

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [debugCode, setDebugCode] = useState<string | null>(null);

  const handleRequestCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send recovery code');
      }

      if (data.debugResetCode) {
        setDebugCode(data.debugResetCode);
      }

      setStep('otp');
      toast.success('6-digit recovery code sent to your email!');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/verify-reset-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: cleanCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid or expired code');
      }

      setCode(cleanCode);
      setStep('password');
      toast.success('Code verified! Enter your new password.');
    } catch (err: any) {
      toast.error(err.message || 'Code verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          code: code.replace(/\D/g, ''),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password');
      }

      setStep('done');
      toast.success('Password reset successfully!');
      setTimeout(() => {
        router.push('/auth/login');
      }, 2200);
    } catch (err: any) {
      toast.error(err.message || 'Error resetting password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl space-y-6"
      >
        {/* Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block text-2xl font-black text-gray-900">
            🌸 Shapla<span className="text-[#C41E3A]">Fashion</span>
          </Link>
          <h1 className="text-xl font-extrabold text-gray-900">
            {step === 'email' && 'Recover Your Password'}
            {step === 'otp' && 'Enter 6-Digit Email Code'}
            {step === 'password' && 'Set New Password'}
            {step === 'done' && 'Password Updated!'}
          </h1>
          <p className="text-xs text-gray-500 max-w-sm mx-auto font-secondary">
            {step === 'email' &&
              'Enter your registered email address to receive a 6-digit verification code.'}
            {step === 'otp' &&
              `We sent a 6-digit verification code to ${email}. Enter it below (valid for 15 minutes).`}
            {step === 'password' &&
              'Code verified! Create a strong new password for your account.'}
            {step === 'done' &&
              'Your password has been securely updated.'}
          </p>
        </div>

        {/* Step progress indicator */}
        {step !== 'done' && (
          <div className="grid grid-cols-3 gap-2">
            <div className={`h-1.5 rounded-full ${step === 'email' || step === 'otp' || step === 'password' ? 'bg-[#C41E3A]' : 'bg-gray-200'}`} />
            <div className={`h-1.5 rounded-full ${step === 'otp' || step === 'password' ? 'bg-[#C41E3A]' : 'bg-gray-200'}`} />
            <div className={`h-1.5 rounded-full ${step === 'password' ? 'bg-[#C41E3A]' : 'bg-gray-200'}`} />
          </div>
        )}

        {/* STEP 1: Enter Email */}
        {step === 'email' && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base sm:text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#C41E3A] hover:bg-[#a31830] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-200 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Sending 6-Digit Code...' : 'Send 6-Digit Code'}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900"
              >
                <FiArrowLeft /> Back to Sign In
              </Link>
            </div>
          </form>
        )}

        {/* STEP 2: Enter 6-Digit Verification Code */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            {debugCode && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                <span className="font-bold text-amber-900 block">SMTP Preview Mode Code:</span>
                <span className="font-mono font-black text-base tracking-widest text-[#C41E3A]">
                  {debugCode}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <FiKey className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-center font-mono text-xl font-black tracking-[0.45em] focus:border-[#C41E3A] focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || code.length !== 6}
              className="w-full py-3.5 px-4 rounded-xl bg-[#C41E3A] hover:bg-[#a31830] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-200 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Verifying Code...' : 'Verify 6-Digit Code'}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => setStep('email')}
                className="text-gray-500 hover:text-gray-900 font-semibold flex items-center gap-1"
              >
                <FiArrowLeft size={13} /> Change Email
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleRequestCode()}
                className="text-[#C41E3A] hover:underline font-bold flex items-center gap-1"
              >
                <FiRefreshCw size={12} /> Resend Code
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Enter New Password */}
        {step === 'password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base sm:text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-rose-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base sm:text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-rose-100 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#C41E3A] hover:bg-[#a31830] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-200 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Updating Password...' : 'Save New Password'}
            </button>
          </form>
        )}

        {/* STEP 4: Done */}
        {step === 'done' && (
          <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
            <FiCheckCircle size={36} className="text-emerald-600 mx-auto" />
            <h3 className="font-extrabold text-sm text-emerald-900">Password Changed!</h3>
            <p className="text-xs text-emerald-700 font-secondary">
              You can now sign in using your new password. Redirecting...
            </p>
            <Link
              href="/auth/login"
              className="inline-block mt-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
            >
              Sign In Now
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}
