# 🗄️ Insurance AI Hub - Database Setup Guide

This guide will walk you through setting up your own Supabase project to work with the Insurance AI Hub application. By following these steps, you will create a perfect replica of the required database structure with all advanced features.

## 🎯 **What You'll Get**

✅ **13 Production Tables** with comprehensive relationships  
✅ **25+ RLS Policies** for complete data security  
✅ **Database Triggers** for automatic reaction counting  
✅ **Company Approval Workflow** with status tracking  
✅ **Lead Management System** with status updates  
✅ **Insurance Types Seeding** with 10+ categories  
✅ **Supabase Storage** integration for file uploads  
✅ **Edge Functions** for AI chat with RAG system  

## Prerequisites

1.  **A Supabase Account:** You will need a free Supabase account. You can sign up at [supabase.com](https://supabase.com).
2.  **Node.js and npm:** The Supabase Command Line Interface (CLI) is run through `npx`, which is part of Node.js. You can download it from [nodejs.org](https://nodejs.org).
3.  **Docker Desktop:** The Supabase CLI uses Docker to manage local development databases. You must install and run Docker Desktop. You can download it from [docker.com](https://www.docker.com/products/docker-desktop).

## Step-by-Step Instructions

### 1. Create a New Supabase Project

-   Log in to your Supabase account.
-   On the dashboard, click on **New Project**.
-   Choose your organization, give your project a name, and generate a secure database password.
-   Select a region that is geographically close to you.
-   Click **Create Project** and wait for it to be initialized.

### 2. Get Your Project Credentials

-   Once your project is ready, navigate to **Project Settings** (the gear icon in the left sidebar).
-   Go to the **API** section.
-   You will need two pieces of information from this page for your application's environment file (`.env`):
    -   Your **Project URL**.
    -   Your **`anon` public API Key**.

### 3. Clone the Application Repository

-   Open a terminal or command prompt on your computer.
-   Clone the application's source code from its repository.
-   Navigate into the project's root directory:
    ```bash
    cd path/to/your/project
    ```

### 4. Link Your Local Project to Supabase

-   In your terminal, at the root of the project, run the following command. You will need to get your **Project Ref** from the Supabase dashboard (Project Settings > General).
    ```bash
    npx supabase link --project-ref YOUR_PROJECT_REF
    ```
-   The CLI will ask you for your database password. Enter the password you created in Step 1.

### 5. Apply the Database Migrations

-   This is the final and most important step. The project includes a `supabase/migrations` directory, which contains the complete blueprint of the database schema.
-   Run the following command to apply this blueprint to your new, empty Supabase project:
    ```bash
    npx supabase db push
    ```
-   The CLI will connect to your Supabase project and execute the SQL commands in the migration files. This single command will create all necessary tables, roles, security policies, database triggers, and even configure the Storage bucket for image uploads.

### 6. Deploy AI Chat Edge Function

- Deploy the AI chat function with RAG capabilities:
  ```bash
  npx supabase functions deploy ai-chat
  ```

### 7. Set Up Environment Secrets for AI Chat

- The AI Chat widget requires API keys from OpenAI and/or Groq to function. Add these as secrets in your Supabase project.
- Navigate to **Project Settings** > **API** > **Secrets**.
- Click on **Add new secret** and create the following entries:
  - **Secret Name:** `OPENAI_API_KEY` -> **Secret Value:** Your OpenAI API key.
  - **Secret Name:** `GROQ_API_KEY` -> **Secret Value:** Your Groq API key.
- The application is designed with failover and RAG system, so it will work even if only one of the two keys is provided.

## What's Been Set Up Automatically

By running the `npx supabase db push` command, the following have been configured in your new Supabase project:

### **Database Schema (13 Tables)**
- **profiles** - User accounts with role-based authentication
- **company_profiles** - Company information with approval workflow
- **insurance_types** - Comprehensive insurance categories (10+ seeded)
- **company_insurance_types** - Many-to-many company-insurance relationships
- **blogs** - Blog posts with featured image support
- **blog_reactions** - User engagement with automatic counting
- **questions** - Q&A community questions with reactions
- **answers** - Community answers with engagement tracking
- **qa_reactions** - Q&A engagement with trigger-based counting
- **leads** - Customer inquiries with status tracking
- **chat_sessions** - AI chat conversation sessions
- **chat_messages** - Individual chat messages
- **notifications** - User notification system

### **Advanced Features**
- **Storage Bucket:** A public storage bucket named `blog-images` for featured image uploads
- **Row Level Security (RLS):** 25+ security policies ensuring proper data access control
- **Database Triggers:** Automated triggers for reaction counting and data updates
- **Company Approval Workflow:** Status tracking for new company registrations
- **Lead Management:** Status tracking system (new/contacted/closed)
- **Insurance Types Seeding:** Pre-populated with comprehensive insurance categories
- **Storage Policies:** Security policies for file uploads with proper access controls

## 🎉 **Setup Complete!**

Your Supabase project is now fully configured with all advanced features:

✅ **Complete Database Schema** with 13 tables and relationships  
✅ **Advanced Security** with 25+ RLS policies  
✅ **AI Chat Function** with RAG system deployed  
✅ **Company Approval Workflow** ready for new registrations  
✅ **Lead Management System** with status tracking  
✅ **Blog System** with featured image uploads  
✅ **Reaction System** with automatic counting  
✅ **Insurance Types** pre-populated with categories  

## 🚀 **Next Steps**

1. **Set up your frontend application** (see CUSTOMER_SETUP_GUIDE.md)
2. **Configure environment variables** with your Supabase credentials
3. **Test all functionality** including AI chat and file uploads
4. **Create your first admin user** and start onboarding companies
5. **Deploy to production** (see DEPLOYMENT_GUIDE.md)

Your Insurance AI Hub database is now ready for business! 🎯
