# Architecture Overview: Insurance AI Hub

## 1. High-Level Architecture

The Insurance AI Hub is built on a modern Jamstack architecture, utilizing a static frontend client that communicates with a Backend-as-a-Service (BaaS) platform. This approach ensures scalability, security, and a fast user experience. The platform is **100% production-ready** with all core features implemented and tested.

## 2. Technology Stack

### 2.1. Frontend
- **Framework:** React 18.3 with Vite
- **Language:** TypeScript for type safety
- **Styling:** Tailwind CSS with shadcn/ui component library
- **Routing:** React Router DOM for client-side navigation
- **Data Fetching:** Supabase client for real-time data synchronization
- **Animations:** Framer Motion for smooth page transitions and micro-interactions
- **Forms:** React Hook Form with Zod validation
- **Loading States:** Custom loading components with spinners, shimmer effects, and skeleton screens

### 2.2. Backend (Supabase)
The backend is powered entirely by Supabase, which provides a suite of tools built on top of enterprise-grade open-source technologies.

- **Database:** A dedicated PostgreSQL database with 13 tables and comprehensive relationships.
  - **Schema:** The database schema, including all tables, roles, and policies, is managed via Supabase Migrations located in the `/supabase/migrations` directory.
  - **Advanced Features:** Database triggers for automatic reaction counting, comprehensive RLS policies, and insurance types seeding.
- **Authentication:** Supabase Auth handles all user authentication with role-based access control (User/Company/Admin).
- **Row Level Security (RLS):** RLS is enabled on all 13 tables with 25+ policies ensuring data security and proper access control.
- **Serverless Functions:** Supabase Edge Functions for custom server-side logic.
  - **AI Chat Function:** Processes user queries with OpenAI & Groq integration, includes RAG system and failover logic.
- **Storage:** Supabase Storage for blog featured images and file uploads with proper access policies.

## 3. Data Flow

1.  **User Interaction:** The user interacts with the React frontend application in their browser.
2.  **API Calls:** The frontend client makes calls to the Supabase backend using the `supabase-js` library.
3.  **Authentication & Authorization:** Supabase Auth verifies the user's identity (via JWT). The PostgreSQL database then uses RLS policies to authorize the requested data operation.
4.  **Data Retrieval:** If authorized, the database returns the requested data to the client.
5.  **Function Execution:** For specific tasks (like AI chat), the client can invoke a Supabase Edge Function, which executes its logic and returns a response.
6.  **Real-time Updates:** Supabase real-time subscriptions provide live updates for leads, notifications, and other dynamic content.
7.  **File Storage:** Blog featured images and other files are stored in Supabase Storage with proper access controls.

## 4. Key Features Implemented

### 4.1. Multi-User System
- **Regular Users:** Browse companies, ask questions, get quotes, manage leads
- **Insurance Companies:** Complete dashboard, lead management, blog publishing with featured images
- **Administrators:** Full platform control, company verification, content moderation

### 4.2. AI-Powered Features
- **Smart AI Chat Widget** with OpenAI & Groq integration and failover
- **Retrieval-Augmented Generation (RAG)** - AI knows about registered companies
- **Anti-hallucination system** - AI only recommends existing companies
- **Context-aware responses** for insurance advice

### 4.3. Business Features
- **Company Approval Workflow** for new registrations
- **Lead Management System** with status tracking (new/contacted/closed)
- **Blog System** with featured image uploads via Supabase Storage
- **Reaction System** with automatic counting via database triggers
- **Insurance Types Management** with comprehensive service categories

### 4.4. Design & UX
- **Loading States** with spinners, shimmer effects, and skeleton screens
- **Hover Animations** with lift, scale, and shadow effects
- **Smooth Page Transitions** with Framer Motion
- **Professional Design System** with semantic colors and glassmorphism effects
