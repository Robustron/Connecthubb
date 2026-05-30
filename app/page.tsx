'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Wrench, ShieldCheck, MapPin, Sparkles, Zap, 
  GraduationCap, Laptop, Heart, Home, ArrowRight, 
  Star, Users, CheckCircle2, ChevronDown, Award 
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [stats, setStats] = useState({ providers: 120, issues: 320, volunteerHours: 1450 });

  // Simple statistics count animation effect on load
  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => ({
        providers: prev.providers < 480 ? prev.providers + 3 : prev.providers,
        issues: prev.issues < 1280 ? prev.issues + 9 : prev.issues,
        volunteerHours: prev.volunteerHours < 3800 ? prev.volunteerHours + 21 : prev.volunteerHours
      }));
    }, 40);
    return () => clearInterval(timer);
  }, []);

  const categories = [
    { name: 'Plumbing', icon: Wrench, color: 'text-cyan-600 bg-cyan-500/10 border-cyan-500/20', count: '14 Providers', slug: 'plumbing' },
    { name: 'Electrical', icon: Zap, color: 'text-pink-600 bg-pink-500/10 border-pink-500/20', count: '9 Providers', slug: 'electrical' },
    { name: 'Cleaning Services', icon: Sparkles, color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20', count: '22 Providers', slug: 'cleaning' },
    { name: 'Tutoring', icon: GraduationCap, color: 'text-amber-600 bg-amber-500/10 border-amber-500/20', count: '18 Providers', slug: 'tutoring' },
    { name: 'Pet Services', icon: Heart, color: 'text-rose-600 bg-rose-500/10 border-rose-500/20', count: '11 Providers', slug: 'pet-services' },
    { name: 'Tech Support', icon: Laptop, color: 'text-purple-600 bg-purple-500/10 border-purple-500/20', count: '15 Providers', slug: 'tech-support' }
  ];

  const faqs = [
    {
      q: 'How does the hyperlocal radius matching work?',
      a: 'When you search for services or create a request, ConnectHub uses GPS coordinates (or manually supplied addresses) to calculate physical distance. You can set filter limits from 5km up to 50km to ensure you connect with nearby professionals, saving travel time and support costs.'
    },
    {
      q: 'Are community issue reports anonymous?',
      a: 'You can choose to report issues (like potholes or broken streetlights) publicly or anonymously. Public reports earn you Volunteer Points and boost your Community Contributor Score, which unlocks badges and rewards on the platform Leaderboard!'
    },
    {
      q: 'What is the role of Government Authorities?',
      a: 'Verified city department accounts have access to the Authority Dashboard. They can view reported incidents on a live heat-map, assign maintenance crews, and change ticket statuses (from Reported to Resolved). Seekers receive real-time notifications about their reports.'
    },
    {
      q: 'How do I start offering services as a Provider?',
      a: 'Simply click "Get Started" and select the "Service Provider" role during signup. You will be able to list your skills, experience rates, upload certificates, write a bio, and list portfolio items. Once active, nearby requests will immediately notify you.'
    }
  ];

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  return (
    <div className="space-y-24 py-6 overflow-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        
        {/* Visual floating neon background meshes */}
        <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
          <div className="w-96 h-96 rounded-full bg-sky-500/10 blur-[100px] animate-pulse-slow"></div>
          <div className="w-96 h-96 rounded-full bg-yellow-500/5 blur-[100px] translate-x-20"></div>
        </div>

        <div className="space-y-6 max-w-4xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-500/20 bg-sky-500/10 text-xs text-sky-400 font-mono font-semibold animate-pulse">
            <Sparkles className="h-3.5 w-3.5 text-yellow-400" />
            Empowering Hyperlocal Neighborhood Communities
          </div>
          
          <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight leading-none text-white">
            Connect Locally. Solve Instantly. <br />
            <span className="bg-gradient-to-r from-sky-400 via-yellow-300 to-yellow-400 bg-clip-text text-transparent">
              Strengthen Navi Mumbai.
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed font-medium">
            The all-in-one hyperlocal ecosystem. Hire certified neighbors for service tasks, report municipal issues on a live map, and collaborate with local government.
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              href="/marketplace" 
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-gradient-to-r from-sky-400 to-yellow-400 text-sm font-bold text-black shadow-md hover:shadow-sky-500/15 hover:scale-[1.01] transition-all cursor-pointer"
            >
              <Wrench className="h-4.5 w-4.5" />
              Find Local Services
            </Link>
            <Link 
              href="/signup?role=provider" 
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-white/10 bg-zinc-900/40 text-sm font-bold text-zinc-350 hover:bg-zinc-900/80 hover:text-zinc-100 hover:border-white/20 hover:scale-[1.01] transition-all shadow-sm cursor-pointer"
            >
              <Users className="h-4.5 w-4.5 text-yellow-400" />
              Offer Your Services
            </Link>
            <Link 
              href="/issues" 
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-red-500/35 bg-red-500/10 text-sm font-bold text-red-400 hover:bg-red-500/15 hover:border-red-500/50 hover:scale-[1.01] transition-all cursor-pointer"
            >
              <ShieldCheck className="h-4.5 w-4.5 text-red-400" />
              Report Civic Issue
            </Link>
          </div>
        </div>
      </section>

      {/* 2. LIVE STATISTICS */}
      <section className="relative">
        <GlassCard hoverEffect={false} className="max-w-5xl mx-auto py-8 px-6 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center border-white/10 bg-zinc-900/50 shadow-lg rounded-xl">
          <div>
            <p className="font-mono font-extrabold text-4xl sm:text-5xl text-sky-400">{stats.providers}+</p>
            <p className="text-[10px] text-zinc-500 mt-2 font-mono font-semibold uppercase tracking-widest">Verified Providers Registered</p>
          </div>
          <div className="border-t sm:border-t-0 sm:border-x border-white/5 py-4 sm:py-0">
            <p className="font-mono font-extrabold text-4xl sm:text-5xl text-yellow-400">{stats.issues}+</p>
            <p className="text-[10px] text-zinc-500 mt-2 font-mono font-semibold uppercase tracking-widest">Civic Issues Resolved</p>
          </div>
          <div>
            <p className="font-mono font-extrabold text-4xl sm:text-5xl text-sky-400">{stats.volunteerHours}+</p>
            <p className="text-[10px] text-zinc-500 mt-2 font-mono font-semibold uppercase tracking-widest">Volunteer Hours Contributed</p>
          </div>
        </GlassCard>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Simple, Decentralized Workflow</h2>
          <p className="text-sm text-zinc-450 max-w-xl mx-auto font-medium">Get connected, solve immediate community needs, and track progress transparently.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4">
          <div className="space-y-3 relative p-4 bg-zinc-900/30 border border-white/5 rounded-xl">
            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 font-mono font-bold text-lg">1</div>
            <h3 className="font-bold text-zinc-200 text-base">Select Your Intent</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-semibold">Log in as a Seeker to contract help, register as a Provider to accept jobs, or access as an Authority to verify incident reports.</p>
          </div>
          <div className="space-y-3 relative p-4 bg-zinc-900/30 border border-white/5 rounded-xl">
            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-mono font-bold text-lg">2</div>
            <h3 className="font-bold text-zinc-200 text-base">Radius & Location Match</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-semibold">Our haversine geospatial index identifies options within 5-50km. Map visualization ensures pins represent physical addresses.</p>
          </div>
          <div className="space-y-3 relative p-4 bg-zinc-900/30 border border-white/5 rounded-xl">
            <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400 font-mono font-bold text-lg">3</div>
            <h3 className="font-bold text-zinc-200 text-base">Solve & Earn Rep</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-semibold">Complete contract tasks or report issues to earn verification badges, level up your profile, and receive 5-star ratings.</p>
          </div>
        </div>
      </section>

      {/* 4. POPULAR CATEGORIES */}
      <section className="space-y-12">
        <div className="flex flex-col sm:flex-row items-center justify-between max-w-6xl mx-auto px-4 gap-4">
          <div className="text-center sm:text-left space-y-2">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Popular Hyperlocal Services</h2>
            <p className="text-sm text-zinc-450 font-medium">Discover and hire trusted neighborhood professionals.</p>
          </div>
          <Link href="/marketplace" className="text-xs font-bold text-sky-400 hover:text-sky-300 font-mono flex items-center gap-1">
            Browse All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 max-w-6xl mx-auto px-4">
          {categories.map((cat, idx) => {
            const IconComponent = cat.icon;
            // Map category colors to sky blue and yellow gradients
            const themeColor = idx % 2 === 0 
              ? 'text-sky-400 bg-sky-500/10 border-sky-500/15' 
              : 'text-yellow-450 bg-yellow-500/10 border-yellow-500/15';

            return (
              <Link key={idx} href={`/marketplace?cat=${cat.slug}`}>
                <GlassCard hoverEffect={true} className="flex flex-col items-center justify-center p-5 text-center h-full border-white/10 bg-zinc-900/40 shadow-sm rounded-xl">
                  <div className={`p-3 rounded-lg border mb-3 ${themeColor}`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-bold text-zinc-200 block truncate w-full">{cat.name}</span>
                  <span className="text-[10px] text-zinc-500 mt-1 block font-mono font-semibold">{cat.count}</span>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. SUCCESS STORIES / TESTIMONIALS */}
      <section className="space-y-12 bg-zinc-900/25 py-12 rounded-xl border border-white/10 max-w-6xl mx-auto px-6 shadow-md">
        <div className="text-center space-y-3">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">Community Success Stories</h2>
          <p className="text-sm text-zinc-450 font-medium">Hear from local residents, small business operators, and administrative authorities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <GlassCard hoverEffect={false} className="bg-zinc-900/60 border-white/10 shadow-lg p-6">
            <div className="flex items-center gap-4 mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120" 
                alt="Ananya" 
                className="h-10 w-10 rounded-full border border-sky-500/30 object-cover" 
              />
              <div>
                <h4 className="text-sm font-bold text-zinc-200">Ananya Iyer</h4>
                <p className="text-[10px] text-sky-400 font-mono font-bold uppercase tracking-wider">Independent Programming Tutor</p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 italic leading-relaxed font-semibold">
              {'"Starting tutoring services locally in Kharghar was hard until ConnectHub. The location matching algorithm instantly connected me to neighborhood families needing coding lessons for their children. I earned a 4.8 rating and expanded my student base by 50% in just two months!"'}
            </p>
            <div className="flex gap-1 text-yellow-400 mt-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
            </div>
          </GlassCard>

          <GlassCard hoverEffect={false} className="bg-zinc-900/60 border-white/10 shadow-lg p-6">
            <div className="flex items-center gap-4 mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120" 
                alt="Priya" 
                className="h-10 w-10 rounded-full border border-yellow-500/30 object-cover" 
              />
              <div>
                <h4 className="text-sm font-bold text-zinc-200">Priya Sharma</h4>
                <p className="text-[10px] text-yellow-405 font-mono font-bold uppercase tracking-wider">Service Seeker (Kharghar)</p>
              </div>
            </div>
            <p className="text-xs text-zinc-400 italic leading-relaxed font-semibold">
              {'"We had a major kitchen piping leak on Sunday. I posted a request specifying budget and urgency on ConnectHub. Within minutes, Rohan, a plumber living only 0.5km away in Sector 12, accepted the request and solved it in 30 minutes. Extremely seamless experience."'}
            </p>
            <div className="flex gap-1 text-yellow-400 mt-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* 6. CIVIC IMPACT */}
      <section className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-sky-500/25 bg-sky-500/10 text-[11px] text-sky-400 font-mono font-bold uppercase tracking-wider">
            Community Leadership
          </div>
          <h2 className="font-display font-extrabold text-3xl text-white">
            Gamified Contributions: Earn Badges & Volunteer Points
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed font-medium">
            ConnectHub is not just a marketplace. We believe in collective responsibility. When you report public hazards (like broken street lights, potholes, or safety threats), or participate in local cleanliness drives, you earn **Volunteer Points**. 
          </p>
          <div className="space-y-3 pt-2 text-xs text-zinc-450 font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-sky-400 shrink-0" />
              <span>Unlock badges (e.g. <span className="text-yellow-400">Civic Champion</span>, <span className="text-sky-400">Safe Spotter</span>)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-sky-400 shrink-0" />
              <span className="font-mono">Top the monthly Kharghar Leaderboard grid</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-sky-400 shrink-0" />
              <span>Display verified volunteer credentials on your public profile</span>
            </div>
          </div>
        </div>
        
        <GlassCard hoverEffect={true} className="bg-zinc-900/60 border-white/10 shadow-lg relative overflow-hidden rounded-xl">
          <div className="absolute right-0 top-0 w-24 h-24 bg-sky-500/5 blur-3xl"></div>
          <h3 className="font-display font-bold text-lg text-zinc-150 mb-6 flex items-center gap-2 font-mono">
            <Award className="h-5 w-5 text-yellow-400" />
            Top Community Leaderboard
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-lg border border-yellow-500/25 bg-yellow-500/5 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="font-bold text-yellow-400 text-sm w-4">#1</span>
                <div>
                  <p className="font-bold text-zinc-200">Priya Sharma</p>
                  <p className="text-[10px] text-zinc-500 font-semibold font-sans">12 reports verified</p>
                </div>
              </div>
              <span className="font-extrabold text-yellow-400 font-display">180 pts</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg border border-white/5 bg-zinc-900/30 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="font-bold text-zinc-400 text-sm w-4">#2</span>
                <div>
                  <p className="font-bold text-zinc-200">Ananya Iyer</p>
                  <p className="text-[10px] text-zinc-500 font-semibold font-sans">8 coding workshops</p>
                </div>
              </div>
              <span className="font-extrabold text-zinc-300 font-display">150 pts</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg border border-white/5 bg-zinc-900/20 text-xs font-mono">
              <div className="flex items-center gap-3">
                <span className="font-bold text-zinc-550 text-sm w-4">#3</span>
                <div>
                  <p className="font-bold text-zinc-200">Rohan Mehta</p>
                  <p className="text-[10px] text-zinc-500 font-semibold font-sans">6 system resolutions</p>
                </div>
              </div>
              <span className="font-extrabold text-zinc-400 font-display">120 pts</span>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="space-y-12 max-w-4xl mx-auto px-4">
        <div className="text-center space-y-3">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-zinc-450 font-medium">Clear insights on privacy, geolocation calculations, and civic reporting.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index}
              className="border border-white/10 rounded-xl bg-zinc-900/40 overflow-hidden transition-colors shadow-sm"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full flex items-center justify-between p-5 text-left text-sm font-bold text-zinc-200 hover:bg-white/5 transition-colors cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown 
                  className={`h-4.5 w-4.5 text-zinc-500 transition-transform duration-200 ${
                    activeFaq === index ? 'transform rotate-180 text-sky-400' : ''
                  }`} 
                />
              </button>
              
              {activeFaq === index && (
                <div className="p-5 pt-0 text-xs text-zinc-400 leading-relaxed border-t border-white/5 bg-zinc-950/20 font-medium">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      
    </div>
  );
}
