# Product Requirements Document (PRD) for Insurance AI Hub

## 1. Vision

To create a centralized, AI-powered platform that simplifies the process of finding and purchasing insurance. The hub connects insurance-seeking customers with a curated selection of insurance companies and agents, providing smart guidance and a seamless user experience. **STATUS: 100% COMPLETE AND PRODUCTION-READY**

## 2. User Roles & Personas

*   **Customer:** An individual looking to research, compare, and get quotes for various types of insurance (e.g., health, auto, home, life). They value ease of use, transparency, and trustworthy advice.
*   **Company/Agent:** An insurance provider or agent who wants to list their products on the platform to generate qualified leads and connect with potential customers.
*   **Administrator:** A platform manager responsible for user management, approving company registrations, managing content, and overseeing the overall health of the application.

## 3. Core Features & Functionality

### 3.1. Customer-Facing Features ✅ COMPLETE
- **Authentication:** Secure sign-up and login for customers with role-based access control.
- **Insurance Discovery:** Browse and learn about different types of insurance with comprehensive categorization.
- **Company Listings:** View profiles of approved insurance companies with advanced search and filtering.
- **Lead Generation:** Submit unified forms to request quotes with status tracking and management.
- **AI Chat Widget:** Interactive chatbot with OpenAI & Groq integration, RAG system, and anti-hallucination measures.
- **Content Hub:** Access to blog and Q&A sections with like/dislike reactions and automatic counting.
- **Loading States:** Comprehensive loading states with spinners, shimmer effects, and skeleton screens.
- **Animations:** Smooth page transitions and hover effects with Framer Motion.

### 3.2. Company-Facing Features ✅ COMPLETE
- **Authentication:** Secure sign-up and login for company representatives with role-based access.
- **Company Profile Management:** Create and manage public profiles with insurance service offerings.
- **Lead Dashboard:** View and manage leads with status tracking (new/contacted/closed).
- **Blog Publishing:** Create and publish blog posts with featured image uploads via Supabase Storage.
- **Company Approval Workflow:** New registrations require admin approval for quality control.
- **Insurance Types Management:** Comprehensive service categorization with 10+ seeded categories.

### 3.3. Admin-Facing Features ✅ COMPLETE
- **Admin Dashboard:** Centralized interface for complete platform management.
- **User Management:** View and manage all registered users (customers and companies).
- **Company Approval System:** Review and approve/reject new company registrations with status tracking.
- **Content Management:** Add, edit, and remove blog posts and Q&A articles with moderation capabilities.
- **Lead Management:** Oversee all platform leads and company interactions.
- **Analytics Foundation:** Built-in metrics collection for platform performance tracking.

## 4. Non-Functional Requirements ✅ COMPLETE

- **Security:** ✅ Comprehensive security with Row Level Security (RLS) on all 13 tables, 25+ policies, input validation with Zod, and secure authentication.
- **Performance:** ✅ Fast and responsive with code splitting, lazy loading, image optimization, and database indexing.
- **SEO:** ✅ Strong technical SEO foundation with structured data, meta tags, semantic HTML, and optimized loading times.
- **Accessibility:** ✅ WCAG 2.1 AA compliant with ARIA labels, keyboard navigation, and screen reader support.
- **Mobile Responsiveness:** ✅ Fully responsive design that works perfectly on all devices.
- **Scalability:** ✅ Built to handle thousands of users with Supabase's enterprise-grade infrastructure.
