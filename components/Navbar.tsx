'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Wrench, MessageSquare, Bell, LogOut, User, 
  LayoutDashboard, Menu, X, ShieldAlert, Award 
} from 'lucide-react';
import { dbService } from '../services/db';
import { Profile, Notification } from '../types';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  
  const [user, setUser] = useState<Profile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Sync auth state
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await dbService.getCurrentUser();
      setUser(currentUser);
      if (currentUser) {
        const notifs = await dbService.getNotifications(currentUser.id);
        setNotifications(notifs);
      } else {
        setNotifications([]);
      }
    };

    fetchUser();
    
    // Set up polling for mock database/notifications updates
    const interval = setInterval(fetchUser, 3000);
    return () => clearInterval(interval);
  }, [pathname]);

  // Click outside listener to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await dbService.logout();
    setUser(null);
    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
    router.push('/');
  };

  const handleMarkNotifRead = async () => {
    if (!user) return;
    await dbService.markNotificationsAsRead(user.id);
    const updated = await dbService.getNotifications(user.id);
    setNotifications(updated);
  };

  const unreadNotifs = notifications?.filter(n => !n.read) || [];

  const navLinks = [
    { href: '/marketplace', label: 'Services', icon: Wrench },
    { href: '/issues', label: 'Community Issues', icon: ShieldAlert },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-sky-400 to-yellow-450 shadow-md shadow-sky-500/10 group-hover:scale-102 transition-transform duration-300">
                <Wrench className="h-5 w-5 text-black" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-300 bg-clip-text text-transparent">
                Connect<span className="text-yellow-400">Hub</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                    isActive 
                      ? 'text-sky-400' 
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* User Section & Dropdowns */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                {/* Chat link */}
                <Link
                  href="/chat"
                  className={`relative p-2 text-zinc-400 hover:text-zinc-100 transition-colors rounded-lg hover:bg-white/5 ${
                    pathname === '/chat' ? 'text-sky-400 bg-white/5' : ''
                  }`}
                  title="Messages"
                >
                  <MessageSquare className="h-5 w-5" />
                </Link>

                {/* Notifications Center */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => {
                      setIsNotifDropdownOpen(!isNotifDropdownOpen);
                      if (!isNotifDropdownOpen) handleMarkNotifRead();
                    }}
                    className={`relative p-2 text-zinc-400 hover:text-zinc-100 transition-colors rounded-lg hover:bg-white/5 ${
                      isNotifDropdownOpen ? 'bg-white/5' : ''
                    }`}
                  >
                    <Bell className="h-5 w-5" />
                    {unreadNotifs.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown Menu */}
                  {isNotifDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl glass-panel-heavy border border-white/10 p-4 shadow-xl z-50 bg-zinc-950/95 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                        <span className="font-bold text-sm text-zinc-200">Notifications</span>
                        <span className="text-xs text-zinc-450 font-mono">{unreadNotifs.length} unread</span>
                      </div>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {notifications && notifications.length > 0 ? (
                          notifications.map((notif) => (
                            <div 
                              key={notif.id} 
                              className={`p-2.5 rounded-lg border border-white/5 text-xs bg-zinc-900/40`}
                            >
                              <div className="flex justify-between items-start font-semibold text-zinc-200">
                                <span>{notif.title}</span>
                                <span className="text-[10px] text-zinc-500 font-mono font-normal">
                                  {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-zinc-400 mt-1">{notif.content}</p>
                            </div>
                          ))
                        ) : (
                          <div className="py-6 text-center text-xs text-zinc-500 font-mono">No notifications yet</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Shortcut */}
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all font-mono ${
                    pathname.startsWith('/dashboard')
                      ? 'bg-sky-500/10 border-sky-500/20 text-sky-400'
                      : 'border-white/10 hover:border-white/20 text-zinc-400 hover:text-zinc-200 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Link>

                {/* Profile Settings Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`}
                      alt="avatar"
                      className="h-8 w-8 rounded-full border border-sky-500/30 object-cover shadow-sm"
                    />
                  </button>

                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl glass-panel-heavy border border-white/10 p-2 shadow-xl z-50 bg-zinc-950/95 animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                        <p className="text-sm font-bold text-zinc-200 leading-tight truncate">{user.full_name}</p>
                        <p className="text-[9px] uppercase font-bold text-sky-400 mt-1 tracking-wider font-mono">{user.role}</p>
                        {user.role === 'seeker' && (
                          <div className="flex items-center gap-1 text-[11px] text-yellow-450 font-mono mt-1">
                            <Award className="h-3 w-3" />
                            <span>{user.volunteer_points} Vol. Points</span>
                          </div>
                        )}
                      </div>
                      
                      <Link
                        href={`/profile`}
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-zinc-400 hover:text-zinc-250 hover:bg-white/5 transition-colors"
                      >
                        <User className="h-4 w-4" />
                        My Profile
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-xs font-bold text-zinc-400 hover:text-zinc-100 px-3 py-2 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="text-xs font-bold bg-gradient-to-r from-sky-400 to-yellow-400 text-black px-4.5 py-2.5 rounded-lg hover:shadow-[0_4px_15px_rgba(56,189,248,0.2)] transition-all hover:scale-[1.01]"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-3">
            {user && (
              <Link href="/chat" className="p-1.5 text-zinc-400 hover:text-zinc-100">
                <MessageSquare className="h-5 w-5" />
              </Link>
            )}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-zinc-400 hover:text-zinc-100 p-1 cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Draw */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass-panel-heavy border-t border-white/10 px-4 py-4 space-y-3 z-40 relative bg-zinc-950/95 animate-in slide-in-from-top-5 duration-200">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-zinc-100 py-2"
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
          
          {user ? (
            <div className="border-t border-white/5 pt-3 space-y-2">
              <div className="flex items-center gap-3 px-1 py-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`}
                  alt="avatar"
                  className="h-9 w-9 rounded-full object-cover border border-white/5"
                />
                <div>
                  <p className="text-sm font-bold text-zinc-200">{user.full_name}</p>
                  <p className="text-[10px] text-sky-400 uppercase font-bold tracking-wider font-mono">{user.role}</p>
                </div>
              </div>

              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-zinc-100 py-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <Link
                href="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-zinc-100 py-2"
              >
                <User className="h-4 w-4" />
                My Profile
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 text-sm font-semibold text-red-400 py-2 text-left cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="border-t border-white/5 pt-4 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-center text-sm font-bold text-zinc-450 hover:text-zinc-100 py-2 rounded-lg bg-white/5"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-center text-sm font-bold bg-gradient-to-r from-sky-400 to-yellow-400 text-black py-2.5 rounded-lg"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
