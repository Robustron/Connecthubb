# 🛠️ ConnectHub

ConnectHub is a developer-first, premium **hyperlocal service marketplace & civic grievance reporting platform** designed to connect local citizens, service providers, and municipal authorities. 

Inspired by clean, technical dark layouts (such as Scale AI), the interface is engineered with a deep obsidian theme, glowing neon accents, and interactive mapping.

---

## 🚀 Key Features

* **Hyperlocal Service Marketplace**: Search, filter, and coordinate with certified local experts (Plumbing, Electrical, Tutoring, Cleaning, Home Renovation, etc.) based on geo-proximity and budget.
* **Civic Incident Reporting**: Interactive coordinates picker and map logging (using Leaflet Maps & CartoDB Dark Tiles) for potholes, broken streetlights, or waste clearance.
* **Gamified Volunteering**: Citizens earn **Volunteer Points** (`pts`) and unlock achievement badges by reporting civic problems and participating in neighborhood cleanup drives.
* **Real-time Simulating Chat**: Direct user-to-provider text message threads styled with custom neon sky-blue to yellow gradient message bubbles and container-scoped scroll locks.
* **Dual-Mode Data Architecture**: Out-of-the-box stateful mockup database (`localStorage`) for zero-config testing that seamlessly transitions to active **Supabase Cloud PostgreSQL** integration.

---

## 🛠️ Technology Stack

* **Framework**: [Next.js 15](https://nextjs.org/) (App Router, Turbopack)
* **Language**: TypeScript
* **Styling**: Tailwind CSS & Vanilla CSS (Obsidian dark variables, Blueprint grids, Ambient radial glow layers)
* **Animations**: Framer Motion
* **Maps**: Leaflet Maps (CartoDB Dark Neutral theme)
* **Backend & Security**: Supabase (PostgreSQL, Row-Level Security, database triggers)
* **Icons**: Lucide React

---

## 📁 File Structure

```text
├── app/
│   ├── globals.css                # Obsidian tech theme, grid lines, radial glows, scrollbars
│   ├── layout.tsx                 # Root layout, navigation header, and metadata
│   ├── page.tsx                   # Scale AI-style Landing Page (Hero, Categories, Testimonials, FAQ)
│   ├── (auth)/
│   │   ├── login/page.tsx         # Sign-in panel with one-click demo login shortcuts
│   │   ├── signup/page.tsx        # Sign-up page with role selectors (Seeker, Provider, Authority)
│   │   └── forgot-password/       # Mock verification screen
│   ├── dashboard/page.tsx         # Workspace consoles for Seekers, Providers, and Authorities
│   ├── marketplace/page.tsx       # Search deck, radius filter, and provider cards listing
│   ├── issues/page.tsx            # Incident report form, live maps, and incident feed logs
│   ├── chat/page.tsx              # Secure user chat panel with auto-scrolling containers
│   └── profile/page.tsx           # Portfolio manager, volunteer ratings, and badges
├── components/
│   ├── GlassCard.tsx              # Translucent glass container component
│   ├── Map.tsx                    # Client-only Leaflet Map wrapper
│   ├── Navbar.tsx                 # Navigation bar, notifications dropdown, and profile routing
│   └── Footer.tsx                 # Site map links and footer information
├── lib/
│   ├── mockDb.ts                  # Stateful local storage mock database with upgrade logic
│   └── supabaseClient.ts          # Supabase client instantiation
├── services/
│   └── db.ts                      # Central API client routing queries between Mock and Cloud Supabase
├── supabase/
│   ├── schema.sql                 # Cloud SQL database structure migrations file
│   └── seed.sql                   # Service categories seeds
```

---

## ⚙️ Getting Started

### 1. Installation

Clone this repository and install dependencies:

```bash
git clone https://github.com/Robustron/Connecthubb.git
cd Connecthubb
npm install
```

### 2. Launch Local Server

Run the Next.js development server using Turbopack:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

---

## 🧪 Interactive Testing Guide (Zero Configuration)

You can immediately test all core workflows without configuring any database credentials using our built-in demo profiles:

### 1. Seeker Experience (Priya Sharma)
* Click **Log In** -> Select **Login as Priya Sharma (Seeker)**.
* Click **Services** in the header. Explore the 13 seeded providers across 8 categories.
* Click **Contact** on any provider card to open the Chat window, send messages, and receive automated mock responses.
* Go to your **Dashboard** and click **Post Service Request** to publish a plumbing or painting requirement in Kharghar.

### 2. Provider Experience (Rohan Mehta)
* Log out and **Log In** -> Select **Login as Rohan Mehta (Plumber)**.
* Observe your provider analytics dashboard (with a custom sky-blue/yellow vector earnings graph) and toggle your availability status.
* View incoming matched neighborhood requests and modify your skill sets on the sidebar.

### 3. Authority Experience (Officer Devendra Patil)
* Log out and **Log In** -> Select **Login as Officer Devendra Patil (Authority)**.
* Inspect reported civic incidents plotted in real-time on the Leaflet map.
* Expand any ticket row, click **Update Status**, change status to *Resolved*, add resolution comments, and click **Save Update**.
* Draft and broadcast urgent neighborhood warnings using the Civil Alerts Composer.

---

## ☁️ Production Supabase Setup

To transition from the local mock database to your cloud Supabase database:

1. Create a new project at [database.supabase.com](https://database.supabase.com).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Paste and run the contents of [supabase/schema.sql](supabase/schema.sql) followed by [supabase/seed.sql](supabase/seed.sql).
4. Copy your project connection credentials.
5. Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-url.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-api-anon-key
   ```
6. Restart your server (`npm run dev`). The system will automatically detect the variables and route all transactions directly to your cloud PostgreSQL database.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more details.
