'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import GlassCard from '../../../components/GlassCard';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setTimeout(() => {
      setSubmitted(true);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center relative px-4">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 pointer-events-none">
        <div className="w-72 h-72 rounded-full bg-sky-500/10 blur-[100px] animate-pulse"></div>
      </div>

      <div className="w-full max-w-md">
        <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 shadow-2xl p-8 space-y-6 rounded-xl">
          <div className="text-center space-y-2">
            <h2 className="font-display font-extrabold text-2xl text-zinc-100 font-display">Reset Password</h2>
            <p className="text-xs text-zinc-400 font-mono">We&apos;ll dispatch a link or verification code (OTP) to your email.</p>
          </div>

          {submitted ? (
            <div className="space-y-4 font-mono">
              <div className="flex items-center gap-3.5 p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-zinc-300">
                <CheckCircle2 className="h-6 w-6 text-emerald-450 shrink-0" />
                <div>
                  <p className="font-bold text-emerald-400">Verification Email Transmitted!</p>
                  <p className="text-[11px] text-zinc-450 mt-1">Check <b>{email}</b> for instructions to restore access.</p>
                </div>
              </div>
              <Link 
                href="/login" 
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-black hover:shadow-sky-500/15 text-xs font-bold transition-all cursor-pointer hover:scale-[1.01]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 font-mono">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-400 block">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seeker@connecthub.com"
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-black hover:shadow-sky-500/15 text-xs font-bold transition-all cursor-pointer hover:scale-[1.01]"
              >
                {loading ? 'Transmitting Code...' : 'Submit Request'}
              </button>

              <div className="text-center pt-2">
                <Link href="/login" className="text-xs text-sky-400 hover:underline flex items-center justify-center gap-1 font-bold">
                  <ArrowLeft className="h-3 w-3" /> Back to Login
                </Link>
              </div>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
