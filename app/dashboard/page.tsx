'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { 
  Wrench, ShieldCheck, Plus, Sparkles, MessageSquare, 
  Check, X, ToggleLeft, ToggleRight, DollarSign, 
  Briefcase, Star, Clock, AlertTriangle, Send, 
  MapPin, PlusCircle, Trash, RefreshCw 
} from 'lucide-react';
import { dbService } from '../../services/db';
import { 
  Profile, ServiceRequest, CommunityIssue, 
  Service, ServiceCategory, IssueStatus, IssueCategory 
} from '../../types';
import GlassCard from '../../components/GlassCard';

// Dynamically import Leaflet Map to avoid SSR errors
const Map = dynamic(() => import('../../components/Map'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-80 rounded-xl bg-zinc-900/60 border border-white/10 flex items-center justify-center shadow-sm">
      <span className="text-xs text-zinc-450 font-mono">Loading Map View...</span>
    </div>
  )
});

export default function DashboardPage() {
  const router = useRouter();
  
  // States
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Seeker states
  const [seekerRequests, setSeekerRequests] = useState<ServiceRequest[]>([]);
  const [aiRecs, setAiRecs] = useState<Service[]>([]);
  
  // Provider states
  const [providerJobs, setProviderJobs] = useState<ServiceRequest[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  
  // Authority states
  const [issues, setIssues] = useState<CommunityIssue[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [announcementSuccess, setAnnouncementSuccess] = useState(false);
  const [updatingIssueId, setUpdatingIssueId] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<IssueStatus>('under_review');
  const [updateComment, setUpdateComment] = useState('');

  // Modals / Creators
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  
  // New Request Form
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqCat, setReqCat] = useState('');
  const [reqBudget, setReqBudget] = useState(250);
  const [reqUrgency, setReqUrgency] = useState<'low'|'medium'|'high'>('medium');
  const [reqDeadline, setReqDeadline] = useState('');
  const [reqAddress, setReqAddress] = useState('');

  // Fetch initial profile
  useEffect(() => {
    const init = async () => {
      const currentUser = await dbService.getCurrentUser();
      if (!currentUser) {
        router.push('/login');
        return;
      }
      setUser(currentUser);
      
      const cats = await dbService.getCategories();
      setCategories(cats);

      if (currentUser.role === 'seeker') {
        const reqs = await dbService.getRequests();
        setSeekerRequests(reqs.filter(r => r.seeker_id === currentUser.id));
        
        const recs = await dbService.getAIServiceRecommendations(currentUser.id);
        setAiRecs(recs);
      } else if (currentUser.role === 'provider') {
        const reqs = await dbService.getRequests();
        setProviderJobs(reqs.filter(r => r.status === 'open'));
        setSkills(currentUser.skills || []);
      } else if (currentUser.role === 'authority') {
        const allIssues = await dbService.getIssues();
        setIssues(allIssues);
      }
      setLoading(false);
    };
    init();
  }, [router]);

  // Actions
  const handleToggleAvailability = async () => {
    if (!user) return;
    const nextAvailability = user.availability === 'available' ? 'busy' : 'available';
    const updated = await dbService.updateProfile({ 
      id: user.id, 
      availability: nextAvailability 
    });
    setUser(updated);
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newSkill.trim()) return;
    const updatedSkills = [...skills, newSkill.trim()];
    const updated = await dbService.updateProfile({
      id: user.id,
      skills: updatedSkills
    });
    setSkills(updatedSkills);
    setUser(updated);
    setNewSkill('');
  };

  const handleRemoveSkill = async (indexToRemove: number) => {
    if (!user) return;
    const updatedSkills = skills.filter((_, idx) => idx !== indexToRemove);
    const updated = await dbService.updateProfile({
      id: user.id,
      skills: updatedSkills
    });
    setSkills(updatedSkills);
    setUser(updated);
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle || !reqDesc || !reqCat || !reqAddress) return;
    
    await dbService.postServiceRequest(
      reqTitle,
      reqDesc,
      reqCat,
      reqBudget,
      reqUrgency,
      reqDeadline || new Date(Date.now() + 3*24*3600*1000).toISOString().split('T')[0],
      reqAddress
    );

    // Refresh seeker requests
    const reqs = await dbService.getRequests();
    setSeekerRequests(reqs.filter(r => r.seeker_id === user?.id));

    // Reset Form
    setReqTitle('');
    setReqDesc('');
    setReqCat('');
    setReqBudget(250);
    setReqUrgency('medium');
    setReqDeadline('');
    setReqAddress('');
    setIsRequestModalOpen(false);
  };

  const handleUpdateIssueStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updatingIssueId || !updateComment) return;

    await dbService.updateIssueStatus(updatingIssueId, updateStatus, updateComment);
    
    // Refresh issues list
    const allIssues = await dbService.getIssues();
    setIssues(allIssues);

    // Reset status fields
    setUpdatingIssueId(null);
    setUpdateComment('');
  };

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement) return;
    
    // Broadcast notification
    dbService.sendNotification('user_seeker', 'Civil Alert Announcement', announcement, 'system');
    dbService.sendNotification('user_provider_1', 'Civil Alert Announcement', announcement, 'system');
    
    setAnnouncementSuccess(true);
    setAnnouncement('');
    setTimeout(() => setAnnouncementSuccess(false), 3000);
  };

  const handleAcceptJob = async () => {
    alert('You have accepted this task request! Chat room created with the client.');
    router.push('/chat');
  };

  if (loading || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin"></div>
        <p className="text-zinc-500 text-xs font-mono">Syncing Dashboard Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/10">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-md border border-sky-500/15 font-mono">
            {user.role} workspace
          </span>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-zinc-100 mt-2">
            Welcome back, {user.full_name}
          </h1>
          <p className="text-xs text-zinc-400 mt-1 font-mono">{user.location.address}</p>
        </div>
        
        {/* Dynamic Action Buttons depending on role */}
        <div className="flex items-center gap-2">
          {user.role === 'seeker' && (
            <>
              <button 
                onClick={() => setIsRequestModalOpen(true)}
                className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-xs font-bold text-black transition-all shadow-md hover:shadow-sky-500/15 hover:scale-[1.01]"
              >
                <Plus className="h-4 w-4" />
                Post Service Request
              </button>
              <Link 
                href="/issues"
                className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-xs font-bold text-red-400 transition-all"
              >
                <ShieldCheck className="h-4 w-4" />
                Report Civic Issue
              </Link>
            </>
          )}

          {user.role === 'provider' && (
            <button
              onClick={handleToggleAvailability}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-xs font-bold font-mono ${
                user.availability === 'available'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
              }`}
            >
              {user.availability === 'available' ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400 animate-pulse" />
                  Available for Jobs
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 text-yellow-400" />
                  Busy Status
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* -------------------- SEEKER VIEW -------------------- */}
      {user.role === 'seeker' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Job Requests */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-display font-bold text-lg text-zinc-100 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-sky-400" />
              Your Active Service Requests
            </h3>

            {seekerRequests.length > 0 ? (
              <div className="space-y-4">
                {seekerRequests.map((req) => (
                  <GlassCard key={req.id} hoverEffect={true} className="bg-zinc-900/60 border-white/10 shadow-lg">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-zinc-200 text-sm">{req.title}</h4>
                        <p className="text-xs text-zinc-450 mt-1 leading-relaxed truncate max-w-md font-medium">{req.description}</p>
                        
                        <div className="flex flex-wrap gap-2.5 mt-3 text-[10px] text-zinc-400 font-bold">
                          <span className="px-2 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/15 text-yellow-450 font-mono">
                            Budget: ₹{req.budget}
                          </span>
                          <span className={`px-2 py-0.5 rounded uppercase font-mono ${
                            req.urgency === 'high' ? 'bg-red-500/10 border border-red-500/20 text-red-400' :
                            req.urgency === 'medium' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-405' :
                            'bg-zinc-800 border border-white/5 text-zinc-400'
                          }`}>
                            Urgency: {req.urgency}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-sky-400 font-mono uppercase">
                            Status: {req.status}
                          </span>
                        </div>
                      </div>
                      <Link 
                        href={`/chat`}
                        className="p-2.5 rounded-xl border border-white/10 bg-zinc-950 hover:bg-zinc-900 text-sky-400 transition-colors"
                        title="Chat"
                      >
                        <MessageSquare className="h-4.5 w-4.5" />
                      </Link>
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : (
              <GlassCard hoverEffect={false} className="border-white/10 text-center py-10 bg-zinc-900/30">
                <p className="text-xs text-zinc-400 font-medium">You haven&apos;t posted any service requests yet.</p>
                <button 
                  onClick={() => setIsRequestModalOpen(true)}
                  className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-xs font-bold text-sky-400 transition-all font-mono"
                >
                  Create Request Now
                </button>
              </GlassCard>
            )}
          </div>

          {/* AI Recommendations Sidebar */}
          <div className="space-y-6">
            <h3 className="font-display font-bold text-lg text-zinc-100 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-400 animate-pulse" />
              AI Recommended Experts (Nearest)
            </h3>

            <div className="space-y-4">
              {aiRecs.map((rec) => (
                <GlassCard key={rec.id} hoverEffect={true} className="border-white/10 bg-zinc-900/60 shadow-lg p-4">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={rec.provider_avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${rec.provider_name}`} 
                      alt="avatar" 
                      className="h-10 w-10 rounded-full border border-sky-500/30 object-cover shadow-md" 
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs text-zinc-200 truncate">{rec.provider_name}</h4>
                      <p className="text-[10px] text-zinc-400 truncate mt-0.5 font-medium">{rec.title}</p>
                      
                      <div className="flex items-center gap-2 mt-1 text-[10px] font-mono">
                        <div className="flex items-center text-yellow-400 font-extrabold gap-0.5">
                          <Star className="h-3 w-3 fill-current" />
                          {rec.rating}
                        </div>
                        <span className="text-zinc-700">•</span>
                        <span className="text-sky-400 font-semibold">Dist: {rec.distance || 1.2}km</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={async () => {
                        await dbService.getOrCreateChatRoom(rec.provider_id);
                        router.push('/chat');
                      }}
                      className="w-full flex items-center justify-center gap-1 py-1.5 rounded-lg bg-zinc-950 border border-white/10 hover:bg-zinc-900 text-[10px] font-bold text-zinc-350 transition-colors"
                    >
                      <MessageSquare className="h-3 w-3 text-sky-400" />
                      Chat Now
                    </button>
                    <Link 
                      href="/marketplace"
                      className="w-full flex items-center justify-center py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/25 text-[10px] font-bold text-sky-400 transition-colors text-center"
                    >
                      View Details
                    </Link>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* -------------------- PROVIDER VIEW -------------------- */}
      {user.role === 'provider' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Analytics Graphs & Metrics */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-display font-bold text-lg text-zinc-100 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-yellow-400" />
              Earnings & Activity Analytics
            </h3>

            {/* Simulated Earnings SVG Graph */}
            <GlassCard hoverEffect={false} className="bg-zinc-900/60 border-white/10 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider font-mono">Estimated Revenue</p>
                  <p className="font-mono font-extrabold text-2xl text-zinc-100 mt-1">₹12,450</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                  +12.4% Monthly
                </span>
              </div>
              
              {/* SVG vector graph line chart */}
              <div className="w-full h-32 relative bg-zinc-950/40 rounded-xl p-2 border border-white/5">
                <svg className="w-full h-full" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path 
                    d="M 0 8 Q 20 6, 40 4 T 80 2 T 100 0.5" 
                    fill="none" 
                    stroke="url(#gradient-line)" 
                    strokeWidth="0.8" 
                  />
                  <defs>
                    <linearGradient id="gradient-line" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#FACC15" />
                    </linearGradient>
                  </defs>
                </svg>
                {/* Graph overlay tags */}
                <div className="absolute inset-x-0 bottom-1 flex justify-between px-2 text-[8px] text-zinc-400 font-mono pt-1 border-t border-white/5">
                  <span>Week 1</span>
                  <span>Week 2</span>
                  <span>Week 3</span>
                  <span>Week 4</span>
                </div>
              </div>
            </GlassCard>

            {/* Job Board Feed */}
            <div className="space-y-4">
              <h4 className="font-display font-bold text-sm text-zinc-200">Incoming Neighborhood Requests (Skills Matched)</h4>
              
              {providerJobs.length > 0 ? (
                <div className="space-y-3">
                  {providerJobs.map((job) => (
                    <GlassCard key={job.id} hoverEffect={true} className="bg-zinc-900/60 border-white/10 shadow-lg p-4">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20 text-[9px] text-sky-400 uppercase font-bold font-mono">
                              PLUMBING
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono font-medium">Distance: 0.5km</span>
                          </div>
                          <h5 className="font-bold text-xs text-zinc-250 mt-2">{job.title}</h5>
                          <p className="text-[10px] text-zinc-450 mt-1 font-medium">{job.description}</p>
                          <p className="text-[10px] font-bold text-yellow-450 mt-2 font-mono">Budget Offered: ₹{job.budget}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={handleAcceptJob}
                            className="p-1.5 rounded-lg bg-gradient-to-r from-sky-400 to-yellow-400 hover:shadow-sky-500/15 text-black transition-all hover:scale-[1.02] shadow-md font-bold cursor-pointer"
                            title="Accept Request"
                          >
                            <Check className="h-4 w-4 text-black" />
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-zinc-550 py-4 text-center font-mono">No open match service requests in your area.</p>
              )}
            </div>
          </div>

          {/* Profile skills & certificates setup */}
          <div className="space-y-6">
            <h3 className="font-display font-bold text-lg text-zinc-150 flex items-center gap-2">
              <Wrench className="h-5 w-5 text-sky-400" />
              Manage Skills Portfolio
            </h3>

            <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 shadow-lg p-5 space-y-4">
              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input 
                  type="text" 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g. Pipe welding"
                  className="w-full bg-zinc-950/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-all shadow-inner"
                />
                <button 
                  type="submit"
                  className="px-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 text-xs font-bold transition-all shadow-md flex items-center justify-center cursor-pointer"
                >
                  <PlusCircle className="h-4.5 w-4.5" />
                </button>
              </form>

              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? (
                  skills.map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-white/10 bg-zinc-950/50 text-[10px] text-zinc-300 font-mono"
                    >
                      {skill}
                      <button 
                        onClick={() => handleRemoveSkill(idx)}
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash className="h-3 w-3" />
                      </button>
                    </span>
                  ))
                ) : (
                  <p className="text-[10px] text-zinc-500 italic font-mono">No skills configured. Add some above.</p>
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      )}

      {/* -------------------- AUTHORITY VIEW -------------------- */}
      {user.role === 'authority' && (
        <div className="space-y-8">
          
          {/* Authority metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <GlassCard hoverEffect={false} className="p-4 bg-zinc-900/60 border-white/10 shadow-lg text-center">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono">Incident Reports</p>
              <p className="font-mono font-extrabold text-2xl text-zinc-150 mt-1">{issues.length}</p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-4 bg-zinc-900/60 border-white/10 shadow-lg text-center">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono">Resolved Tickets</p>
              <p className="font-mono font-extrabold text-2xl text-emerald-450 mt-1">
                {issues.filter(i => i.status === 'resolved').length}
              </p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-4 bg-zinc-900/60 border-white/10 shadow-lg text-center">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono">Pending Inspection</p>
              <p className="font-mono font-extrabold text-2xl text-red-405 mt-1">
                {issues.filter(i => i.status === 'reported').length}
              </p>
            </GlassCard>
            <GlassCard hoverEffect={false} className="p-4 bg-zinc-900/60 border-white/10 shadow-lg text-center">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono">Avg Repair Speed</p>
              <p className="font-mono font-extrabold text-2xl text-sky-400 mt-1">1.8 Days</p>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Incident Listing Table */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="font-display font-bold text-base text-zinc-200 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-405 animate-pulse" />
                Community Incident Logs
              </h3>

              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {issues.map((issue) => (
                  <GlassCard 
                    key={issue.id} 
                    hoverEffect={false} 
                    className={`bg-zinc-900/60 border-white/10 shadow-lg ${
                      updatingIssueId === issue.id ? 'border-sky-500/35 shadow-sky-500/5' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-extrabold tracking-wider font-mono ${
                            issue.priority === 'critical' ? 'bg-red-500/10 border border-red-500/20 text-red-400 animate-pulse' :
                            issue.priority === 'high' ? 'bg-amber-500/10 border border-amber-500/20 text-yellow-405' :
                            'bg-zinc-800 border border-white/5 text-zinc-400'
                          }`}>
                            {issue.priority}
                          </span>
                          <span className="text-[10px] text-zinc-400 uppercase font-extrabold tracking-widest font-mono">{issue.category}</span>
                        </div>
                        <h4 className="font-bold text-xs text-zinc-200 mt-2">{issue.title}</h4>
                        <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed font-medium">{issue.description}</p>
                        <p className="text-[10px] text-zinc-500 mt-1.5 flex items-center gap-1 font-mono">
                          <MapPin className="h-3 w-3 text-sky-400 shrink-0" />
                          {issue.location.address}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className={`text-[9px] uppercase font-mono font-extrabold px-2 py-0.5 rounded ${
                          issue.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400' :
                          issue.status === 'under_review' ? 'bg-sky-500/10 text-sky-400' :
                          'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {issue.status}
                        </span>

                        <button
                          onClick={() => {
                            setUpdatingIssueId(updatingIssueId === issue.id ? null : issue.id);
                            setUpdateStatus(issue.status);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-950 border border-white/10 hover:bg-zinc-900 text-[9px] font-bold text-zinc-350 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3 animate-spin-slow text-sky-400" />
                          Update Status
                        </button>
                      </div>
                    </div>

                    {/* Status Update Form Overlay */}
                    {updatingIssueId === issue.id && (
                      <form onSubmit={handleUpdateIssueStatus} className="mt-4 p-4 rounded-xl bg-zinc-950/80 border border-white/10 space-y-3 shadow-inner">
                        <div className="flex items-center gap-3">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase font-mono">Next status:</label>
                          <select 
                            value={updateStatus}
                            onChange={(e) => setUpdateStatus(e.target.value as IssueStatus)}
                            className="bg-zinc-900 border border-white/10 rounded p-1 text-[10px] text-zinc-200 focus:outline-none focus:border-sky-500"
                          >
                            <option value="under_review">Under Review</option>
                            <option value="assigned">Assigned</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase font-mono">Action details comment:</label>
                          <textarea
                            required
                            value={updateComment}
                            onChange={(e) => setUpdateComment(e.target.value)}
                            placeholder="Describe dispatch details or proof of clearing"
                            className="w-full h-16 bg-zinc-900 border border-white/10 rounded p-2 text-[10px] text-zinc-250 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setUpdatingIssueId(null)}
                            className="px-2.5 py-1 rounded bg-zinc-800 text-[9px] font-bold text-zinc-400 border border-white/10"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 rounded bg-gradient-to-r from-sky-400 to-yellow-400 text-black text-[9px] font-bold shadow-md hover:scale-[1.01]"
                          >
                            Save Update
                          </button>
                        </div>
                      </form>
                    )}
                  </GlassCard>
                ))}
              </div>
            </div>

            {/* Right sidebar maps view & Alerts Composer */}
            <div className="space-y-6">
              <h3 className="font-display font-bold text-base text-zinc-200 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-yellow-400" />
                Live Incident Map View
              </h3>

              <div className="h-72 w-full rounded-xl overflow-hidden border border-white/10 shadow-xl">
                <Map 
                  center={[19.0269, 73.0698]}
                  zoom={12}
                  interactive={true}
                  markers={issues.map(i => ({
                    id: i.id,
                    lat: i.location.lat,
                    lng: i.location.lng,
                    title: i.title,
                    description: i.description,
                    color: i.status === 'resolved' ? '#10B981' : i.priority === 'critical' ? '#EF4444' : '#F59E0B'
                  }))}
                />
              </div>

              {/* Announcements Composer */}
              <GlassCard hoverEffect={false} className="bg-zinc-900/60 border-white/10 shadow-lg space-y-4">
                <h4 className="font-bold text-xs text-zinc-250">Compose Civil Broadcast Announcement</h4>
                
                {announcementSuccess && (
                  <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono">
                    Alert broadcasted to all seeker/provider feeds.
                  </div>
                )}

                <form onSubmit={handleSendAnnouncement} className="space-y-2">
                  <textarea
                    required
                    value={announcement}
                    onChange={(e) => setAnnouncement(e.target.value)}
                    placeholder="Broadcast weather warnings, civil cleaning alerts, road closures..."
                    className="w-full h-20 bg-zinc-950/60 border border-white/10 rounded-xl p-2.5 text-[10px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 focus:bg-zinc-950 transition-all shadow-inner"
                  />
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1 py-2.5 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-black text-[10px] font-bold transition-all shadow-md cursor-pointer hover:scale-[1.01]"
                  >
                    <Send className="h-3 w-3" />
                    Send Broadcast Alert
                  </button>
                </form>
              </GlassCard>
            </div>

          </div>
        </div>
      )}

      {/* -------------------- DYNAMIC MODALS -------------------- */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <GlassCard hoverEffect={false} className="w-full max-w-lg bg-zinc-950 border border-white/10 shadow-2xl p-6 space-y-4 rounded-xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <h3 className="font-display font-bold text-sm text-zinc-150">Post Hyperlocal Service Request</h3>
              <button 
                onClick={() => setIsRequestModalOpen(false)}
                className="text-zinc-450 hover:text-zinc-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-3.5 text-xs text-zinc-400">
              
              {/* Title */}
              <div className="space-y-1">
                <label className="font-mono block text-zinc-450">Request Heading / Title</label>
                <input 
                  type="text"
                  required
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder="e.g. Broken Bathroom Tap leakage fix"
                  className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-900 transition-all shadow-inner"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-mono block text-zinc-450">Detailed Description</label>
                <textarea 
                  required
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  placeholder="Describe plumbing, tools required, dates availability"
                  className="w-full h-20 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-900 transition-all shadow-inner"
                />
              </div>

              {/* Category, Budget, Urgency */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-mono block text-zinc-450">Category</label>
                  <select
                    required
                    value={reqCat}
                    onChange={(e) => setReqCat(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="">Choose...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-mono block text-zinc-450">Budget (₹)</label>
                  <input 
                    type="number"
                    required
                    value={reqBudget}
                    onChange={(e) => setReqBudget(parseInt(e.target.value))}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono block text-zinc-450">Urgency</label>
                  <select
                    value={reqUrgency}
                    onChange={(e) => setReqUrgency(e.target.value as 'low'|'medium'|'high')}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-2 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              {/* Deadline & Location */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-mono block text-zinc-450">Deadline</label>
                  <input 
                    type="date"
                    value={reqDeadline}
                    onChange={(e) => setReqDeadline(e.target.value)}
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-mono block text-zinc-450">Street Address</label>
                  <input 
                    type="text"
                    required
                    value={reqAddress}
                    onChange={(e) => setReqAddress(e.target.value)}
                    placeholder="Sector 20, Kharghar"
                    className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 focus:bg-zinc-900 transition-all"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-750 border border-white/10 text-xs font-bold text-zinc-400 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5.5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-xs font-bold text-black transition-all shadow-md cursor-pointer hover:scale-[1.01]"
                >
                  Publish Request
                </button>
              </div>

            </form>
          </GlassCard>
        </div>
      )}

    </div>
  );
}
