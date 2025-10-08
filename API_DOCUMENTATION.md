# 🔌 Insurance AI Hub - API Documentation

## 📋 **Edge Functions API Reference**

This document provides comprehensive API documentation for the Insurance AI Hub platform's Edge Functions and database operations.

---

## 🤖 **AI Chat Function**

### **Endpoint**: `/functions/v1/ai-chat`

**Description**: AI-powered chat function with Retrieval-Augmented Generation (RAG) system that provides insurance advice and company recommendations.

### **Request**

```typescript
POST /functions/v1/ai-chat
Content-Type: application/json

{
  "messages": [
    {
      "role": "user",
      "content": "I need health insurance for my family"
    }
  ],
  "sessionId": "optional-session-id"
}
```

### **Response**

```typescript
{
  "success": true,
  "data": {
    "message": "Based on your needs, I recommend checking out these verified insurance companies on our platform...",
    "sessionId": "generated-session-id",
    "timestamp": "2025-01-05T10:30:00Z"
  }
}
```

### **Features**
- ✅ **OpenAI Integration** with GPT-4o-mini
- ✅ **Groq Integration** for failover and performance
- ✅ **RAG System** - AI knows about registered companies
- ✅ **Anti-hallucination** - Only recommends existing companies
- ✅ **Context-aware** responses about insurance topics
- ✅ **Session Management** for conversation continuity

### **Error Handling**

```typescript
{
  "success": false,
  "error": {
    "code": "API_KEY_MISSING",
    "message": "OpenAI API key not configured"
  }
}
```

---

## 🗄️ **Database API Reference**

### **Authentication**

All database operations require authentication via Supabase Auth:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
)

// Get current user
const { data: { user } } = await supabase.auth.getUser()
```

---

## 👥 **User Management**

### **Get User Profile**

```typescript
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', user.id)
  .single()
```

### **Update User Profile**

```typescript
const { data, error } = await supabase
  .from('profiles')
  .update({
    full_name: 'John Doe',
    avatar_url: 'https://example.com/avatar.jpg'
  })
  .eq('id', user.id)
```

### **User Roles**
- `user` - Regular platform user
- `company` - Insurance company representative
- `admin` - Platform administrator

---

## 🏢 **Company Management**

### **Get All Companies**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .select(`
    *,
    company_insurance_types (
      insurance_types (name)
    )
  `)
  .eq('is_verified', true)
  .order('created_at', { ascending: false })
```

### **Get Company by ID**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .select(`
    *,
    company_insurance_types (
      insurance_types (name)
    )
  `)
  .eq('id', companyId)
  .single()
```

### **Create Company Profile**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .insert({
    company_name: 'ABC Insurance',
    description: 'Leading insurance provider',
    website: 'https://abcinsurance.com',
    phone: '+1-555-0123',
    email: 'contact@abcinsurance.com',
    address: '123 Main St, City, State',
    is_verified: false, // Requires admin approval
    status: 'pending'
  })
```

### **Update Company Profile**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .update({
    company_name: 'Updated Company Name',
    description: 'Updated description'
  })
  .eq('id', companyId)
```

### **Company Approval (Admin Only)**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .update({
    is_verified: true,
    status: 'approved'
  })
  .eq('id', companyId)
```

---

## 📝 **Blog Management**

### **Get All Blogs**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .select(`
    *,
    profiles (full_name, avatar_url)
  `)
  .eq('status', 'published')
  .order('created_at', { ascending: false })
```

### **Get Blog by ID**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .select(`
    *,
    profiles (full_name, avatar_url),
    blog_reactions (reaction_type)
  `)
  .eq('id', blogId)
  .single()
```

### **Create Blog Post**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .insert({
    title: 'Understanding Health Insurance',
    content: 'Blog content here...',
    excerpt: 'Brief description...',
    featured_image_url: 'https://storage.supabase.co/...',
    author_id: user.id,
    status: 'published'
  })
```

### **Update Blog Post**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .update({
    title: 'Updated Title',
    content: 'Updated content...'
  })
  .eq('id', blogId)
  .eq('author_id', user.id) // Only author can update
```

### **Delete Blog Post**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .delete()
  .eq('id', blogId)
  .eq('author_id', user.id) // Only author can delete
```

---

## ❓ **Q&A Management**

### **Get All Questions**

```typescript
const { data, error } = await supabase
  .from('questions')
  .select(`
    *,
    profiles (full_name, avatar_url),
    insurance_types (name),
    answers (
      *,
      profiles (full_name, avatar_url)
    )
  `)
  .order('created_at', { ascending: false })
```

### **Create Question**

```typescript
const { data, error } = await supabase
  .from('questions')
  .insert({
    title: 'What is the best health insurance?',
    content: 'I need help choosing health insurance...',
    author_id: user.id,
    insurance_type_id: insuranceTypeId
  })
```

### **Create Answer**

```typescript
const { data, error } = await supabase
  .from('answers')
  .insert({
    content: 'Based on your needs, I recommend...',
    question_id: questionId,
    author_id: user.id
  })
```

---

## 📊 **Lead Management**

### **Get Company Leads**

```typescript
const { data, error } = await supabase
  .from('leads')
  .select(`
    *,
    profiles (full_name, email),
    company_profiles (company_name)
  `)
  .eq('company_id', companyId)
  .order('created_at', { ascending: false })
```

### **Create Lead**

```typescript
const { data, error } = await supabase
  .from('leads')
  .insert({
    company_id: companyId,
    user_id: user.id,
    message: 'I am interested in your insurance services...',
    contact_info: {
      phone: '+1-555-0123',
      preferred_contact: 'email'
    },
    status: 'new'
  })
```

### **Update Lead Status**

```typescript
const { data, error } = await supabase
  .from('leads')
  .update({
    status: 'contacted', // new, contacted, closed
    notes: 'Called customer, scheduled follow-up'
  })
  .eq('id', leadId)
  .eq('company_id', companyId) // Only company can update their leads
```

---

## 🎯 **Insurance Types**

### **Get All Insurance Types**

```typescript
const { data, error } = await supabase
  .from('insurance_types')
  .select('*')
  .order('name')
```

### **Get Company Insurance Types**

```typescript
const { data, error } = await supabase
  .from('company_insurance_types')
  .select(`
    *,
    insurance_types (name, description)
  `)
  .eq('company_id', companyId)
```

### **Update Company Insurance Types**

```typescript
// First, delete existing relationships
await supabase
  .from('company_insurance_types')
  .delete()
  .eq('company_id', companyId)

// Then, insert new relationships
const { data, error } = await supabase
  .from('company_insurance_types')
  .insert(
    insuranceTypeIds.map(typeId => ({
      company_id: companyId,
      insurance_type_id: typeId
    }))
  )
```

---

## 💬 **Chat Management**

### **Get Chat Sessions**

```typescript
const { data, error } = await supabase
  .from('chat_sessions')
  .select(`
    *,
    chat_messages (*)
  `)
  .eq('user_id', user.id)
  .order('created_at', { ascending: false })
```

### **Create Chat Session**

```typescript
const { data, error } = await supabase
  .from('chat_sessions')
  .insert({
    user_id: user.id,
    title: 'Insurance Consultation'
  })
```

### **Get Chat Messages**

```typescript
const { data, error } = await supabase
  .from('chat_messages')
  .select('*')
  .eq('session_id', sessionId)
  .order('created_at', { ascending: true })
```

### **Save Chat Message**

```typescript
const { data, error } = await supabase
  .from('chat_messages')
  .insert({
    session_id: sessionId,
    role: 'user', // or 'assistant'
    content: 'User message content',
    user_id: user.id
  })
```

---

## 👍 **Reactions Management**

### **Add Blog Reaction**

```typescript
const { data, error } = await supabase
  .from('blog_reactions')
  .insert({
    blog_id: blogId,
    user_id: user.id,
    reaction_type: 'like' // or 'dislike'
  })
```

### **Remove Blog Reaction**

```typescript
const { data, error } = await supabase
  .from('blog_reactions')
  .delete()
  .eq('blog_id', blogId)
  .eq('user_id', user.id)
```

### **Add Q&A Reaction**

```typescript
const { data, error } = await supabase
  .from('qa_reactions')
  .insert({
    question_id: questionId, // or answer_id
    user_id: user.id,
    reaction_type: 'like' // or 'dislike'
  })
```

---

## 🔔 **Notifications**

### **Get User Notifications**

```typescript
const { data, error } = await supabase
  .from('notifications')
  .select('*')
  .eq('user_id', user.id)
  .order('created_at', { ascending: false })
```

### **Create Notification**

```typescript
const { data, error } = await supabase
  .from('notifications')
  .insert({
    user_id: userId,
    title: 'New Lead Received',
    message: 'You have received a new lead from John Doe',
    type: 'lead',
    is_read: false
  })
```

### **Mark Notification as Read**

```typescript
const { data, error } = await supabase
  .from('notifications')
  .update({ is_read: true })
  .eq('id', notificationId)
  .eq('user_id', user.id)
```

---

## 🔍 **Search & Filtering**

### **Search Companies**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .select(`
    *,
    company_insurance_types (
      insurance_types (name)
    )
  `)
  .or(`company_name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
  .eq('is_verified', true)
```

### **Filter by Insurance Type**

```typescript
const { data, error } = await supabase
  .from('company_profiles')
  .select(`
    *,
    company_insurance_types (
      insurance_types (name)
    )
  `)
  .eq('company_insurance_types.insurance_type_id', insuranceTypeId)
  .eq('is_verified', true)
```

### **Search Blogs**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .select(`
    *,
    profiles (full_name, avatar_url)
  `)
  .or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`)
  .eq('status', 'published')
```

---

## 📁 **File Storage**

### **Upload Blog Featured Image**

```typescript
const { data, error } = await supabase.storage
  .from('blog-images')
  .upload(`blog-${blogId}-${Date.now()}.jpg`, file)

if (data) {
  const { data: urlData } = supabase.storage
    .from('blog-images')
    .getPublicUrl(data.path)
  
  const imageUrl = urlData.publicUrl
}
```

### **Delete File**

```typescript
const { data, error } = await supabase.storage
  .from('blog-images')
  .remove([filePath])
```

---

## 🔒 **Security & Permissions**

### **Row Level Security (RLS)**

All tables have RLS enabled with the following access patterns:

- **Users**: Can only access their own data
- **Companies**: Can access their own data and assigned leads
- **Admins**: Can access all data for management purposes
- **Public**: Can view published content and verified companies

### **Authentication Required**

Most operations require authentication:

```typescript
const { data: { user } } = await supabase.auth.getUser()
if (!user) {
  throw new Error('Authentication required')
}
```

### **Role-Based Access**

```typescript
// Check user role
const { data: profile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single()

if (profile?.role !== 'admin') {
  throw new Error('Admin access required')
}
```

---

## 📊 **Error Handling**

### **Common Error Codes**

```typescript
// Database errors
{
  "code": "PGRST116",
  "message": "Row violates row-level security policy"
}

// Authentication errors
{
  "code": "PGRST301",
  "message": "JWT expired"
}

// Validation errors
{
  "code": "PGRST204",
  "message": "JSON object requested, multiple (or no) rows returned"
}
```

### **Error Handling Pattern**

```typescript
const { data, error } = await supabase
  .from('table_name')
  .select('*')

if (error) {
  console.error('Database error:', error.message)
  // Handle error appropriately
  return
}

// Use data
console.log('Success:', data)
```

---

## 🚀 **Performance Tips**

### **Optimize Queries**

```typescript
// ✅ Good: Select only needed columns
const { data } = await supabase
  .from('blogs')
  .select('id, title, excerpt, created_at')
  .limit(10)

// ❌ Bad: Select all columns
const { data } = await supabase
  .from('blogs')
  .select('*')
```

### **Use Pagination**

```typescript
const { data, error } = await supabase
  .from('blogs')
  .select('*')
  .range(0, 9) // First 10 items
  .order('created_at', { ascending: false })
```

### **Cache Frequently Accessed Data**

```typescript
// Cache insurance types (rarely change)
const { data: insuranceTypes } = await supabase
  .from('insurance_types')
  .select('*')
  .order('name')

// Store in local state or context
```

---

## 📚 **Additional Resources**

- **Supabase Documentation**: [supabase.com/docs](https://supabase.com/docs)
- **Database Schema**: See `DATABASE_SETUP_GUIDE.md`
- **Authentication Guide**: See `CUSTOMER_SETUP_GUIDE.md`
- **Deployment Guide**: See `DEPLOYMENT_GUIDE.md`

---

**Your Insurance AI Hub API is ready for integration! 🚀**

