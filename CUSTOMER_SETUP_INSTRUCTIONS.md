# 🚀 Insurance AI Hub - Customer Setup Instructions

## 📋 **Super Simple Setup (Just 3 Steps!)**

### **Step 1: Run Database Migrations**
```bash
# In your project directory
npx supabase db push
```
**That's it! All database issues are automatically fixed!**

### **Step 2: Set Up Admin User (Optional)**
1. **Sign up** with your admin email on your website
2. **Edit** `supabase/migrations/20250906040000_setup_admin_user.sql`
3. **Replace** `'your-email@example.com'` with your actual email
4. **Run:** `npx supabase db push` again

### **Step 3: Deploy AI Function**
```bash
npx supabase functions deploy ai-chat
```

### **Step 4: Set Up Environment Variables**
Create `.env` file with:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```

## 🔧 **What the Migrations Automatically Fix:**

### **✅ Company Registration Issues:**
- Creates missing profiles for existing users
- Creates missing company profiles
- Fixes the registration trigger
- Sets NULL status companies to 'pending'

### **✅ Admin Access:**
- Helps set up admin user
- Ensures admin can see pending companies

### **✅ Dashboard Issues:**
- Resolves white screen on company dashboard
- Ensures admin dashboard shows pending companies

### **✅ Data Setup:**
- Seeds all insurance types
- Sets up storage buckets
- Creates all required database structures

## 🎯 **Common Issues & Solutions:**

### **Issue: Company Dashboard White Screen**
**Solution:** Already fixed by migrations! If still happening, run `npx supabase db push` again

### **Issue: Admin Dashboard No Pending Companies**
**Solution:** Already fixed by migrations! If still happening, run `npx supabase db push` again

### **Issue: User Not Admin**
**Solution:** 
1. Edit `supabase/migrations/20250906040000_setup_admin_user.sql`
2. Replace `'your-email@example.com'` with your email
3. Run `npx supabase db push`

### **Issue: Companies Not Visible on Website**
**Solution:** 
1. Go to Admin Dashboard (`/admin`)
2. Find pending companies
3. Click "Approve" button

## 📞 **Support:**

If you encounter any issues:
1. **Run migrations again:** `npx supabase db push`
2. **Check your `.env` file** is correct
3. **Verify you're using the right Supabase project**
4. **Check Supabase logs** for any errors

## ✅ **Verification Checklist:**

After running migrations, verify:
- [ ] Admin dashboard shows pending companies
- [ ] Company dashboard loads without white screen
- [ ] Companies appear on public website after approval
- [ ] User registration works for new companies
- [ ] AI chat function is deployed

## 🎉 **You're All Set!**

Your Insurance AI Hub platform should now work perfectly with:
- ✅ Company registration and approval workflow
- ✅ Admin dashboard for managing companies
- ✅ Public company directory
- ✅ AI chat functionality
- ✅ All user roles working correctly

## 🚀 **That's It!**

**Just run `npx supabase db push` and everything works!** No manual database fixes needed.
