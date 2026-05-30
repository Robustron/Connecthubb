'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogIn, Key, Mail, Sparkles, CheckCircle2, ShieldAlert, Award } from 'lucide-react';
import { dbService } from '../../../services/db';
import GlassCard from '../../../components/GlassCard';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please supply a valid email address');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const user = await dbService.login(email);
      if (user) {
        setSuccessMsg(`Welcome back, ${user.full_name}! Redirecting...`);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      } else {
        setErrorMsg('Email address not registered in ConnectHub demo. Try signing up!');
      }
    } catch {
      setErrorMsg('An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const user = await dbService.login(demoEmail);
      if (user) {
        setSuccessMsg(`Signing in as ${user.full_name} (${user.role})...`);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1200);
      }
    } catch {
      setErrorMsg('Failed to log in as demo user.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center relative px-4">
      {/* Glow layers */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 flex gap-20 pointer-events-none">
        <div className="w-72 h-72 rounded-full bg-sky-500/10 blur-[100px] animate-pulse"></div>
        <div className="w-72 h-72 rounded-full bg-yellow-500/5 blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md">
        <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 shadow-2xl p-8 space-y-6 rounded-xl">
          <div className="text-center space-y-2">
            <h2 className="font-display font-extrabold text-2xl tracking-tight text-zinc-100">Log in to ConnectHub</h2>
            <p className="text-xs text-zinc-400 font-mono">Enter your credentials or try our one-click Demo logins.</p>
          </div>

          {errorMsg && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl border border-red-500/20 bg-red-500/10 text-xs text-red-400 font-semibold font-mono">
              <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-400 font-semibold font-mono">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 block font-mono">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seeker@connecthub.com"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center font-mono">
                <label className="text-xs font-bold text-zinc-400">Password</label>
                <Link href="/forgot-password" className="text-[10px] text-sky-400 hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <Key className="h-4 w-4" />
                </span>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 hover:shadow-sky-500/15 hover:scale-[1.01] text-xs font-bold text-black shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
              <LogIn className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo logins separator */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-white/5 w-full"></div>
            <span className="absolute bg-[#17171a] px-3 text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest font-mono">
              Demo Access
            </span>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => handleQuickDemo('seeker@connecthub.com')}
              disabled={loading}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-sky-500/15 bg-sky-500/5 hover:bg-sky-500/10 text-xs font-bold text-zinc-300 transition-all text-left font-mono cursor-pointer animate-in fade-in duration-200"
            >
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-sky-400" />
                <span>Login as <b>Priya Sharma</b> (Seeker)</span>
              </div>
              <Sparkles className="h-3 w-3 text-sky-400" />
            </button>

            <button
              onClick={() => handleQuickDemo('rohan@connecthub.com')}
              disabled={loading}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-yellow-500/15 bg-yellow-500/5 hover:bg-yellow-500/10 text-xs font-bold text-zinc-300 transition-all text-left font-mono cursor-pointer animate-in fade-in duration-200"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400" />
                <span>Login as <b>Rohan Mehta</b> (Plumber)</span>
              </div>
              <Sparkles className="h-3 w-3 text-yellow-400" />
            </button>

            <button
              onClick={() => handleQuickDemo('authority@connecthub.com')}
              disabled={loading}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl border border-sky-500/15 bg-sky-500/5 hover:bg-sky-500/10 text-xs font-bold text-zinc-300 transition-all text-left font-mono cursor-pointer animate-in fade-in duration-200"
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-sky-400" />
                <span>Login as <b>Officer Patil</b> (Authority)</span>
              </div>
              <Sparkles className="h-3 w-3 text-sky-400" />
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-[11px] text-zinc-500 font-semibold font-mono">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="text-sky-400 hover:underline font-bold">
                Sign up
              </Link>
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
