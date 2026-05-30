'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Search, SlidersHorizontal, MapPin, Star, Clock, 
  MessageSquare, ChevronRight, Sparkles, Navigation 
} from 'lucide-react';
import { dbService, getDistanceKm } from '../../services/db';
import { Service, ServiceCategory, Profile } from '../../types';
import GlassCard from '../../components/GlassCard';

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const catFilterParam = searchParams.get('cat') || '';

  // Data states
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState(catFilterParam);
  const [radius, setRadius] = useState<number>(25); // km
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [sortBy, setSortBy] = useState<'nearest' | 'rating' | 'experience' | 'price_low'>('nearest');
  
  // Layout toggles
  const [showFilters, setShowFilters] = useState(false);

  // Sync category search param change
  useEffect(() => {
    setSelectedCat(searchParams.get('cat') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      const user = await dbService.getCurrentUser();
      setCurrentUser(user);

      const cats = await dbService.getCategories();
      setCategories(cats);

      const srvs = await dbService.getServices();
      setServices(srvs);

      // Fetch all profiles to compute locations/details
      // Since it's client-side / mock fallback, we fetch profiles directly
      // In a real Supabase, we would join profiles inside getServices query
      const profilesList = await dbService.getProfiles();
      setProfiles(profilesList);
    };
    fetchData();
  }, []);

  // Compute reference location (logged in user, or central Navi Mumbai if anonymous)
  const refLat = currentUser?.location?.lat || 19.0269;
  const refLng = currentUser?.location?.lng || 73.0698;

  // Filter logic
  const filteredServices = services
    .map(srv => {
      // Find matching provider details
      const provider = profiles.find(p => p.id === srv.provider_id);
      const distance = provider 
        ? getDistanceKm(refLat, refLng, provider.location.lat, provider.location.lng) 
        : 999;
      const rating = provider?.rating || 5.0;

      return {
        ...srv,
        distance,
        rating,
        availability: provider?.availability || 'available'
      };
    })
    .filter(srv => {
      // Search text match
      const matchesSearch = 
        srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.provider_name.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Category match
      const matchesCat = !selectedCat || srv.category_id === selectedCat || 
                         categories.find(c => c.id === srv.category_id)?.slug === selectedCat;
      
      // Geo-radius match
      const matchesRadius = srv.distance <= radius;

      // Rating match
      const matchesRating = srv.rating >= minRating;

      // Price limit match
      const matchesPrice = srv.price_rate <= maxPrice;

      return matchesSearch && matchesCat && matchesRadius && matchesRating && matchesPrice;
    });

  // Sort logic
  const sortedServices = [...filteredServices].sort((a, b) => {
    if (sortBy === 'nearest') return a.distance - b.distance;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'experience') return b.experience_years - a.experience_years;
    if (sortBy === 'price_low') return a.price_rate - b.price_rate;
    return 0;
  });

  const handleBookChat = async (providerId: string) => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    await dbService.getOrCreateChatRoom(providerId);
    router.push('/chat');
  };

  return (
    <div className="space-y-8 py-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-zinc-100">Local Service Marketplace</h1>
          <p className="text-xs text-zinc-400 mt-1 font-mono">
            Showing results relative to <span className="text-sky-400 font-semibold">{currentUser?.location?.address || 'Kharghar, Navi Mumbai'}</span>
          </p>
        </div>
        
        {/* Sort Selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs text-zinc-400 font-semibold shrink-0 font-mono">Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'nearest' | 'rating' | 'experience' | 'price_low')}
            className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 transition-colors w-full font-mono"
          >
            <option value="nearest">Nearest Proximity</option>
            <option value="rating">Highest Rated</option>
            <option value="experience">Most Experienced</option>
            <option value="price_low">Lowest Price Rate</option>
          </select>
        </div>
      </div>

      {/* Global Search & Filters Toggle */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-zinc-550">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plumber, IT support, tutor, cleaning..."
            className="w-full bg-zinc-900 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            showFilters 
              ? 'bg-sky-500 border-sky-500 text-black shadow-md shadow-sky-500/20' 
              : 'border-white/10 bg-zinc-900 text-zinc-300 hover:bg-zinc-800'
          }`}
        >
          <SlidersHorizontal className="h-4.5 w-4.5" />
          Refine Filters
        </button>
      </div>

      {/* Advanced Filters panel */}
      {showFilters && (
        <GlassCard hoverEffect={false} className="bg-zinc-900/60 border-white/10 p-6 grid grid-cols-1 md:grid-cols-4 gap-6 animate-in fade-in slide-in-from-top-2 duration-200 shadow-lg">
          {/* Radius Filter */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-zinc-300 font-mono">
              <span>Matching Radius</span>
              <span className="text-sky-400 font-bold">{radius} km</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="50" 
              value={radius} 
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-sky-500" 
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
              <span>5km</span>
              <span>50km</span>
            </div>
          </div>

          {/* Category Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 block font-mono">Category</label>
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          {/* Max Price Filter */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-zinc-300 font-mono">
              <span>Max Hourly/Fixed Rate</span>
              <span className="text-sky-400 font-bold">₹{maxPrice}</span>
            </div>
            <input 
              type="range" 
              min="100" 
              max="2000" 
              step="50"
              value={maxPrice} 
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-sky-500" 
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
              <span>₹100</span>
              <span>₹2000</span>
            </div>
          </div>

          {/* Min Rating Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300 block font-mono">Minimum Reputation</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(parseFloat(e.target.value))}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500"
            >
              <option value="0">Any Rating</option>
              <option value="4.0">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars</option>
            </select>
          </div>
        </GlassCard>
      )}

      {/* Categories chips filter line */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCat('')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
            !selectedCat
              ? 'bg-sky-500 border-sky-500 text-black shadow-sm'
              : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          }`}
        >
          All Categories
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCat(c.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
              selectedCat === c.id || selectedCat === c.slug
                ? 'bg-sky-500 border-sky-500 text-black shadow-sm'
                : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      {sortedServices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sortedServices.map((srv) => (
            <GlassCard key={srv.id} hoverEffect={true} className="flex flex-col justify-between bg-zinc-900/60 border-white/10 relative overflow-hidden shadow-lg rounded-xl">
              <div>
                {/* Provider badge */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={srv.provider_avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${srv.provider_name}`} 
                      alt="avatar" 
                      className="h-9 w-9 rounded-full object-cover border border-sky-500/30" 
                    />
                    <div>
                      <h4 className="font-semibold text-xs text-zinc-200">{srv.provider_name}</h4>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-zinc-450 flex items-center gap-0.5 font-mono">
                          <MapPin className="h-3 w-3 text-sky-400 shrink-0" />
                          {srv.distance} km away
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center text-yellow-450 font-mono font-extrabold text-[11px] gap-0.5 border border-yellow-500/15 bg-yellow-500/10 px-2 py-0.5 rounded-lg">
                    <Star className="h-3.5 w-3.5 fill-current text-yellow-405" />
                    {srv.rating}
                  </div>
                </div>

                <div className="mt-4 border-t border-white/5 pt-3">
                  <h5 className="font-semibold text-sm text-zinc-200">{srv.title}</h5>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-medium">{srv.description}</p>
                </div>
              </div>

              <div className="mt-5 border-t border-white/5 pt-3.5 flex justify-between items-center">
                <div>
                  <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider font-mono">Rate</span>
                  <p className="font-mono font-extrabold text-base text-zinc-100">
                    ₹{srv.price_rate}
                    <span className="text-[10px] text-zinc-500 font-normal"> / {srv.price_type}</span>
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleBookChat(srv.provider_id)}
                    className="flex items-center gap-1 px-4.5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-yellow-400 hover:shadow-sky-500/15 text-xs font-bold text-black transition-all hover:scale-[1.01] shadow-md cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-black" />
                    Contact
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-white/10 rounded-xl bg-zinc-900/40">
          <p className="text-zinc-500 text-xs font-semibold font-mono">No services found matching your current filter set.</p>
        </div>
      )}

    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin"></div>
        <p className="text-zinc-500 text-xs font-mono">Syncing marketplace services...</p>
      </div>
    }>
      <MarketplaceContent />
    </Suspense>
  );
}
