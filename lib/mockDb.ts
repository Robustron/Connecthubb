import { 
  Profile, Service, ServiceCategory, ServiceRequest, 
  CommunityIssue, IssueUpdate, ChatRoom, Message, 
  Notification, Badge, LeaderboardEntry, IssueCategory, IssueStatus
} from '../types';

// Helper for distance calculations (Haversine formula)
export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
}

// Initial Data Mock
const DEFAULT_CATEGORIES: ServiceCategory[] = [
  { id: 'cat1', name: 'Plumbing', slug: 'plumbing', icon: 'Wrench', description: 'Leaking pipes, basin fix, drainage issues' },
  { id: 'cat2', name: 'Electrical', slug: 'electrical', icon: 'Zap', description: 'Wiring, circuit breakers, lighting fixtures' },
  { id: 'cat3', name: 'Cleaning Services', slug: 'cleaning', icon: 'Sparkles', description: 'Home deep cleaning, sofa sanitization' },
  { id: 'cat4', name: 'Tutoring', slug: 'tutoring', icon: 'GraduationCap', description: 'K-12 math, sciences, and coding help' },
  { id: 'cat5', name: 'Pet Services', slug: 'pet-services', icon: 'Heart', description: 'Dog walking, pet grooming, and sitting' },
  { id: 'cat6', name: 'Technical Support', slug: 'tech-support', icon: 'Laptop', description: 'Wi-Fi setups, software issues, laptop repairs' },
  { id: 'cat7', name: 'Health & Nursing', slug: 'health', icon: 'Activity', description: 'Home care, elderly assistance, physio support' },
  { id: 'cat8', name: 'Home Renovation', slug: 'home-services', icon: 'Home', description: 'Carpentry, painting, tile works' }
];

const DEFAULT_PROFILES: Profile[] = [
  {
    id: 'user_seeker',
    email: 'seeker@connecthub.com',
    full_name: 'Priya Sharma',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', // Indian woman profile
    role: 'seeker',
    bio: 'Active member of the Kharghar civic group, passionate about local cleaning drives.',
    location: { lat: 19.0269, lng: 73.0698, address: 'Sector 20, Kharghar, Navi Mumbai' },
    rating: 4.8,
    reviews_count: 5,
    volunteer_points: 180,
    community_score: 95,
    created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_1',
    email: 'rohan@connecthub.com',
    full_name: 'Rohan Mehta',
    avatar_url: 'https://images.unsplash.com/photo-1624561172888-ac93c696e10c?w=150', // Indian male model
    role: 'provider',
    bio: 'Professional plumber with over 6 years of experience in Navi Mumbai. Expert in leaks and drain blockages.',
    location: { lat: 19.0235, lng: 73.0720, address: 'Sector 12, Kharghar, Navi Mumbai' }, // ~0.5km
    rating: 4.9,
    reviews_count: 24,
    experience_years: 6,
    skills: ['Leak repair', 'Drain blockage', 'Basin installation', 'Bathroom renovation'],
    certificates: ['Certified Pipe Systems Engineer', 'MSD Certified'],
    portfolio: ['Kitchen pipe rework', 'Washroom layout renovation'],
    availability: 'available',
    provider_score: 96,
    volunteer_points: 40,
    community_score: 92,
    created_at: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_2',
    email: 'ananya@connecthub.com',
    full_name: 'Ananya Iyer',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', // Indian woman profile
    role: 'provider',
    bio: 'Math and coding tutor for K-12 students. LangChain developer offering child-friendly Scratch & Python coding classes.',
    location: { lat: 19.0195, lng: 73.0780, address: 'Sector 4, Kharghar, Navi Mumbai' }, // ~1.2km
    rating: 4.8,
    reviews_count: 15,
    experience_years: 4,
    skills: ['Python Coding', 'Secondary Math', 'Science projects', 'Logic & Scratch teaching'],
    certificates: ['Graduated in Computer Science', 'Best Teacher Award 2024'],
    availability: 'available',
    provider_score: 92,
    volunteer_points: 60,
    community_score: 85,
    created_at: new Date(Date.now() - 40 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_3',
    email: 'aarav@connecthub.com',
    full_name: 'Aarav Patel',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', // Indian man profile
    role: 'provider',
    bio: 'Licensed electrician with specialization in inverter installations, structural home wiring, and smart lighting grids.',
    location: { lat: 19.0310, lng: 73.0650, address: 'Sector 15, Kharghar, Navi Mumbai' }, // ~0.7km
    rating: 4.7,
    reviews_count: 18,
    experience_years: 7,
    skills: ['Circuit breakers', 'Inverter setup', 'Smart lighting installation', 'AC wiring'],
    certificates: ['Licensed Master Electrician Cert #339'],
    availability: 'available',
    provider_score: 90,
    volunteer_points: 30,
    community_score: 75,
    created_at: new Date(Date.now() - 50 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_4',
    email: 'amit@connecthub.com',
    full_name: 'Amit Sharma',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    role: 'provider',
    bio: 'Deep house cleaning specialist. Offering sanitation, sofa cleaning, and vacuum dusting across Kharghar.',
    location: { lat: 19.0350, lng: 73.0580, address: 'Sector 21, Kharghar, Navi Mumbai' }, // ~1.5km
    rating: 4.6,
    reviews_count: 22,
    experience_years: 5,
    skills: ['Deep kitchen cleaning', 'Sofa sanitization', 'Floor polishing', 'Eco-friendly cleaning'],
    availability: 'available',
    provider_score: 88,
    volunteer_points: 25,
    community_score: 65,
    created_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_5',
    email: 'vikram@connecthub.com',
    full_name: 'Vikram Malhotra',
    avatar_url: 'https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?w=150', // Indian businessman
    role: 'provider',
    bio: 'Carpentry, painting, modular kitchen, and drywall renovation contractor with 10+ years of operation.',
    location: { lat: 19.0420, lng: 73.0690, address: 'Sector 35, Kharghar, Navi Mumbai' }, // ~1.7km
    rating: 4.9,
    reviews_count: 36,
    experience_years: 10,
    skills: ['Modular kitchen installation', 'Wall painting', 'Carpentry repairs', 'Drywall partitioning'],
    certificates: ['Navi Mumbai Renovation Alliance License'],
    availability: 'available',
    provider_score: 98,
    volunteer_points: 50,
    community_score: 96,
    created_at: new Date(Date.now() - 80 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_6',
    email: 'sneha@connecthub.com',
    full_name: 'Sneha Rao',
    avatar_url: 'https://images.unsplash.com/photo-1594744803329-e58b31de215f?w=150', // Indian professional woman
    role: 'provider',
    bio: 'Dedicated home care nurse. Specialized in elderly care support, physio exercises, and medicine tracking.',
    location: { lat: 19.0260, lng: 73.0810, address: 'Sector 19, Kharghar, Navi Mumbai' }, // ~1.3km
    rating: 4.9,
    reviews_count: 14,
    experience_years: 8,
    skills: ['Physio support', 'Elderly assistance', 'Post-surgery care', 'ECG tracking'],
    certificates: ['B.Sc in Nursing', 'First Aid and CPR Certified'],
    availability: 'available',
    provider_score: 95,
    volunteer_points: 80,
    community_score: 90,
    created_at: new Date(Date.now() - 35 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_7',
    email: 'arjun@connecthub.com',
    full_name: 'Arjun Deshmukh',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    role: 'provider',
    bio: 'Dog walker and pet groomer. Providing active pet sitting and walking services within 5km of Kharghar station.',
    location: { lat: 19.0305, lng: 73.0740, address: 'Sector 16, Kharghar, Navi Mumbai' }, // ~0.6km
    rating: 4.7,
    reviews_count: 8,
    experience_years: 3,
    skills: ['Dog walking', 'Pet grooming', 'Behavior tracking', 'Overnight pet sitting'],
    availability: 'available',
    provider_score: 85,
    volunteer_points: 15,
    community_score: 55,
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_8',
    email: 'kanishk@connecthub.com',
    full_name: 'Kanishk Sen',
    avatar_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    role: 'provider',
    bio: 'Home Wi-Fi router configuring, system software installations, and hardware cleanup diagnoses.',
    location: { lat: 19.0210, lng: 73.0670, address: 'Sector 10, Kharghar, Navi Mumbai' }, // ~0.7km
    rating: 4.8,
    reviews_count: 11,
    experience_years: 5,
    skills: ['Wi-Fi network setup', 'Software installations', 'Laptop screen repair', 'Antivirus support'],
    availability: 'available',
    provider_score: 89,
    volunteer_points: 20,
    community_score: 60,
    created_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_authority',
    email: 'authority@connecthub.com',
    full_name: 'Officer Devendra Patil',
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    role: 'authority',
    bio: 'Regional CIDCO Ward Administrator for municipal grievances and safety controls.',
    location: { lat: 19.0285, lng: 73.0612, address: 'CIDCO Ward Office, Kharghar, Navi Mumbai' },
    rating: 5.0,
    reviews_count: 0,
    volunteer_points: 0,
    community_score: 100,
    created_at: new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_9',
    email: 'rajesh@connecthub.com',
    full_name: 'Rajesh Kumar',
    avatar_url: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
    role: 'provider',
    bio: 'Professional electrician specializing in home wiring, appliance installations, and power backup generator systems.',
    location: { lat: 19.0320, lng: 73.0710, address: 'Sector 15, Kharghar, Navi Mumbai' },
    rating: 4.8,
    reviews_count: 12,
    experience_years: 5,
    skills: ['Home wiring', 'Appliance repair', 'Generator setups', 'Circuit debugging'],
    certificates: ['State Electricity Board License #741'],
    availability: 'available',
    provider_score: 91,
    volunteer_points: 20,
    community_score: 80,
    created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_10',
    email: 'sunita@connecthub.com',
    full_name: 'Sunita Gupta',
    avatar_url: 'https://images.unsplash.com/photo-1619380061814-58f03707f082?w=150',
    role: 'provider',
    bio: 'Professional cleaning supervisor and cooking assistant. Deep clean sanitation, event cater support, and domestic care.',
    location: { lat: 19.0250, lng: 73.0640, address: 'Sector 3, Kharghar, Navi Mumbai' },
    rating: 4.7,
    reviews_count: 9,
    experience_years: 4,
    skills: ['Deep sanitation', 'Traditional cooking', 'Household dusting', 'Event cooking help'],
    availability: 'available',
    provider_score: 87,
    volunteer_points: 15,
    community_score: 70,
    created_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_11',
    email: 'karan@connecthub.com',
    full_name: 'Karan Johar',
    avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    role: 'provider',
    bio: 'Pet behavior trainer and dog walker. Offering friendly daily runs, nutrition suggestions, and behavior training classes.',
    location: { lat: 19.0280, lng: 73.0760, address: 'Sector 21, Kharghar, Navi Mumbai' },
    rating: 4.9,
    reviews_count: 11,
    experience_years: 6,
    skills: ['Dog training', 'Puppy socialization', 'Grooming support', 'Active exercise walking'],
    availability: 'available',
    provider_score: 93,
    volunteer_points: 35,
    community_score: 78,
    created_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_12',
    email: 'meera@connecthub.com',
    full_name: 'Meera Nair',
    avatar_url: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=150',
    role: 'provider',
    bio: 'Experienced High School English, History and Social Sciences teacher offering direct home tutoring sessions.',
    location: { lat: 19.0330, lng: 73.0680, address: 'Sector 11, Kharghar, Navi Mumbai' },
    rating: 4.8,
    reviews_count: 16,
    experience_years: 5,
    skills: ['High school English', 'Secondary History', 'Exam preparation essays', 'Public speaking tutoring'],
    certificates: ['B.Ed in English Literature', 'Outstanding Teacher 2023'],
    availability: 'available',
    provider_score: 94,
    volunteer_points: 45,
    community_score: 82,
    created_at: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'user_provider_13',
    email: 'sanjay@connecthub.com',
    full_name: 'Sanjay Dutt',
    avatar_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150',
    role: 'provider',
    bio: 'Wood designer and general carpenter. Modular wardrobes, furniture restoration, and general home repair works.',
    location: { lat: 19.0290, lng: 73.0590, address: 'Sector 8, Kharghar, Navi Mumbai' },
    rating: 4.9,
    reviews_count: 22,
    experience_years: 8,
    skills: ['Modular furniture design', 'Polishing & varnishing', 'Lock repairs', 'Plywood work partitions'],
    certificates: ['Navi Mumbai Carpenters Guild Member'],
    availability: 'available',
    provider_score: 96,
    volunteer_points: 30,
    community_score: 88,
    created_at: new Date(Date.now() - 45 * 24 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_SERVICES: Service[] = [
  {
    id: 'srv1',
    provider_id: 'user_provider_1',
    provider_name: 'Rohan Mehta',
    provider_avatar: 'https://images.unsplash.com/photo-1624561172888-ac93c696e10c?w=150',
    category_id: 'cat1',
    title: 'Emergency Plumbing Repair & Maintenance',
    description: 'Fixing all pipe leaks, structural blockages, sanitary fixture installs, and drainage cleanups. Available for quick dispatch within Kharghar.',
    price_rate: 350,
    price_type: 'hourly',
    experience_years: 6,
    active: true,
    created_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv2',
    provider_id: 'user_provider_3',
    provider_name: 'Aarav Patel',
    provider_avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    category_id: 'cat2',
    title: 'Home Wiring & Inverter Installation',
    description: 'Specialized in circuit breaker boxes, fixing power trips, inverter mounting, and full home electrical rewiring jobs with high-grade switches.',
    price_rate: 400,
    price_type: 'hourly',
    experience_years: 7,
    active: true,
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv3',
    provider_id: 'user_provider_4',
    provider_name: 'Amit Sharma',
    provider_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    category_id: 'cat3',
    title: 'Deep Home Cleaning & Sofa Sanitization',
    description: 'Complete 4-room kitchen and floor scrubbing deep cleaning packages. We bring our own vacuum cleaners and eco-friendly disinfectants.',
    price_rate: 1200,
    price_type: 'fixed',
    experience_years: 5,
    active: true,
    created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv4',
    provider_id: 'user_provider_2',
    provider_name: 'Ananya Iyer',
    provider_avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    category_id: 'cat4',
    title: 'Python Coding & Advanced School Mathematics Tutoring',
    description: 'Focusing on building analytical skills for K-12 pupils. Scratch animations, coding logic, board exam math preparations, and workbook solving.',
    price_rate: 300,
    price_type: 'hourly',
    experience_years: 4,
    active: true,
    created_at: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv5',
    provider_id: 'user_provider_7',
    provider_name: 'Arjun Deshmukh',
    provider_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    category_id: 'cat5',
    title: 'Professional Dog Walking & Pet Grooming',
    description: 'Providing 45-minute daily walks, active socialization exercises, and overnight home pet sitting for small to medium breeds.',
    price_rate: 200,
    price_type: 'hourly',
    experience_years: 3,
    active: true,
    created_at: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv6',
    provider_id: 'user_provider_8',
    provider_name: 'Kanishk Sen',
    provider_avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    category_id: 'cat6',
    title: 'Wi-Fi Network Setup & Router Troubleshooting',
    description: 'Diagnosing slow internet connectivity, setting up mesh nodes, securing WPA keys, and installing diagnostic system antivirus softwares.',
    price_rate: 500,
    price_type: 'fixed',
    experience_years: 5,
    active: true,
    created_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv7',
    provider_id: 'user_provider_6',
    provider_name: 'Sneha Rao',
    provider_avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de215f?w=150',
    category_id: 'cat7',
    title: 'Physiotherapy Support & Elderly Care Assistance',
    description: 'B.Sc certified home care nursing support. Tracking daily vitals, handling post-surgery care dressings, and assistance in mild exercises.',
    price_rate: 600,
    price_type: 'hourly',
    experience_years: 8,
    active: true,
    created_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv8',
    provider_id: 'user_provider_5',
    provider_name: 'Vikram Malhotra',
    provider_avatar: 'https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?w=150',
    category_id: 'cat8',
    title: 'Kitchen Remodeling, Drywall & Wall Painting',
    description: 'Standard home renovation services. Modular drawer mounting, tile replacement, wall patching, and premium emulsion color coat painting.',
    price_rate: 1800,
    price_type: 'fixed',
    experience_years: 10,
    active: true,
    created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv9',
    provider_id: 'user_provider_9',
    provider_name: 'Rajesh Kumar',
    provider_avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
    category_id: 'cat2',
    title: 'Professional Household Electrical Wiring & Repair',
    description: 'Fixing electrical short circuits, installing smart switches, wall sockets, ceiling fans, and structural backup inverter lines.',
    price_rate: 350,
    price_type: 'hourly',
    experience_years: 5,
    active: true,
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv10',
    provider_id: 'user_provider_10',
    provider_name: 'Sunita Gupta',
    provider_avatar: 'https://images.unsplash.com/photo-1619380061814-58f03707f082?w=150',
    category_id: 'cat3',
    title: 'Domestic Kitchen Deep Cleaning & Catering Support',
    description: 'Deep sanitation cleaning of kitchen countertops, chimney grease cleaning, and cooking support for house parties/events.',
    price_rate: 400,
    price_type: 'hourly',
    experience_years: 4,
    active: true,
    created_at: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv11',
    provider_id: 'user_provider_11',
    provider_name: 'Karan Johar',
    provider_avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    category_id: 'cat5',
    title: 'Pet Behavior Training & Dog Walking',
    description: 'Daily exercise walking sessions and behavior training for dog breeds. We help with socialization and customized diet plans.',
    price_rate: 250,
    price_type: 'hourly',
    experience_years: 6,
    active: true,
    created_at: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv12',
    provider_id: 'user_provider_12',
    provider_name: 'Meera Nair',
    provider_avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=150',
    category_id: 'cat4',
    title: 'High School English Literature & Social Sciences Tutoring',
    description: 'One-on-one English literature tutorials, essay structure writing guides, board exam prep history notes, and grammar tests.',
    price_rate: 450,
    price_type: 'hourly',
    experience_years: 5,
    active: true,
    created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'srv13',
    provider_id: 'user_provider_13',
    provider_name: 'Sanjay Dutt',
    provider_avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150',
    category_id: 'cat8',
    title: 'Custom Furniture Carpentry & Lock Installation',
    description: 'Wooden cabinet repair, modular desk installation, table restorations, and high-security door lock replacements.',
    price_rate: 600,
    price_type: 'hourly',
    experience_years: 8,
    active: true,
    created_at: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_REQUESTS: ServiceRequest[] = [
  {
    id: 'req1',
    seeker_id: 'user_seeker',
    seeker_name: 'Priya Sharma',
    seeker_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    category_id: 'cat1',
    title: 'Kitchen Sink Leakage Fix Needed',
    description: 'Water is pooling under the cabinet when the washing machine drains. Need a plumber immediately to inspect and patch the piping.',
    budget: 800,
    urgency: 'high',
    deadline: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
    location: { lat: 19.0269, lng: 73.0698, address: 'Sector 20, Kharghar, Navi Mumbai' },
    status: 'open',
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_ISSUES: CommunityIssue[] = [
  {
    id: 'iss1',
    reporter_id: 'user_seeker',
    reporter_name: 'Priya Sharma',
    title: 'Dangerous Potholes near Little Flower School Junction',
    description: 'There are three massive potholes in the middle of the school road. Two-wheelers are skerving dangerously to avoid them. Requires immediate tar filling.',
    category: 'potholes',
    images: ['https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500'],
    location: { lat: 19.0245, lng: 73.0712, address: 'School Road Junction, Sector 12, Kharghar' },
    priority: 'critical',
    status: 'reported',
    created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'iss2',
    reporter_id: 'user_seeker',
    reporter_name: 'Priya Sharma',
    title: 'Broken CIDCO Streetlights making Walkway Unsafe',
    description: 'Four streetlights along the public park walkway are dead. The lane gets pitch dark by 7 PM making citizens feel unsafe.',
    category: 'streetlights',
    images: ['https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500'],
    location: { lat: 19.0280, lng: 73.0670, address: 'Public Park Walkway, Sector 20' },
    priority: 'medium',
    status: 'under_review',
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'iss3',
    reporter_id: 'user_provider_1',
    reporter_name: 'Rohan Mehta',
    title: 'Garbage Dump Overflow Blockage near Sector 15 Market',
    description: 'Large commercial vegetable trash left uncollected for 5 days. Blocked half of the narrow entrance lane.',
    category: 'garbage',
    images: ['https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=500'],
    location: { lat: 19.0305, lng: 73.0645, address: 'Sector 15 Main Market Road' },
    priority: 'high',
    status: 'resolved',
    assigned_authority_id: 'user_authority',
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_ISSUE_UPDATES: IssueUpdate[] = [
  {
    id: 'upd1',
    issue_id: 'iss3',
    authority_id: 'user_authority',
    authority_name: 'Officer Devendra Patil',
    status: 'under_review',
    comment: 'Assigned CIDCO garbage clearance collection van to clear the market lane.',
    created_at: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: 'upd2',
    issue_id: 'iss3',
    authority_id: 'user_authority',
    authority_name: 'Officer Devendra Patil',
    status: 'resolved',
    comment: 'Garbage piles fully removed by the sanitation crew. Placed sign warning against future dumps.',
    created_at: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_ROOMS: ChatRoom[] = [
  {
    id: 'room1',
    seeker_id: 'user_seeker',
    seeker_name: 'Priya Sharma',
    seeker_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    provider_id: 'user_provider_1',
    provider_name: 'Rohan Mehta',
    provider_avatar: 'https://images.unsplash.com/photo-1624561172888-ac93c696e10c?w=150',
    last_message: 'Hi Priya, I can inspect the sink piping around 3 PM today. Will that work?',
    last_message_time: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_MESSAGES: Message[] = [
  {
    id: 'msg1',
    room_id: 'room1',
    sender_id: 'user_seeker',
    sender_name: 'Priya Sharma',
    text: 'Hello Rohan! I posted a request for a kitchen sink leak. Can you inspect it today?',
    read: true,
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString()
  },
  {
    id: 'msg2',
    room_id: 'room1',
    sender_id: 'user_provider_1',
    sender_name: 'Rohan Mehta',
    text: 'Hi Priya, I can inspect the sink piping around 3 PM today. Will that work?',
    read: false,
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
  }
];

const DEFAULT_BADGES: Badge[] = [
  { id: 'b1', name: 'Safe Spotter', description: 'Reported first community issue', icon: 'ShieldAlert', color: 'text-indigo-600 border-indigo-500/30' },
  { id: 'b2', name: 'Civic Champion', description: 'Earned 100+ community points', icon: 'Award', color: 'text-cyan-600 border-cyan-500/30' },
  { id: 'b3', name: 'Trusted Fixer', description: 'Maintained 4.8+ rating as provider', icon: 'CheckCircle', color: 'text-amber-600 border-amber-500/30' }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'not1',
    user_id: 'user_seeker',
    title: 'Chat Message Received',
    content: 'Rohan Mehta replied: "Hi Priya, I can inspect the sink piping..."',
    type: 'message',
    read: false,
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
  },
  {
    id: 'not2',
    user_id: 'user_authority',
    title: 'New Incident Reported',
    content: 'Priya Sharma reported a "Dangerous Potholes near Little Flower School Junction".',
    type: 'new_request',
    read: false,
    created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  }
];

// LocalStorage Manager class
class ConnectHubMockDb {
  private isClient = typeof window !== 'undefined';

  constructor() {
    if (this.isClient) {
      // Sync profiles to localStorage if they are missing
      try {
        const storedProfiles = localStorage.getItem('ch_profiles');
        if (storedProfiles) {
          const parsed = JSON.parse(storedProfiles) as Profile[];
          let updated = false;
          DEFAULT_PROFILES.forEach(defProf => {
            if (!parsed.some(p => p.id === defProf.id)) {
              parsed.push(defProf);
              updated = true;
            }
          });
          if (updated) {
            localStorage.setItem('ch_profiles', JSON.stringify(parsed));
          }
        }
      } catch (e) {
        console.error('Error syncing mock profiles', e);
      }

      // Sync services to localStorage if they are missing
      try {
        const storedServices = localStorage.getItem('ch_services');
        if (storedServices) {
          const parsed = JSON.parse(storedServices) as Service[];
          let updated = false;
          DEFAULT_SERVICES.forEach(defSrv => {
            if (!parsed.some(s => s.id === defSrv.id)) {
              parsed.push(defSrv);
              updated = true;
            }
          });
          if (updated) {
            localStorage.setItem('ch_services', JSON.stringify(parsed));
          }
        }
      } catch (e) {
        console.error('Error syncing mock services', e);
      }
    }
  }

  private getItem<T>(key: string, fallback: T): T {
    if (!this.isClient) return fallback;
    const value = localStorage.getItem(`ch_${key}`);
    return value ? JSON.parse(value) : fallback;
  }

  private setItem<T>(key: string, value: T): void {
    if (this.isClient) {
      localStorage.setItem(`ch_${key}`, JSON.stringify(value));
    }
  }

  // Getters
  getProfiles(): Profile[] { return this.getItem('profiles', DEFAULT_PROFILES); }
  getServices(): Service[] { return this.getItem('services', DEFAULT_SERVICES); }
  getCategories(): ServiceCategory[] { return this.getItem('categories', DEFAULT_CATEGORIES); }
  getRequests(): ServiceRequest[] { return this.getItem('requests', DEFAULT_REQUESTS); }
  getIssues(): CommunityIssue[] { return this.getItem('issues', DEFAULT_ISSUES); }
  getIssueUpdates(): IssueUpdate[] { return this.getItem('issue_updates', DEFAULT_ISSUE_UPDATES); }
  getRooms(): ChatRoom[] { return this.getItem('rooms', DEFAULT_ROOMS); }
  getMessages(): Message[] { return this.getItem('messages', DEFAULT_MESSAGES); }
  getNotifications(userId: string): Notification[] { 
    return this.getItem<Notification[]>('notifications', DEFAULT_NOTIFICATIONS)
      .filter(n => n.user_id === userId)
      .sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()); 
  }
  getBadges(): Badge[] { return DEFAULT_BADGES; }

  // Auth Operations
  login(email: string): Profile | null {
    const profiles = this.getProfiles();
    const user = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
    if (user) {
      if (this.isClient) localStorage.setItem('ch_current_user_id', user.id);
      return user;
    }
    return null;
  }

  signUp(email: string, fullName: string, role: 'seeker'|'provider'|'authority', address: string): Profile {
    const profiles = this.getProfiles();
    const newUser: Profile = {
      id: `user_${Math.random().toString(36).substring(2, 9)}`,
      email,
      full_name: fullName,
      role,
      avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${fullName}`,
      bio: role === 'provider' ? 'Experienced service professional.' : 'Proud local resident.',
      location: { lat: 19.0269, lng: 73.0698, address: address || 'Kharghar, Navi Mumbai' },
      rating: 5.0,
      reviews_count: 0,
      experience_years: role === 'provider' ? 1 : undefined,
      skills: role === 'provider' ? [] : undefined,
      availability: role === 'provider' ? 'available' : undefined,
      provider_score: role === 'provider' ? 80 : undefined,
      volunteer_points: 0,
      community_score: 0,
      created_at: new Date().toISOString()
    };
    
    profiles.push(newUser);
    this.setItem('profiles', profiles);
    if (this.isClient) localStorage.setItem('ch_current_user_id', newUser.id);
    return newUser;
  }

  getCurrentUser(): Profile | null {
    if (!this.isClient) return null;
    const currentId = localStorage.getItem('ch_current_user_id');
    if (!currentId) return null;
    return this.getProfiles().find(p => p.id === currentId) || null;
  }

  logout(): void {
    if (this.isClient) {
      localStorage.removeItem('ch_current_user_id');
    }
  }

  updateProfile(profile: Partial<Profile>): Profile {
    const profiles = this.getProfiles();
    const idx = profiles.findIndex(p => p.id === profile.id);
    if (idx === -1) throw new Error('Profile not found');
    
    const updated = { ...profiles[idx], ...profile };
    profiles[idx] = updated;
    this.setItem('profiles', profiles);
    return updated;
  }

  // Marketplace & Services
  addService(title: string, desc: string, catId: string, priceRate: number, priceType: 'hourly'|'fixed', experience: number): Service {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'provider') throw new Error('Only providers can list services');

    const services = this.getServices();
    const newService: Service = {
      id: `srv_${Math.random().toString(36).substring(2, 9)}`,
      provider_id: user.id,
      provider_name: user.full_name,
      provider_avatar: user.avatar_url,
      category_id: catId,
      title,
      description: desc,
      price_rate: priceRate,
      price_type: priceType,
      experience_years: experience,
      active: true,
      created_at: new Date().toISOString()
    };

    services.push(newService);
    this.setItem('services', services);
    return newService;
  }

  // Service Requests
  postServiceRequest(title: string, desc: string, catId: string, budget: number, urgency: 'low'|'medium'|'high', deadline: string, address: string): ServiceRequest {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Unauthenticated');

    const requests = this.getRequests();
    const newReq: ServiceRequest = {
      id: `req_${Math.random().toString(36).substring(2, 9)}`,
      seeker_id: user.id,
      seeker_name: user.full_name,
      seeker_avatar: user.avatar_url,
      category_id: catId,
      title,
      description: desc,
      budget,
      urgency,
      deadline,
      location: { lat: 19.0269, lng: 73.0698, address },
      status: 'open',
      created_at: new Date().toISOString()
    };

    requests.push(newReq);
    this.setItem('requests', requests);

    // AI suggestion simulation trigger
    this.generateAISmartMatchingNotification(newReq);

    return newReq;
  }

  private generateAISmartMatchingNotification(request: ServiceRequest) {
    const providers = this.getProfiles().filter(p => p.role === 'provider');
    // Find provider with plumbing category/skill or matching description
    const plumbingSkill = providers.find(p => p.skills?.some(s => s.toLowerCase().includes('leak') || s.toLowerCase().includes('plumbing')));
    if (plumbingSkill) {
      this.sendNotification(
        plumbingSkill.id,
        'AI Smart Match recommendation',
        `A new request "${request.title}" matches your skills. Distance: 0.5km. Click to bid!`,
        'new_request'
      );
    }
  }

  // Issue Reporting
  postCommunityIssue(title: string, desc: string, category: IssueCategory, address: string, priority: 'low'|'medium'|'high'|'critical', coordinates: { lat: number; lng: number }): CommunityIssue {
    const user = this.getCurrentUser();
    const reporterName = user ? user.full_name : 'Anonymous Neighbor';
    const reporterId = user ? user.id : 'anonymous';

    const issues = this.getIssues();
    const newIssue: CommunityIssue = {
      id: `iss_${Math.random().toString(36).substring(2, 9)}`,
      reporter_id: reporterId,
      reporter_name: reporterName,
      title,
      description: desc,
      category,
      images: [
        category === 'potholes' ? 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500' :
        category === 'streetlights' ? 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=500' :
        'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=500'
      ],
      location: { lat: coordinates.lat, lng: coordinates.lng, address },
      priority,
      status: 'reported',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    issues.push(newIssue);
    this.setItem('issues', issues);

    // Gamification points addition
    if (user) {
      user.volunteer_points += 15;
      user.community_score += 10;
      this.updateProfile(user);
    }

    // AI Classification logs
    console.log(`[AI Issue Categorizer] Classified report as: ${category} with 94% confidence.`);
    console.log('[AI Content Moderation] Report scanned. Abuse status: clean.');

    // Alert Authorities
    const authorities = this.getProfiles().filter(p => p.role === 'authority');
    authorities.forEach(auth => {
      this.sendNotification(
        auth.id,
        'New Local Incident Reported',
        `A "${category}" issue has been flagged at ${address}. Priority: ${priority}.`,
        'new_request'
      );
    });

    return newIssue;
  }

  updateIssueStatus(issueId: string, status: IssueStatus, comment: string): CommunityIssue {
    const user = this.getCurrentUser();
    if (!user || user.role !== 'authority') throw new Error('Only authorities can update issue statuses');

    const issues = this.getIssues();
    const idx = issues.findIndex(i => i.id === issueId);
    if (idx === -1) throw new Error('Issue not found');

    const prevStatus = issues[idx].status;
    issues[idx].status = status;
    issues[idx].updated_at = new Date().toISOString();
    issues[idx].assigned_authority_id = user.id;

    this.setItem('issues', issues);

    // Write update log
    const updates = this.getIssueUpdates();
    updates.push({
      id: `upd_${Math.random().toString(36).substring(2, 9)}`,
      issue_id: issueId,
      authority_id: user.id,
      authority_name: user.full_name,
      status,
      comment,
      created_at: new Date().toISOString()
    });
    this.setItem('issue_updates', updates);

    // Notify Reporter
    const reporterId = issues[idx].reporter_id;
    if (reporterId !== 'anonymous') {
      this.sendNotification(
        reporterId,
        'Issue Progress Update',
        `Your report "${issues[idx].title}" status has changed from ${prevStatus} to ${status}.`,
        'issue_update'
      );
      
      // Additional points if resolved
      if (status === 'resolved') {
        const reporter = this.getProfiles().find(p => p.id === reporterId);
        if (reporter) {
          reporter.volunteer_points += 30;
          reporter.community_score += 25;
          this.updateProfile(reporter);
        }
      }
    }

    return issues[idx];
  }

  // Messaging System
  getOrCreateChatRoom(providerId: string): ChatRoom {
    const seeker = this.getCurrentUser();
    if (!seeker) throw new Error('Authentication required');

    const rooms = this.getRooms();
    let room = rooms.find(r => r.seeker_id === seeker.id && r.provider_id === providerId);

    if (!room) {
      const provider = this.getProfiles().find(p => p.id === providerId);
      if (!provider) throw new Error('Provider not found');

      room = {
        id: `room_${Math.random().toString(36).substring(2, 9)}`,
        seeker_id: seeker.id,
        seeker_name: seeker.full_name,
        seeker_avatar: seeker.avatar_url,
        provider_id: provider.id,
        provider_name: provider.full_name,
        provider_avatar: provider.avatar_url,
        last_message: 'Room opened',
        last_message_time: new Date().toISOString(),
        created_at: new Date().toISOString()
      };
      rooms.push(room);
      this.setItem('rooms', rooms);
    }
    return room;
  }

  sendMessage(roomId: string, text: string): Message {
    const user = this.getCurrentUser();
    if (!user) throw new Error('Authentication required');

    const messages = this.getMessages();
    const rooms = this.getRooms();
    const roomIdx = rooms.findIndex(r => r.id === roomId);
    if (roomIdx === -1) throw new Error('Room not found');

    const newMsg: Message = {
      id: `msg_${Math.random().toString(36).substring(2, 9)}`,
      room_id: roomId,
      sender_id: user.id,
      sender_name: user.full_name,
      text,
      read: false,
      created_at: new Date().toISOString()
    };

    messages.push(newMsg);
    this.setItem('messages', messages);

    // Update room summary
    rooms[roomIdx].last_message = text;
    rooms[roomIdx].last_message_time = newMsg.created_at;
    this.setItem('rooms', rooms);

    // Trigger Notification for the recipient
    const recipientId = rooms[roomIdx].seeker_id === user.id ? rooms[roomIdx].provider_id : rooms[roomIdx].seeker_id;
    this.sendNotification(
      recipientId,
      'New message from ' + user.full_name,
      text.length > 40 ? text.substring(0, 37) + '...' : text,
      'message'
    );

    return newMsg;
  }

  // Notifications
  sendNotification(userId: string, title: string, content: string, type: Notification['type']): Notification {
    const notifications = this.getItem<Notification[]>('notifications', DEFAULT_NOTIFICATIONS);
    const newNotif: Notification = {
      id: `not_${Math.random().toString(36).substring(2, 9)}`,
      user_id: userId,
      title,
      content,
      type,
      read: false,
      created_at: new Date().toISOString()
    };
    notifications.push(newNotif);
    this.setItem('notifications', notifications);
    return newNotif;
  }

  markNotificationsAsRead(userId: string): void {
    const notifications = this.getItem<Notification[]>('notifications', DEFAULT_NOTIFICATIONS);
    const updated = notifications.map(n => n.user_id === userId ? { ...n, read: true } : n);
    this.setItem('notifications', updated);
  }

  // Leaderboard statistics
  getLeaderboard(): LeaderboardEntry[] {
    const profiles = this.getProfiles();
    return profiles
      .map(p => ({
        profile_id: p.id,
        name: p.full_name,
        role: p.role,
        community_score: p.community_score
      }))
      .sort((a, b) => b.community_score - a.community_score)
      .map((entry, index) => ({ ...entry, rank: index + 1 }));
  }

  // AI Recommendation Engine Mock
  getAIServiceRecommendations(userId: string): Service[] {
    const user = this.getProfiles().find(p => p.id === userId);
    const services = this.getServices();
    
    if (!user) return services.slice(0, 3);
    
    return [...services]
      .map(srv => {
        const provider = this.getProfiles().find(p => p.id === srv.provider_id);
        const distance = provider 
          ? getDistanceKm(user.location.lat, user.location.lng, provider.location.lat, provider.location.lng) 
          : 999;
        const rating = provider?.rating || 5.0;
        return { ...srv, distance, rating };
      })
      .sort((a, b) => (a.distance || 0) - (b.distance || 0))
      .slice(0, 3);
  }
}

export const mockDb = new ConnectHubMockDb();
