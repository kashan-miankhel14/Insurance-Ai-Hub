# 🚀 Insurance AI Hub - Customer Setup Guide

## 📋 **Complete Setup Instructions for New Customers**

This guide will walk you through setting up your own instance of the Insurance AI Hub platform. The platform is **100% production-ready** with all features implemented and tested.

---

## 🎯 **What You'll Get**

✅ **Complete Insurance Platform** with multi-user system  
✅ **AI-Powered Chat** with OpenAI & Groq integration  
✅ **Company Management** with approval workflow  
✅ **Lead Generation System** with status tracking  
✅ **Blog System** with featured image uploads  
✅ **Q&A Community** with reactions  
✅ **Professional UI/UX** with animations  
✅ **Mobile-Responsive Design**  
✅ **SEO Optimized**  

---

## 📋 **Prerequisites**

Before you begin, ensure you have:

- **Node.js 18+** installed on your system
- **npm** or **yarn** package manager
- **Git** for version control
- **Supabase account** (free tier works)
- **OpenAI API key** (for AI chat)
- **Groq API key** (for AI failover)

---

## 🛠️ **Step 1: Get the Code**

### Option A: Clone from Repository
```bash
git clone <your-repository-url>
cd insurance-ai-hub-v2
```

### Option B: Download ZIP
1. Download the project ZIP file
2. Extract it to your desired location
3. Open terminal in the project directory

---

## 🗄️ **Step 2: Set Up Supabase Database**

### 2.1 Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `Insurance AI Hub`
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your users
6. Click "Create new project"
7. Wait for project initialization (2-3 minutes)

### 2.2 Get Your Supabase Credentials
1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

### 2.3 Set Up Database Schema
1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Login to Supabase:
   ```bash
   supabase login
   ```

3. Link your project:
   ```bash
   supabase link --project-ref YOUR_PROJECT_ID
   ```

4. Apply database migrations:
   ```bash
   npx supabase db push
   ```

5. Verify setup:
   ```bash
   npx supabase db pull
   ```

---

## 🔑 **Step 3: Configure Environment Variables**

### 3.1 Create Environment File
1. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

2. Open `.env` file and fill in your values:
   ```env
   # Supabase Configuration
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
   
   # App Configuration
   VITE_APP_NAME="Insurance AI Hub"
   VITE_APP_DESCRIPTION="AI-powered insurance platform"
   VITE_APP_URL=https://your-domain.com
   VITE_CONTACT_EMAIL=support@your-domain.com
   ```

### 3.2 Set Up AI API Keys (Supabase Secrets)
1. Go to your Supabase Dashboard
2. Navigate to **Settings** → **API** → **Secrets**
3. Add the following secrets:

   **OpenAI API Key:**
   - Key: `OPENAI_API_KEY`
   - Value: `your-openai-api-key`
   - Get from: [OpenAI Platform](https://platform.openai.com/api-keys)

   **Groq API Key:**
   - Key: `GROQ_API_KEY`
   - Value: `your-groq-api-key`
   - Get from: [Groq Console](https://console.groq.com/keys)

---

## 🤖 **Step 4: Deploy AI Chat Function**

1. Deploy the Edge Function:
   ```bash
   npx supabase functions deploy ai-chat
   ```

2. Verify deployment:
   ```bash
   npx supabase functions list
   ```

---

## 📦 **Step 5: Install Dependencies**

```bash
npm install
```

---

## 🚀 **Step 6: Start Development Server**

```bash
npm run dev
```

Your application will be available at: `http://localhost:5173`

---

## 🐳 **Step 7: Docker Deployment (Optional)**

### 7.1 Build Docker Image
```bash
docker build -t insurance-ai-hub .
```

### 7.2 Run Docker Container
```bash
docker run -p 8080:8080 insurance-ai-hub
```

Your application will be available at: `http://localhost:8080`

### 7.3 Docker Compose (Recommended)
Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  insurance-ai-hub:
    build: .
    ports:
      - "8080:8080"
    environment:
      - VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
      - VITE_SUPABASE_ANON_KEY=${VITE_SUPABASE_ANON_KEY}
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

---

## 🌐 **Step 8: Production Deployment**

### Option A: Vercel (Recommended)
1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel --prod
   ```

3. Set environment variables in Vercel dashboard

### Option B: Netlify
1. Build the project:
   ```bash
   npm run build
   ```

2. Upload `dist` folder to Netlify
3. Set environment variables in Netlify dashboard

### Option C: Traditional Hosting
1. Build the project:
   ```bash
   npm run build
   ```

2. Upload `dist` folder to your web server
3. Configure your web server to serve the static files

---

## 🔧 **Step 9: Initial Configuration**

### 9.1 Create Admin User
1. Go to your application
2. Sign up with your email
3. Go to Supabase Dashboard → **Authentication** → **Users**
4. Find your user and edit the `raw_user_meta_data`
5. Add: `{"role": "admin"}`
6. Save changes

### 9.2 Verify Setup
1. Login to your application
2. You should see the admin dashboard
3. Test the AI chat functionality
4. Create a test company account
5. Test the lead generation system

---

## 📊 **Step 10: Database Verification**

### 10.1 Check Tables
Go to Supabase Dashboard → **Table Editor** and verify these tables exist:
- `profiles`
- `company_profiles`
- `insurance_types`
- `company_insurance_types`
- `blogs`
- `blog_reactions`
- `questions`
- `answers`
- `qa_reactions`
- `leads`
- `chat_sessions`
- `chat_messages`
- `notifications`

### 10.2 Check Insurance Types
Verify that the `insurance_types` table has been populated with categories like:
- Auto Insurance
- Health Insurance
- Home Insurance
- Life Insurance
- Business Insurance
- Travel Insurance
- Pet Insurance
- Disability Insurance
- Long-term Care Insurance
- Umbrella Insurance

---

## 🛡️ **Step 11: Security Configuration**

### 11.1 Row Level Security (RLS)
Verify RLS is enabled on all tables:
1. Go to Supabase Dashboard → **Table Editor**
2. Click on each table
3. Ensure "RLS" is enabled
4. Check that policies are in place

### 11.2 API Keys Security
- Never commit API keys to version control
- Use environment variables for all sensitive data
- Regularly rotate API keys
- Monitor API usage

---

## 🎨 **Step 12: Customization (Optional)**

### 12.1 Branding
1. Update `VITE_APP_NAME` in `.env`
2. Replace logo in `public/` folder
3. Update colors in `tailwind.config.ts`
4. Modify content in `src/pages/Index.tsx`

### 12.2 Features
- Enable/disable features in configuration
- Customize insurance types
- Modify approval workflows
- Add custom fields

---

## 📈 **Step 13: Monitoring & Analytics**

### 13.1 Supabase Monitoring
- Monitor database performance in Supabase Dashboard
- Check API usage and limits
- Review authentication logs

### 13.2 Application Monitoring
- Set up error tracking (Sentry, LogRocket)
- Monitor user engagement
- Track conversion metrics

---

## 🆘 **Troubleshooting**

### Common Issues:

**1. Database Connection Error**
- Verify Supabase URL and anon key
- Check if project is active
- Ensure RLS policies are correct

**2. AI Chat Not Working**
- Verify OpenAI/Groq API keys in Supabase secrets
- Check Edge Function deployment
- Review function logs in Supabase Dashboard

**3. Build Errors**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version`
- Verify all dependencies are installed

**4. Docker Issues**
- Check Docker is running
- Verify port 8080 is available
- Review container logs: `docker logs <container-id>`

---

## 📞 **Support & Resources**

### Documentation:
- **README.md** - Project overview
- **DEVELOPMENT_GUIDE.md** - Technical details
- **DATABASE_SETUP_GUIDE.md** - Database setup
- **TECHNOLOGY_STACK.md** - Technology overview

### Getting Help:
1. Check the troubleshooting section above
2. Review Supabase documentation
3. Check application logs
4. Contact support with specific error messages

---

## 🎉 **Congratulations!**

You now have a fully functional Insurance AI Hub platform! The platform includes:

✅ **Multi-user system** (Users, Companies, Admins)  
✅ **AI-powered chat** with company recommendations  
✅ **Lead generation** and management system  
✅ **Content management** with blog and Q&A  
✅ **Professional design** with animations  
✅ **Mobile-responsive** interface  
✅ **SEO optimized** for search engines  

Your platform is ready to serve real customers and generate revenue through lead generation fees from insurance companies.

---

## 💰 **Monetization Strategy**

### Revenue Streams:
1. **Lead Generation Fees** - Charge companies per qualified lead
2. **Premium Listings** - Featured company placement
3. **Subscription Plans** - Monthly/yearly company subscriptions
4. **Commission-Based** - Percentage of closed deals

### Pricing Suggestions:
- **Basic Plan**: $99/month - 50 leads
- **Professional Plan**: $299/month - 200 leads
- **Enterprise Plan**: $999/month - Unlimited leads + premium features

---

**Your Insurance AI Hub is now ready for business! 🚀**
