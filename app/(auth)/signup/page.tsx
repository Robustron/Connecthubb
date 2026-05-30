'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus, Mail, User, MapPin, CheckCircle2, ShieldAlert } from 'lucide-react';
import { dbService } from '../../../services/db';
import GlassCard from '../../../components/GlassCard';

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<'seeker' | 'provider' | 'authority'>('seeker');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !address) {
      setErrorMsg('Please populate all required fields.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const newUser = await dbService.signUp(email, fullName, role, address);
      if (newUser) {
        setSuccessMsg(`Welcome to the community, ${newUser.full_name}! Setting up profile...`);
        setTimeout(() => {
          router.push('/dashboard');
        }, 1500);
      }
    } catch {
      setErrorMsg('Signup failed. Email might already be taken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center relative px-4 py-8">
      {/* Glow layers */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 flex gap-20 pointer-events-none">
        <div className="w-72 h-72 rounded-full bg-sky-500/10 blur-[100px] animate-pulse"></div>
        <div className="w-72 h-72 rounded-full bg-yellow-500/5 blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md">
        <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 shadow-2xl p-8 space-y-6 rounded-xl">
          <div className="text-center space-y-2">
            <h2 className="font-display font-extrabold text-2xl tracking-tight text-zinc-100">Create your Account</h2>
            <p className="text-xs text-zinc-400 font-mono">Join ConnectHub to help build stronger local neighborhoods.</p>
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

          <form onSubmit={handleSignup} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 block font-mono">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <User className="h-4 w-4" />
                </span>
                <input 
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 block font-mono">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. priya@example.com"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-400 block font-mono">Select Profile Intent</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('seeker')}
                  className={`py-2 text-[10px] uppercase font-bold tracking-wider rounded-xl border text-center transition-all cursor-pointer font-mono ${
                    role === 'seeker'
                      ? 'bg-sky-500/10 border-sky-400 text-sky-400 shadow-sm'
                      : 'border-white/10 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Seeker
                </button>
                <button
                  type="button"
                  onClick={() => setRole('provider')}
                  className={`py-2 text-[10px] uppercase font-bold tracking-wider rounded-xl border text-center transition-all cursor-pointer font-mono ${
                    role === 'provider'
                      ? 'bg-yellow-500/10 border-yellow-400 text-yellow-400 shadow-sm'
                      : 'border-white/10 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Provider
                </button>
                <button
                  type="button"
                  onClick={() => setRole('authority')}
                  className={`py-2 text-[10px] uppercase font-bold tracking-wider rounded-xl border text-center transition-all cursor-pointer font-mono ${
                    role === 'authority'
                      ? 'bg-sky-500/10 border-sky-400 text-sky-400 shadow-sm'
                      : 'border-white/10 bg-zinc-950 text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  Authority
                </button>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 block font-mono">Street Address / Region</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-500">
                  <MapPin className="h-4 w-4" />
                </span>
                <input 
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Sector 20, Kharghar"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-all shadow-inner"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 hover:shadow-sky-500/15 hover:scale-[1.01] text-xs font-bold text-black shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Registering Account...' : 'Create Account'}
              <UserPlus className="h-4 w-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-white/5">
            <p className="text-[11px] text-zinc-550 font-semibold font-mono">
              Already have an account?{' '}
              <Link href="/login" className="text-sky-400 hover:underline font-bold">
                Log in
              </Link>
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
