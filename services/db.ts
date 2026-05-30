import { supabase } from '../lib/supabaseClient';
import { mockDb, getDistanceKm } from '../lib/mockDb';
import { 
  Profile, Service, ServiceCategory, ServiceRequest, 
  CommunityIssue, IssueUpdate, ChatRoom, Message, 
  Notification, LeaderboardEntry, IssueStatus, Badge
} from '../types';

export { getDistanceKm };

export const dbService = {
  // Check if running on real supabase
  isSupabaseActive(): boolean {
    return supabase !== null;
  },

  // Auth Operations
  async getCurrentUser(): Promise<Profile | null> {
    if (supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      return data;
    }
    return mockDb.getCurrentUser();
  },

  async login(email: string): Promise<Profile | null> {
    if (supabase) {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .single();
      return data;
    }
    return mockDb.login(email);
  },

  async signUp(email: string, fullName: string, role: Profile['role'], address: string): Promise<Profile> {
    if (supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          email,
          full_name: fullName,
          role,
          location: { lat: 12.9716, lng: 77.5946, address },
          rating: 5.0,
          reviews_count: 0,
          volunteer_points: 0,
          community_score: 0,
          created_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.signUp(email, fullName, role, address);
  },

  async logout(): Promise<void> {
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }
    mockDb.logout();
  },

  async updateProfile(profile: Partial<Profile>): Promise<Profile> {
    if (supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update(profile)
        .eq('id', profile.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.updateProfile(profile);
  },

  // Fetch all profiles (for marketplace and authority logs joins)
  async getProfiles(): Promise<Profile[]> {
    if (supabase) {
      const { data } = await supabase.from('profiles').select('*');
      return data || [];
    }
    return mockDb.getProfiles();
  },

  // Metadata Categories
  async getCategories(): Promise<ServiceCategory[]> {
    if (supabase) {
      const { data } = await supabase.from('service_categories').select('*');
      return data || [];
    }
    return mockDb.getCategories();
  },

  // Marketplace Services
  async getServices(): Promise<Service[]> {
    if (supabase) {
      const { data } = await supabase.from('services').select('*').eq('active', true);
      return data || [];
    }
    return mockDb.getServices();
  },

  async addService(title: string, desc: string, catId: string, priceRate: number, priceType: 'hourly'|'fixed', experience: number): Promise<Service> {
    if (supabase) {
      const user = await this.getCurrentUser();
      if (!user) throw new Error('Unauthenticated');
      const { data, error } = await supabase
        .from('services')
        .insert({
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
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.addService(title, desc, catId, priceRate, priceType, experience);
  },

  // Service Requests
  async getRequests(): Promise<ServiceRequest[]> {
    if (supabase) {
      const { data } = await supabase.from('service_requests').select('*');
      return data || [];
    }
    return mockDb.getRequests();
  },

  async postServiceRequest(title: string, desc: string, catId: string, budget: number, urgency: 'low'|'medium'|'high', deadline: string, address: string): Promise<ServiceRequest> {
    if (supabase) {
      const user = await this.getCurrentUser();
      if (!user) throw new Error('Unauthenticated');
      const { data, error } = await supabase
        .from('service_requests')
        .insert({
          seeker_id: user.id,
          seeker_name: user.full_name,
          seeker_avatar: user.avatar_url,
          category_id: catId,
          title,
          description: desc,
          budget,
          urgency,
          deadline,
          location: { lat: 12.9716, lng: 77.5946, address },
          status: 'open',
          created_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.postServiceRequest(title, desc, catId, budget, urgency, deadline, address);
  },

  // Issues Reporting
  async getIssues(): Promise<CommunityIssue[]> {
    if (supabase) {
      const { data } = await supabase.from('community_issues').select('*');
      return data || [];
    }
    return mockDb.getIssues();
  },

  async getIssueUpdates(issueId: string): Promise<IssueUpdate[]> {
    if (supabase) {
      const { data } = await supabase.from('issue_updates').select('*').eq('issue_id', issueId);
      return data || [];
    }
    return mockDb.getIssueUpdates().filter(u => u.issue_id === issueId);
  },

  async postCommunityIssue(
    title: string, 
    desc: string, 
    category: CommunityIssue['category'], 
    address: string, 
    priority: CommunityIssue['priority'], 
    coordinates: { lat: number; lng: number }
  ): Promise<CommunityIssue> {
    if (supabase) {
      const user = await this.getCurrentUser();
      const { data, error } = await supabase
        .from('community_issues')
        .insert({
          reporter_id: user ? user.id : null,
          reporter_name: user ? user.full_name : 'Anonymous',
          title,
          description: desc,
          category,
          images: [],
          location: { lat: coordinates.lat, lng: coordinates.lng, address },
          priority,
          status: 'reported',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.postCommunityIssue(title, desc, category, address, priority, coordinates);
  },

  async updateIssueStatus(issueId: string, status: IssueStatus, comment: string): Promise<CommunityIssue> {
    if (supabase) {
      const user = await this.getCurrentUser();
      if (!user) throw new Error('Unauthenticated');
      
      const { data, error } = await supabase
        .from('community_issues')
        .update({ status, updated_at: new Date().toISOString(), assigned_authority_id: user.id })
        .eq('id', issueId)
        .select()
        .single();
      if (error) throw error;

      await supabase.from('issue_updates').insert({
        issue_id: issueId,
        authority_id: user.id,
        authority_name: user.full_name,
        status,
        comment,
        created_at: new Date().toISOString()
      });

      return data;
    }
    return mockDb.updateIssueStatus(issueId, status, comment);
  },

  // Messaging System
  async getRooms(): Promise<ChatRoom[]> {
    if (supabase) {
      const user = await this.getCurrentUser();
      if (!user) return [];
      const { data } = await supabase
        .from('chat_rooms')
        .select('*')
        .or(`seeker_id.eq.${user.id},provider_id.eq.${user.id}`);
      return data || [];
    }
    return mockDb.getRooms();
  },

  async getMessages(roomId: string): Promise<Message[]> {
    if (supabase) {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });
      return data || [];
    }
    return mockDb.getMessages().filter(m => m.room_id === roomId);
  },

  async getOrCreateChatRoom(providerId: string): Promise<ChatRoom> {
    if (supabase) {
      const seeker = await this.getCurrentUser();
      if (!seeker) throw new Error('Unauthenticated');

      // Check if room exists
      const { data: existing } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('seeker_id', seeker.id)
        .eq('provider_id', providerId)
        .maybeSingle();

      if (existing) return existing;

      // Fetch provider profile
      const { data: provider } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', providerId)
        .single();

      const { data: newRoom, error } = await supabase
        .from('chat_rooms')
        .insert({
          seeker_id: seeker.id,
          seeker_name: seeker.full_name,
          seeker_avatar: seeker.avatar_url,
          provider_id: providerId,
          provider_name: provider.full_name,
          provider_avatar: provider.avatar_url,
          created_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return newRoom;
    }
    return mockDb.getOrCreateChatRoom(providerId);
  },

  async sendMessage(roomId: string, text: string): Promise<Message> {
    if (supabase) {
      const user = await this.getCurrentUser();
      if (!user) throw new Error('Unauthenticated');

      const { data: newMsg, error } = await supabase
        .from('messages')
        .insert({
          room_id: roomId,
          sender_id: user.id,
          sender_name: user.full_name,
          text,
          read: false,
          created_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;

      // Update room last message
      await supabase
        .from('chat_rooms')
        .update({ last_message: text, last_message_time: newMsg.created_at })
        .eq('id', roomId);

      return newMsg;
    }
    return mockDb.sendMessage(roomId, text);
  },

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    if (supabase) {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      return data || [];
    }
    return mockDb.getNotifications(userId);
  },

  async markNotificationsAsRead(userId: string): Promise<void> {
    if (supabase) {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId);
      return;
    }
    mockDb.markNotificationsAsRead(userId);
  },

  async sendNotification(userId: string, title: string, content: string, type: Notification['type']): Promise<Notification> {
    if (supabase) {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          title,
          content,
          type,
          read: false,
          created_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return mockDb.sendNotification(userId, title, content, type);
  },

  // Gamification
  async getBadges(): Promise<Badge[]> {
    return mockDb.getBadges();
  },

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    if (supabase) {
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, role, community_score')
        .order('community_score', { ascending: false });
      
      return (data || []).map((p, idx) => ({
        profile_id: p.id,
        name: p.full_name,
        role: p.role,
        community_score: p.community_score || 0,
        rank: idx + 1
      }));
    }
    return mockDb.getLeaderboard();
  },

  // AI recommendations
  async getAIServiceRecommendations(userId: string): Promise<Service[]> {
    return mockDb.getAIServiceRecommendations(userId);
  }
};
