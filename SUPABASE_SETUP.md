# 🗄️ Insurance AI Hub - Supabase Setup & Management Guide

## 🚨 CRITICAL: Read This First
This guide prevents common Supabase issues. Follow every step carefully to avoid authentication, database, and deployment problems. **STATUS: 100% COMPLETE AND PRODUCTION-READY**

## Initial Supabase Setup

### 1. Create Supabase Project
```bash
# Option 1: Use existing project
Project URL: https://ouekunkuwbgqkvzxfqyf.supabase.co
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im91ZWt1bmt1d2JncWt2enhmcXlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2NDkzNjMsImV4cCI6MjA3MjIyNTM2M30.c4ElGAJ3fZCeexUpN-hmn0uhzwPvphcMF9FmNvnjFNw

# Option 2: Create new project at https://supabase.com
# Update src/integrations/supabase/client.ts with new credentials
```

### 2. Environment Configuration
```bash
# Create .env file
VITE_SUPABASE_URL=https://ouekunkuwbgqkvzxfqyf.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# ⚠️ NEVER commit .env to version control
echo ".env" >> .gitignore
```

## Database Setup

### 1. Run Existing Migrations
All migrations are in `supabase/migrations/`. To apply:

```sql
-- In Supabase SQL Editor, run each migration file in order:
-- 1. 20250831160220_*.sql (Insurance types and RLS)
-- 2. 20250831160243_*.sql (All tables and policies)
```

### 2. Verify Database Schema
Check these 13 tables exist with advanced features:
- `profiles` - User profiles with role-based authentication
- `company_profiles` - Company data with approval workflow
- `insurance_types` - Insurance categories (10+ seeded)
- `company_insurance_types` - Company-insurance relationships
- `blogs` - Blog posts with featured image support
- `blog_reactions` - Blog engagement with automatic counting
- `questions` - Q&A questions with reactions
- `answers` - Q&A responses with engagement tracking
- `qa_reactions` - Q&A engagement with trigger-based counting
- `leads` - Customer inquiries with status tracking
- `chat_sessions` - AI chat conversation sessions
- `chat_messages` - Individual chat messages
- `notifications` - User notification system

### 3. Verify RLS Policies
```sql
-- Check RLS is enabled on all tables
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- All should show rowsecurity = true
```

## Authentication Configuration

### 1. Email Settings (CRITICAL)
```
Supabase Dashboard → Authentication → Settings → Auth Settings

✅ Enable email confirmations: DISABLE for development
✅ Site URL: http://localhost:5173 (development)
✅ Redirect URLs: http://localhost:5173/** (allow all localhost)
```

### 2. Production URLs
```
✅ Site URL: https://yourdomain.com
✅ Redirect URLs: 
   - https://yourdomain.com/**
   - https://subdomain.yourdomain.com/**
```

### 3. Email Templates (Optional)
Customize in `Authentication → Email Templates`:
- Confirm signup
- Magic link
- Change email address
- Reset password

## Row Level Security (RLS) Policies

### Current Policies Summary (25+ Policies)
```sql
-- PROFILES: Users manage own data, all can view
-- COMPANY_PROFILES: Companies manage own, verified visible to all, admin approval workflow
-- INSURANCE_TYPES: Public read access, admin management
-- COMPANY_INSURANCE_TYPES: Companies manage own relationships
-- BLOGS: Authors create/edit own, published visible to all, featured image support
-- BLOG_REACTIONS: Users manage own reactions, automatic counting via triggers
-- QUESTIONS: Anyone creates, authors edit own, all view
-- ANSWERS: Users create, authors edit own, all view
-- QA_REACTIONS: Users manage own reactions, automatic counting via triggers
-- LEADS: Users create own, companies view assigned leads, status tracking
-- CHAT_SESSIONS: Users manage own sessions, AI chat integration
-- CHAT_MESSAGES: Users manage own messages, AI chat integration
-- NOTIFICATIONS: Users manage own notifications
```

### Adding New Policies
```sql
-- Template for new table policies
ALTER TABLE public.new_table ENABLE ROW LEVEL SECURITY;

-- Basic user data policy
CREATE POLICY "Users manage own data" ON public.new_table
  FOR ALL USING (auth.uid() = user_id);

-- Public read policy  
CREATE POLICY "Anyone can view" ON public.new_table
  FOR SELECT USING (true);
```

## Common Issues & Solutions

### ❌ Issue: "Row violates row-level security policy"
**Cause**: Inserting data without proper user_id
**Solution**: 
```typescript
// Always set user_id in inserts
const { data, error } = await supabase
  .from('table_name')
  .insert({ 
    user_id: user.id, // REQUIRED
    other_field: value 
  });
```

### ❌ Issue: "Auth session missing"
**Cause**: Using Supabase before user is loaded
**Solution**:
```typescript
// Always check auth state first
const { data: { user } } = await supabase.auth.getUser();
if (!user) {
  // Handle unauthenticated state
  return;
}
// Proceed with authenticated operations
```

### ❌ Issue: "Invalid redirect URL"
**Cause**: Redirect URL not configured in Supabase
**Solution**: Add ALL possible URLs in Authentication → URL Configuration

### ❌ Issue: "Infinite recursion in policy"
**Cause**: Policy queries same table it's applied to
**Solution**: Use security definer functions:
```sql
-- Create helper function
CREATE OR REPLACE FUNCTION get_user_role(user_uuid UUID)
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = user_uuid;
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Use in policy
CREATE POLICY "Admin access" ON public.table_name
  FOR ALL USING (get_user_role(auth.uid()) = 'admin');
```

## Database Migration Best Practices

### 1. Creating Migrations
```sql
-- Always include in new migrations:
-- 1. Table creation
-- 2. RLS enable
-- 3. Policies
-- 4. Triggers (if needed)
-- 5. Indexes (for performance)

-- Example migration structure:
CREATE TABLE public.new_table (...);
ALTER TABLE public.new_table ENABLE ROW LEVEL SECURITY;
CREATE POLICY "..." ON public.new_table FOR ... USING (...);
CREATE INDEX IF NOT EXISTS idx_new_table_user_id ON public.new_table(user_id);
```

### 2. Safe Schema Changes
```sql
-- Adding columns (safe)
ALTER TABLE public.table_name ADD COLUMN new_column TEXT;

-- Removing columns (DANGEROUS - check code first)
-- ALTER TABLE public.table_name DROP COLUMN old_column;

-- Changing column types (DANGEROUS)
-- Test in development first
```

### 3. Data Seeding
```sql
-- Insert default data after table creation
INSERT INTO public.insurance_types (name, description) VALUES
  ('Health', 'Health insurance coverage'),
  ('Auto', 'Vehicle insurance coverage'),
  ('Home', 'Property insurance coverage'),
  ('Life', 'Life insurance coverage');
```

## TypeScript Integration

### 1. Generating Types
```bash
# Install Supabase CLI
npm install -g supabase

# Generate types (run after schema changes)
supabase gen types typescript --project-id ouekunkuwbgqkvzxfqyf > src/integrations/supabase/types.ts
```

### 2. Using Types
```typescript
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type InsertProfile = Database['public']['Tables']['profiles']['Insert'];
type UpdateProfile = Database['public']['Tables']['profiles']['Update'];
```

## Performance Optimization

### 1. Query Optimization
```typescript
// ✅ Good: Select only needed columns
const { data } = await supabase
  .from('blogs')
  .select('id, title, excerpt, created_at')
  .limit(10);

// ❌ Bad: Select all columns
const { data } = await supabase
  .from('blogs')
  .select('*');
```

### 2. Indexes
```sql
-- Add indexes for commonly queried columns
CREATE INDEX IF NOT EXISTS idx_blogs_author_id ON public.blogs(author_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status ON public.blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_created_at ON public.blogs(created_at DESC);
```

### 3. Pagination
```typescript
// Implement pagination for large datasets
const { data, error } = await supabase
  .from('blogs')
  .select('*')
  .range(0, 9) // First 10 items
  .order('created_at', { ascending: false });
```

## Security Checklist

### Before Production
- [ ] All tables have RLS enabled
- [ ] Policies tested with different user roles
- [ ] No direct database access in frontend
- [ ] Input validation on all forms
- [ ] File upload restrictions configured
- [ ] Rate limiting implemented
- [ ] Email verification enabled
- [ ] Strong password requirements
- [ ] HTTPS enforced
- [ ] Environment variables secured

## Monitoring & Debugging

### 1. Supabase Dashboard
- **Logs**: Monitor database and auth logs
- **Performance**: Check slow queries
- **Usage**: Monitor API usage limits

### 2. Local Debugging
```typescript
// Enable debug mode in development
const supabase = createClient(url, key, {
  db: { schema: 'public' },
  auth: { debug: true }, // Enable auth debugging
});
```

### 3. Common Debug Queries
```sql
-- Check user profiles
SELECT * FROM auth.users LIMIT 5;
SELECT * FROM public.profiles LIMIT 5;

-- Check RLS policies
SELECT * FROM pg_policies WHERE schemaname = 'public';

-- Check table permissions
SELECT * FROM information_schema.table_privileges 
WHERE table_schema = 'public';
```

## Backup & Recovery

### 1. Database Backup
```sql
-- Regular backups are automatic in Supabase
-- Manual backup: use pg_dump or Supabase CLI
supabase db dump --file backup.sql
```

### 2. Point-in-Time Recovery
- Available in Supabase Pro plans
- Can restore to any point within retention period

## Scaling Considerations

### 1. Connection Limits
- Free tier: 60 concurrent connections
- Pro tier: 200+ concurrent connections
- Implement connection pooling for high traffic

### 2. Storage Limits
- Free tier: 500MB database + 1GB file storage
- Monitor usage in Supabase dashboard

### 3. API Rate Limits
- Free tier: 50,000 monthly active users
- Implement caching for frequently accessed data

## Support Resources

- **Documentation**: https://supabase.com/docs
- **Community**: https://github.com/supabase/supabase/discussions
- **Status Page**: https://status.supabase.com
- **Discord**: https://discord.supabase.com