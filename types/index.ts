export type UserRole = 'seeker' | 'provider' | 'authority';

export interface LocationData {
  lat: number;
  lng: number;
  address: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  bio?: string;
  location: LocationData;
  rating: number;
  reviews_count: number;
  experience_years?: number;
  skills?: string[];
  certificates?: string[];
  portfolio?: string[]; // URLs or project titles
  availability?: 'available' | 'busy' | 'offline';
  provider_score?: number; // Trust score out of 100
  volunteer_points: number; // Gamification points for volunteering / issue reporting
  community_score: number; // General contributor score
  created_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  icon: string; // Lucide icon component name
  description: string;
}

export interface Service {
  id: string;
  provider_id: string;
  provider_name: string;
  provider_avatar?: string;
  category_id: string;
  title: string;
  description: string;
  price_rate: number;
  price_type: 'hourly' | 'fixed';
  experience_years: number;
  active: boolean;
  created_at: string;
  distance?: number;
  rating?: number;
}

export type RequestStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

export interface ServiceRequest {
  id: string;
  seeker_id: string;
  seeker_name: string;
  seeker_avatar?: string;
  provider_id?: string;
  provider_name?: string;
  category_id: string;
  title: string;
  description: string;
  budget: number;
  urgency: 'low' | 'medium' | 'high';
  deadline: string;
  location: LocationData;
  status: RequestStatus;
  created_at: string;
}

export type IssueCategory = 'potholes' | 'streetlights' | 'garbage' | 'water_leakage' | 'road_damage' | 'safety' | 'other';
export type IssueStatus = 'reported' | 'under_review' | 'assigned' | 'resolved' | 'closed';

export interface CommunityIssue {
  id: string;
  reporter_id: string;
  reporter_name: string;
  title: string;
  description: string;
  category: IssueCategory;
  images: string[];
  location: LocationData;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: IssueStatus;
  assigned_authority_id?: string;
  created_at: string;
  updated_at: string;
}

export interface IssueUpdate {
  id: string;
  issue_id: string;
  authority_id: string;
  authority_name: string;
  status: IssueStatus;
  comment: string;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  seeker_id: string;
  seeker_name: string;
  seeker_avatar?: string;
  provider_id: string;
  provider_name: string;
  provider_avatar?: string;
  last_message?: string;
  last_message_time?: string;
  created_at: string;
}

export interface Message {
  id: string;
  room_id: string;
  sender_id: string;
  sender_name: string;
  text: string;
  media_url?: string;
  read: boolean;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  content: string;
  type: 'new_request' | 'request_accepted' | 'message' | 'issue_update' | 'system';
  read: boolean;
  created_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide icon component name
  color: string; // hex or tailwind class
  unlocked_at?: string;
}

export interface LeaderboardEntry {
  profile_id: string;
  name: string;
  role: UserRole;
  community_score: number;
  rank: number;
}
