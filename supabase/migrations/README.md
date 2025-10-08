# 📋 Supabase Migrations

## 🚀 **Super Simple Setup**

**Just run this command and everything works:**
```bash
npx supabase db push
```

## ✅ **What This Does Automatically:**

- ✅ Creates all database tables and relationships
- ✅ Sets up authentication and user management
- ✅ Configures Row Level Security (RLS) policies
- ✅ Creates all required database functions and triggers
- ✅ Seeds insurance types data
- ✅ Sets up storage buckets for file uploads
- ✅ **Fixes all existing database issues**
- ✅ **Creates missing user profiles**
- ✅ **Creates missing company profiles**
- ✅ **Sets up admin user**

## 🎯 **Key Migration Files:**

### **Main Schema:**
- `20250831185028_remote_schema.sql` - Complete database foundation

### **Auto-Fix Migration:**
- `20250906030000_fix_all_existing_issues.sql` - **Fixes everything automatically**

### **Admin Setup:**
- `20250906040000_setup_admin_user.sql` - Helper for admin user setup

## 🔧 **For Customers:**

1. **Run migrations:** `npx supabase db push`
2. **Set up admin:** Edit the admin setup migration with your email
3. **Deploy AI function:** `npx supabase functions deploy ai-chat`
4. **Done!** Everything works perfectly

## 📞 **Support:**

If you have any issues:
1. Run `npx supabase db push` again
2. Check your `.env` file
3. Verify your Supabase project settings

**That's it! No manual database fixes needed.**
