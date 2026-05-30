'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  User, Mail, MapPin, Award, Shield, Check, 
  Star, Briefcase, Plus, Trash, Globe, ShieldAlert 
} from 'lucide-react';
import { dbService } from '../../services/db';
import { Profile, Badge } from '../../types';
import GlassCard from '../../components/GlassCard';

export default function ProfilePage() {
  const router = useRouter();

  // Sync state
  const [user, setUser] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit fields
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [address, setAddress] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [experience, setExperience] = useState<number>(0);
  
  // Custom skills editing
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState(false);

  useEffect(() => {
    const init = async () => {
      const currentUser = await dbService.getCurrentUser();
      if (!currentUser) {
        router.push('/login');
        return;
      }
      setUser(currentUser);
      setFullName(currentUser.full_name);
      setBio(currentUser.bio || '');
      setAddress(currentUser.location.address);
      setAvatarUrl(currentUser.avatar_url || '');
      setExperience(currentUser.experience_years || 0);
      setSkills(currentUser.skills || []);

      const listBadges = await dbService.getBadges();
      setBadges(listBadges);
      setLoading(false);
    };
    init();
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const updated = await dbService.updateProfile({
      id: user.id,
      full_name: fullName,
      bio,
      location: { ...user.location, address },
      avatar_url: avatarUrl,
      experience_years: user.role === 'provider' ? experience : undefined,
      skills: user.role === 'provider' ? skills : undefined
    });

    setUser(updated);
    setUpdateSuccess(true);
    setTimeout(() => setUpdateSuccess(false), 2000);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillInput.trim() || skills.includes(skillInput.trim())) return;
    setSkills([...skills, skillInput.trim()]);
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin"></div>
        <p className="text-zinc-500 text-xs font-mono">Reading user profile files...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4 max-w-6xl mx-auto">
      
      {/* Header banner */}
      <div className="relative h-32 rounded-xl overflow-hidden border border-white/10 bg-gradient-to-r from-sky-400 to-yellow-400 shadow-lg">
        <div className="absolute right-0 top-0 w-40 h-40 bg-white/5 blur-[80px] rounded-full"></div>
        <div className="absolute left-0 bottom-0 w-40 h-40 bg-white/5 blur-[80px] rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 -mt-20 px-4 relative z-10">
        
        {/* Sidebar avatar & stats */}
        <div className="space-y-6">
          <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 p-6 flex flex-col items-center text-center shadow-lg rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.full_name}`} 
              alt="avatar" 
              className="h-24 w-24 rounded-full border-2 border-sky-500/30 object-cover shadow-md" 
            />
            
            <h3 className="font-display font-extrabold text-lg text-zinc-100 mt-4">{user.full_name}</h3>
            <span className="text-[10px] uppercase font-bold tracking-widest text-sky-400 font-mono mt-1">{user.role}</span>
            <p className="text-[11px] text-zinc-400 mt-2 max-w-xs leading-relaxed font-medium">{bio || 'No bio configured yet.'}</p>
            
            {/* Gamification summary */}
            <div className="w-full border-t border-white/5 mt-5 pt-5 grid grid-cols-2 gap-4">
              <div className="border-r border-white/5">
                <p className="font-mono font-bold text-lg text-yellow-400">{user.volunteer_points}</p>
                <span className="text-[9px] uppercase font-bold text-zinc-500 font-mono">Volunteer Pts</span>
              </div>
              <div>
                <p className="font-mono font-bold text-lg text-sky-400">{user.community_score}</p>
                <span className="text-[9px] uppercase font-bold text-zinc-500 font-mono">Civic Score</span>
              </div>
            </div>

            {/* Provider rating badge */}
            {user.role === 'provider' && (
              <div className="w-full border-t border-white/5 mt-5 pt-5 flex items-center justify-between text-xs font-semibold">
                <span className="text-zinc-400 font-mono">Reputation Rating</span>
                <div className="flex items-center text-yellow-400 font-mono font-extrabold gap-0.5 border border-yellow-500/15 bg-yellow-500/10 px-2.5 py-0.5 rounded-lg">
                  <Star className="h-3.5 w-3.5 fill-current text-yellow-405" />
                  {user.rating}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Badges Collection */}
          <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 p-6 space-y-4 shadow-lg rounded-xl">
            <h4 className="font-display font-semibold text-sm text-zinc-200 flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-yellow-400" />
              Unlocked Badges & Achievements
            </h4>
            
            <div className="grid grid-cols-1 gap-3">
              {badges.map((badge) => {
                // Simulation unlocked condition based on volunteer points
                const isUnlocked = 
                  (badge.id === 'b1' && user.volunteer_points >= 0) ||
                  (badge.id === 'b2' && user.volunteer_points >= 100) ||
                  (badge.id === 'b3' && user.role === 'provider' && user.rating >= 4.8);

                return (
                  <div 
                    key={badge.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                      isUnlocked 
                        ? 'border-yellow-500/20 bg-yellow-500/5 text-yellow-400' 
                        : 'border-white/5 bg-zinc-950/40 opacity-30 text-zinc-500'
                    }`}
                  >
                    <div className={`p-2 rounded-lg border ${badge.color} shrink-0`}>
                      <Shield className="h-4 w-4 animate-pulse" />
                    </div>
                    <div>
                      <h5 className="font-semibold text-xs text-zinc-200">{badge.name}</h5>
                      <p className="text-[10px] text-zinc-450 mt-0.5 font-medium">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Profile forms container */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 p-8 space-y-6 shadow-lg rounded-xl">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <h3 className="font-display font-bold text-sm text-zinc-250">General Account Settings</h3>
              {updateSuccess && (
                <span className="flex items-center gap-1 text-[10px] text-emerald-450 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 font-mono animate-pulse">
                  <Check className="h-3.5 w-3.5 text-emerald-450" />
                  Settings Synced
                </span>
              )}
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs text-zinc-400">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono text-zinc-450">Full Name</label>
                  <input 
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-colors shadow-inner"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono text-zinc-450">Avatar Image URL</label>
                  <input 
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-colors shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-zinc-450">Bio / Details Summary</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your community involvement or skill fields details..."
                  className="w-full h-20 bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-colors shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-mono text-zinc-450">Street Address</label>
                  <input 
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-colors shadow-inner"
                  />
                </div>

                {user.role === 'provider' && (
                  <div className="space-y-1">
                    <label className="font-mono text-zinc-450">Years of Experience</label>
                    <input 
                      type="number"
                      value={experience}
                      onChange={(e) => setExperience(parseInt(e.target.value))}
                      className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-colors shadow-inner"
                    />
                  </div>
                )}
              </div>

              {/* Provider skill edit panel */}
              {user.role === 'provider' && (
                <div className="space-y-3.5 border-t border-white/5 pt-4">
                  <h4 className="font-semibold text-zinc-200 font-mono">Refine Skills Deck</h4>
                  
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="e.g. Master pipe soldering"
                      className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors shadow-inner"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="px-4 rounded-xl bg-zinc-800 border border-white/10 hover:bg-zinc-750 text-zinc-350 text-xs font-semibold cursor-pointer font-mono"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span 
                        key={index} 
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-500/20 bg-sky-500/10 text-[10px] text-sky-400 font-mono font-semibold"
                      >
                        {skill}
                        <button 
                          type="button" 
                          onClick={() => handleRemoveSkill(skill)}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer font-bold"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-black hover:shadow-sky-500/15 text-xs font-bold transition-all shadow-md hover:scale-[1.01] cursor-pointer"
              >
                Save Account Profile
              </button>

            </form>
          </GlassCard>
        </div>

      </div>

    </div>
  );
}
