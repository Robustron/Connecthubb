-- ConnectHub Database Schema Migration

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text not null,
  avatar_url text,
  role text not null check (role in ('seeker', 'provider', 'authority')),
  bio text,
  location jsonb not null default '{"lat": 12.9716, "lng": 77.5946, "address": "Koramangala, Bengaluru"}'::jsonb,
  rating numeric(3,2) default 5.00,
  reviews_count integer default 0,
  experience_years integer,
  skills text[],
  certificates text[],
  portfolio text[],
  availability text check (availability in ('available', 'busy', 'offline')),
  provider_score integer default 80,
  volunteer_points integer default 0,
  community_score integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. SERVICE CATEGORIES TABLE
create table public.service_categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text not null unique,
  icon text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. SERVICES TABLE (Listed by Providers)
create table public.services (
  id uuid default uuid_generate_v4() primary key,
  provider_id uuid references public.profiles(id) on delete cascade not null,
  provider_name text not null,
  provider_avatar text,
  category_id uuid references public.service_categories(id) on delete restrict not null,
  title text not null,
  description text not null,
  price_rate numeric(10,2) not null,
  price_type text not null check (price_type in ('hourly', 'fixed')),
  experience_years integer not null,
  active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. SERVICE REQUESTS TABLE (Created by Seekers)
create table public.service_requests (
  id uuid default uuid_generate_v4() primary key,
  seeker_id uuid references public.profiles(id) on delete cascade not null,
  seeker_name text not null,
  seeker_avatar text,
  provider_id uuid references public.profiles(id) on delete set null,
  provider_name text,
  category_id uuid references public.service_categories(id) on delete restrict not null,
  title text not null,
  description text not null,
  budget numeric(10,2) not null,
  urgency text not null check (urgency in ('low', 'medium', 'high')),
  deadline date not null,
  location jsonb not null,
  status text default 'open' not null check (status in ('open', 'assigned', 'in_progress', 'completed', 'cancelled')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. COMMUNITY ISSUES TABLE
create table public.community_issues (
  id uuid default uuid_generate_v4() primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null default 'Anonymous Neighbor',
  title text not null,
  description text not null,
  category text not null check (category in ('potholes', 'streetlights', 'garbage', 'water_leakage', 'road_damage', 'safety', 'other')),
  images text[] default '{}'::text[],
  location jsonb not null,
  priority text not null check (priority in ('low', 'medium', 'high', 'critical')),
  status text default 'reported' not null check (status in ('reported', 'under_review', 'assigned', 'resolved', 'closed')),
  assigned_authority_id uuid references public.profiles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. ISSUE STATUS UPDATES LOG
create table public.issue_updates (
  id uuid default uuid_generate_v4() primary key,
  issue_id uuid references public.community_issues(id) on delete cascade not null,
  authority_id uuid references public.profiles(id) on delete cascade not null,
  authority_name text not null,
  status text not null,
  comment text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. CHAT ROOMS TABLE
create table public.chat_rooms (
  id uuid default uuid_generate_v4() primary key,
  seeker_id uuid references public.profiles(id) on delete cascade not null,
  seeker_name text not null,
  seeker_avatar text,
  provider_id uuid references public.profiles(id) on delete cascade not null,
  provider_name text not null,
  provider_avatar text,
  last_message text,
  last_message_time timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. MESSAGES TABLE
create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.chat_rooms(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  sender_name text not null,
  text text not null,
  media_url text,
  read boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. NOTIFICATIONS TABLE
create table public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  content text not null,
  type text not null check (type in ('new_request', 'request_accepted', 'message', 'issue_update', 'system')),
  read boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.services enable row level security;
alter table public.service_requests enable row level security;
alter table public.community_issues enable row level security;
alter table public.issue_updates enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- 10. ROW LEVEL SECURITY (RLS) POLICIES

-- Profiles policies
create policy "Allow public read access to profiles" on public.profiles
  for select using (true);

create policy "Allow users to update their own profile" on public.profiles
  for update using (auth.uid() = id);

-- Service categories policies
create policy "Allow public read access to categories" on public.service_categories
  for select using (true);

-- Services policies
create policy "Allow public read access to active services" on public.services
  for select using (active = true);

create policy "Allow providers to manage their own services" on public.services
  for all using (auth.uid() = provider_id);

-- Service requests policies
create policy "Allow seekers to manage their requests" on public.service_requests
  for all using (auth.uid() = seeker_id);

create policy "Allow matching providers to read open requests" on public.service_requests
  for select using (true);

-- Community issues policies
create policy "Allow public read access to community issues" on public.community_issues
  for select using (true);

create policy "Allow authenticated users to file issues" on public.community_issues
  for insert with check (auth.uid() is not null);

create policy "Allow authorities to update issues status" on public.community_issues
  for update using (
    exists (
      select 1 from public.profiles 
      where profiles.id = auth.uid() and profiles.role = 'authority'
    )
  );

-- Chat rooms policies
create policy "Allow members to access their chat rooms" on public.chat_rooms
  for all using (auth.uid() = seeker_id or auth.uid() = provider_id);

-- Messages policies
create policy "Allow room members to access messages" on public.messages
  for all using (
    exists (
      select 1 from public.chat_rooms 
      where chat_rooms.id = messages.room_id 
      and (chat_rooms.seeker_id = auth.uid() or chat_rooms.provider_id = auth.uid())
    )
  );

-- Notifications policies
create policy "Allow users to manage their own notifications" on public.notifications
  for all using (auth.uid() = user_id);

-- 11. PROFILE CREATION DATABASE TRIGGER
-- Create a trigger that automatically inserts a profile entry when a user signs up on Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'Anonymous Neighbor'),
    coalesce(new.raw_user_meta_data->>'role', 'seeker')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
