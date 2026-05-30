'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  AlertTriangle, MapPin, Sparkles, Clock, Check, 
  ChevronRight, Flag, ShieldAlert, Award, FileText 
} from 'lucide-react';
import { dbService } from '../../services/db';
import { CommunityIssue, Profile, IssueCategory } from '../../types';
import GlassCard from '../../components/GlassCard';

// Dynamic import for Leaflet
const Map = dynamic(() => import('../../components/Map'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-96 rounded-xl bg-zinc-900/60 border border-white/10 flex items-center justify-center">
      <span className="text-xs text-zinc-450 font-mono">Loading Interactive Map Layer...</span>
    </div>
  )
});

export default function IssuesPage() {
  // Sync States
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [issues, setIssues] = useState<CommunityIssue[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  // Submit Issue Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IssueCategory>('potholes');
  const [priority, setPriority] = useState<CommunityIssue['priority']>('medium');
  const [address, setAddress] = useState('');
  const [markerLat, setMarkerLat] = useState(19.0269);
  const [markerLng, setMarkerLng] = useState(73.0698);

  // AI Mock Log alerts
  const [aiClassResult, setAiClassResult] = useState('');
  const [aiModerationClean, setAiModerationClean] = useState(true);
  const [showAiLogs, setShowAiLogs] = useState(false);
  const [formSubmittedSuccess, setFormSubmittedSuccess] = useState(false);

  useEffect(() => {
    const init = async () => {
      const user = await dbService.getCurrentUser();
      setCurrentUser(user);

      const allIssues = await dbService.getIssues();
      setIssues(allIssues);
    };
    init();
  }, []);

  // Map Click coordinate setter
  const handleMapClick = (lat: number, lng: number) => {
    setMarkerLat(lat);
    setMarkerLng(lng);
    // Reverse Geocoding simulation text
    setAddress(`Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)} (Kharghar Pin)`);
  };

  // Submit Issue handler
  const handleSubmitIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !address) return;

    // Simulate AI categorizer triggering
    setShowAiLogs(true);
    setAiClassResult(`Auto classification output: '${category}' (96% Confidence)`);
    setAiModerationClean(true);

    setTimeout(async () => {
      await dbService.postCommunityIssue(
        title,
        description,
        category,
        address,
        priority,
        { lat: markerLat, lng: markerLng }
      );

      // Refresh list
      const allIssues = await dbService.getIssues();
      setIssues(allIssues);

      // Reset
      setTitle('');
      setDescription('');
      setAddress('');
      setFormSubmittedSuccess(true);
      setShowAiLogs(false);

      setTimeout(() => setFormSubmittedSuccess(false), 3000);
    }, 1500);
  };

  const filteredIssues = activeCategory === 'all' 
    ? issues 
    : issues.filter(i => i.category === activeCategory);

  return (
    <div className="space-y-8 py-4">
      
      {/* Header text */}
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-zinc-100">Community Grievance Reporting</h1>
        <p className="text-xs text-zinc-400 mt-1 font-mono">
          Report road damage, lighting issues, and safety hazards. Earn Volunteer points for helping improve our municipality.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Issue submission form */}
        <div className="lg:col-span-1 space-y-6">
          <h3 className="font-display font-semibold text-lg text-zinc-200 flex items-center gap-2">
            <FileText className="h-5 w-5 text-sky-400" />
            File New Incident Report
          </h3>

          <GlassCard hoverEffect={false} className="border-white/10 bg-zinc-900/60 p-6 space-y-4 shadow-lg rounded-xl">
            {formSubmittedSuccess && (
              <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-400 flex items-center gap-2 font-mono">
                <Check className="h-4.5 w-4.5 animate-bounce text-emerald-400" />
                <div>
                  <p className="font-bold">Incident Successfully Reported!</p>
                  <p className="text-[10px] text-zinc-550 mt-0.5">Municipal authorities notified. Earned +15 Community Points!</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitIssue} className="space-y-3.5 text-xs text-zinc-400">
              
              <div className="space-y-1">
                <label className="font-semibold text-zinc-300 font-mono">Issue Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (e.target.value.toLowerCase().includes('hole')) setCategory('potholes');
                    else if (e.target.value.toLowerCase().includes('light')) setCategory('streetlights');
                    else if (e.target.value.toLowerCase().includes('garbage')) setCategory('garbage');
                  }}
                  placeholder="e.g. Deep pothole on lane 3"
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-300 font-mono">Describe Hazard Detail</label>
                <textarea 
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide precise location, scale of damage, risk to motorists"
                  className="w-full h-20 bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-300 font-mono">Incident Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as IssueCategory)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="potholes">Pothole Damage</option>
                    <option value="streetlights">Broken Streetlights</option>
                    <option value="garbage">Garbage Pile Overflow</option>
                    <option value="water_leakage">Pipeline Leakage</option>
                    <option value="road_damage">Road Damage</option>
                    <option value="safety">Public Safety Hazard</option>
                    <option value="other">Other Grievance</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-300 font-mono">Urgency Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as CommunityIssue['priority'])}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="critical">Critical Risk</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-300 block font-mono">Locate Pin on Map (Tap map to select coords)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    required
                    readOnly
                    value={address}
                    placeholder="Click on map layer to populate coords"
                    className="w-full bg-zinc-950/70 border border-white/10 rounded-xl px-3 py-2 text-[10px] text-zinc-400 cursor-not-allowed font-mono"
                  />
                </div>
              </div>

              {showAiLogs && (
                <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl space-y-1.5 text-[10px] text-sky-400 font-mono">
                  <p className="font-bold flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-sky-400 animate-spin" />
                    AI Engine Processing Scan:
                  </p>
                  <p>• {aiClassResult || 'Categorizing inputs...'}</p>
                  <p>• Content Moderation scan: Safe (0% Spam index)</p>
                </div>
              )}

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 text-black hover:shadow-sky-500/15 text-xs font-bold transition-all shadow-md cursor-pointer hover:scale-[1.01]"
              >
                <AlertTriangle className="h-4 w-4" />
                Submit Incident Report
              </button>

            </form>
          </GlassCard>
        </div>

        {/* Live Maps View & Incidents logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-semibold text-lg text-zinc-200 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-sky-400" />
              Interactive Incident Map Grid
            </h3>
            <span className="text-[10px] text-zinc-400 bg-zinc-900 border border-white/10 px-2 py-0.5 rounded-lg shadow-md font-mono">
              Total reports: {issues.length}
            </span>
          </div>

          {/* Leaflet map display */}
          <div className="h-80 w-full rounded-xl overflow-hidden border border-white/10 shadow-xl">
            <Map 
              center={[19.0269, 73.0698]}
              zoom={14}
              onMapClick={handleMapClick}
              markers={[
                ...issues.map(iss => ({
                  id: iss.id,
                  lat: iss.location.lat,
                  lng: iss.location.lng,
                  title: iss.title,
                  description: iss.description,
                  color: iss.status === 'resolved' ? '#10B981' : iss.priority === 'critical' ? '#EF4444' : '#F59E0B'
                })),
                {
                  id: 'temp_marker',
                  lat: markerLat,
                  lng: markerLng,
                  title: 'Select Spot location',
                  description: 'This is where your incident ticket will pin.',
                  color: '#38BDF8'
                }
              ]}
            />
          </div>

          {/* Filtering chips for issues */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {['all', 'potholes', 'streetlights', 'garbage', 'safety'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-sky-500 border-sky-500 text-black shadow-sm'
                    : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Incidents feed cards */}
          <div className="space-y-4">
            {filteredIssues.map((issue) => (
              <GlassCard key={issue.id} hoverEffect={true} className="bg-zinc-900/60 border-white/10 shadow-lg rounded-xl">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-extrabold tracking-wider font-mono ${
                        issue.priority === 'critical' ? 'bg-red-500/10 border border-red-500/20 text-red-400 font-bold' :
                        issue.priority === 'high' ? 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-405 font-bold' :
                        'bg-zinc-800 border border-white/5 text-zinc-450'
                      }`}>
                        {issue.priority} Priority
                      </span>
                      <span className="text-[10px] text-sky-400 font-semibold font-mono uppercase">{issue.category}</span>
                    </div>

                    <h4 className="font-semibold text-zinc-200 text-sm">{issue.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed font-medium">{issue.description}</p>
                    
                    <p className="text-[10px] text-zinc-550 flex items-center gap-1 pt-1.5 font-mono">
                      <MapPin className="h-3 w-3 text-sky-400" />
                      {issue.location.address}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`text-[9px] uppercase font-mono font-extrabold tracking-wider px-2 py-0.5 rounded ${
                      issue.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      issue.status === 'under_review' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' :
                      'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}>
                      {issue.status}
                    </span>
                    <span className="text-[9px] text-zinc-500 font-mono">
                      {new Date(issue.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
}
