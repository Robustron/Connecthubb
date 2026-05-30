import Link from 'next/link';
import { Wrench, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="w-full border-t border-white/10 bg-black/50 py-12 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Logo Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-sky-400 to-yellow-450 shadow-md">
                <Wrench className="h-4.5 w-4.5 text-black" />
              </div>
              <span className="font-display font-bold text-lg text-zinc-100">
                Connect<span className="text-yellow-400">Hub</span>
              </span>
            </Link>
            <p className="text-xs text-zinc-450 leading-relaxed font-medium">
              Hyperlocal service marketplace and civic reporting platform. Connecting neighbors, service providers, and town administrators to build stronger, cleaner, and safer environments.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-xs text-zinc-300 uppercase tracking-widest mb-4 font-mono">Marketplace</h4>
            <ul className="space-y-2 text-xs text-zinc-450 font-semibold">
              <li><Link href="/marketplace?cat=plumbing" className="hover:text-sky-400 transition-colors">Plumbing Fixes</Link></li>
              <li><Link href="/marketplace?cat=electrical" className="hover:text-sky-400 transition-colors">Electrical Repairs</Link></li>
              <li><Link href="/marketplace?cat=cleaning" className="hover:text-sky-400 transition-colors">Cleaning & Sanitization</Link></li>
              <li><Link href="/marketplace?cat=tutoring" className="hover:text-sky-400 transition-colors">Academic Tutoring</Link></li>
            </ul>
          </div>

          {/* Community Issues */}
          <div>
            <h4 className="font-display font-bold text-xs text-zinc-300 uppercase tracking-widest mb-4 font-mono">Incidents & Issues</h4>
            <ul className="space-y-2 text-xs text-zinc-450 font-semibold">
              <li><Link href="/issues?cat=potholes" className="hover:text-sky-400 transition-colors">Road Potholes</Link></li>
              <li><Link href="/issues?cat=streetlights" className="hover:text-sky-400 transition-colors">Broken Streetlights</Link></li>
              <li><Link href="/issues?cat=garbage" className="hover:text-sky-400 transition-colors">Garbage Overflow</Link></li>
              <li><Link href="/issues?cat=safety" className="hover:text-sky-400 transition-colors">Public Safety Concerns</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-white/5 mt-10 pt-6 text-[11px] text-zinc-500 font-semibold">
          <p>&copy; {new Date().getFullYear()} ConnectHub Inc. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Made with <Heart className="h-3 w-3 text-red-500 fill-red-500" /> for Indian Communities.
          </p>
        </div>
      </div>
    </footer>
  );
}
