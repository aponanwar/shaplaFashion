'use client';

// app/auth/forgot-password/page.tsx
// Password recovery page sending Gmail reset links to users.

import { useState } from 'react';
import Link from 'next/link';
import { FiMail, FiArrowLeft, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [debugUrl, setDebugUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        throw new Error(data.error || 'Failed to request password reset');
      }

      setIsSubmitted(true);
      if (data.debugResetUrl) {
        setDebugUrl(data.debugResetUrl);
      }
      toast.success('Password reset instructions sent!');
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xl space-y-6"
      >
        <div className="text-center space-y-2">
          <Link href="/" className="inline-block text-2xl font-black text-gray-900">
            🌸 Shapla<span className="text-[#C41E3A]">Fashion</span>
          </Link>
          <h1 className="text-xl font-extrabold text-gray-900">Recover Your Password</h1>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Enter your registered Gmail or email address to receive a secure password reset link.
          </p>
        </div>

        {isSubmitted ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <FiCheckCircle size={18} className="text-emerald-600" />
                <span>Check Your Gmail Inbox</span>
              </div>
              <p>
                We have dispatched password recovery instructions to <strong>{email}</strong>. Please check your inbox or spam folder.
              </p>
            </div>

            {debugUrl && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs space-y-1">
                <span className="font-bold text-amber-900 block">Preview / Direct Test Link:</span>
                <Link href={debugUrl} className="text-primary-600 underline font-mono break-all text-[11px]">
                  Click here to Reset Password Now &rarr;
                </Link>
              </div>
            )}

            <div className="text-center pt-2">
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-gray-900"
              >
                <FiArrowLeft /> Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Gmail or Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#C41E3A] focus:ring-2 focus:ring-rose-100 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#C41E3A] hover:bg-[#a31830] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-rose-200 transition-all disabled:opacity-50"
            >
              {isLoading ? 'Sending Email...' : 'Send Recovery Link'}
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
      </motion.div>
    </div>
  );
}
