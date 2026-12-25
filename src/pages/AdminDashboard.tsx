import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Building, FileText, Users, MessageCircle, Shield, Trash2, Edit, Plus, Check, X, Clock } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Navigate } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ImageUpload } from '@/components/ui/ImageUpload'; // Import the new component

interface Company {
  id: string
  company_name: string
  company_description: string
  phone: string
  website: string
  address: string
  city: string
  state: string
  zip_code: string
  status: 'pending' | 'approved' | 'rejected' // <-- Use our new status
  created_at: string
  profiles: {
    email: string
    full_name: string
  }
}

interface Blog {
  id: string
  title: string
  excerpt: string
  status: string
  author_id: string
  created_at: string
  published_at: string
  views_count: number
  likes_count: number
  profiles: {
    full_name: string
    email: string
  }
}

const AdminDashboard = () => {
  const { user, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [companies, setCompanies] = useState<Company[]>([])
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('companies')
  const [adminSubTab, setAdminSubTab] = useState('pending')
  
  // Blog form state
  const [showBlogForm, setShowBlogForm] = useState(false)
  const [blogForm, setBlogForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    status: 'draft',
    meta_description: '',
    featured_image_url: '' // Add new field to state
  })

  useEffect(() => {
    if (user) {
      checkAdminAccess()
    }
  }, [user])

  const checkAdminAccess = async () => {
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'admin') {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You don't have admin access"
      })
      return
    }

    await fetchAdminData()
  }

  const fetchAdminData = async () => {
    setLoading(true)
    
    // Fetch companies
    const { data: companiesData } = await supabase
      .from('company_profiles')
      .select(`
        *,
        profiles (email, full_name)
      `)
      .order('created_at', { ascending: false })

    if (companiesData) setCompanies(companiesData)

    // Fetch blogs
    const { data: blogsData } = await supabase
      .from('blogs')
      .select(`
        id, title, excerpt, status, author_id, created_at, published_at, views_count, likes_count,
        profiles (full_name, email)
      `)
      .order('created_at', { ascending: false })

    if (blogsData) setBlogs(blogsData)

    setLoading(false)
  }

  const handleUpdateStatus = async (companyId: string, newStatus: 'approved' | 'rejected') => {
    const { error } = await supabase
      .from('company_profiles')
      .update({ status: newStatus })
      .eq('id', companyId)

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: `Failed to update company status: ${error.message}`
      })
    } else {
      toast({
        title: "Success",
        description: `Company status updated to ${newStatus}`
      })
      await fetchAdminData() // Refresh the data immediately
    }
  }

  const handleDeleteCompany = async (companyId: string) => {
    if (!confirm('Are you sure you want to delete this company? This action is permanent.')) return

    const { error } = await supabase
      .from('company_profiles')
      .delete()
      .eq('id', companyId)

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete company"
      })
    } else {
      toast({
        title: "Success",
        description: "Company deleted successfully"
      })
      fetchAdminData()
    }
  }

  const handleCreateBlog = async () => {
    if (!blogForm.title || !blogForm.content) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Title and content are required"
      })
      return
    }

    const { error } = await supabase
      .from('blogs')
      .insert({
        title: blogForm.title,
        excerpt: blogForm.excerpt,
        content: blogForm.content,
        status: blogForm.status,
        meta_description: blogForm.meta_description,
        featured_image_url: blogForm.featured_image_url, // Add to insert object
        author_id: user?.id,
        published_at: blogForm.status === 'published' ? new Date().toISOString() : null,
        slug: blogForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      })

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create blog"
      })
    } else {
      toast({
        title: "Success",
        description: "Blog created successfully"
      })
      setShowBlogForm(false)
      setBlogForm({ title: '', excerpt: '', content: '', status: 'draft', meta_description: '', featured_image_url: '' }) // Reset state
      fetchAdminData()
    }
  }

  const handleDeleteBlog = async (blogId: string) => {
    if (!confirm('Are you sure you want to delete this blog?')) return

    const { error } = await supabase
      .from('blogs')
      .delete()
      .eq('id', blogId)

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete blog"
      })
    } else {
      toast({
        title: "Success",
        description: "Blog deleted successfully"
      })
      fetchAdminData()
    }
  }

  const handleUpdateBlogStatus = async (blogId: string, status: string) => {
    const updateData: { status: string; published_at?: string } = { status }
    if (status === 'published') {
      updateData.published_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('blogs')
      .update(updateData)
      .eq('id', blogId)

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update blog status"
      })
    } else {
      toast({
        title: "Success",
        description: `Blog ${status === 'published' ? 'published' : 'updated'} successfully`
      })
      fetchAdminData()
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  const pendingCompanies = companies.filter(c => c.status === 'pending');
  const otherCompanies = companies.filter(c => c.status !== 'pending');

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <Shield className="w-8 h-8 text-primary" />
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage companies, blogs, and platform content
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="companies" className="flex items-center gap-2">
                <Building className="w-4 h-4" />
                Companies ({companies.length})
              </TabsTrigger>
              <TabsTrigger value="blogs" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Blogs ({blogs.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="companies">
              <Tabs defaultValue={adminSubTab} onValueChange={setAdminSubTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="pending">
                    <Clock className="w-4 h-4 mr-2" />
                    Pending Approval ({pendingCompanies.length})
                  </TabsTrigger>
                  <TabsTrigger value="all">
                    <Building className="w-4 h-4 mr-2" />
                    All Companies ({otherCompanies.length})
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="pending" className="mt-4">
              <Card>
                <CardHeader>
                      <CardTitle>Pending Company Registrations</CardTitle>
                      <CardDescription>Review and approve or reject new companies waiting for verification.</CardDescription>
                </CardHeader>
                <CardContent>
                      {pendingCompanies.length === 0 ? (
                    <div className="text-center py-8">
                          <Check className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">All Clear!</h3>
                          <p className="text-muted-foreground">There are no new companies pending approval.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                          {pendingCompanies.map((company) => (
                        <div key={company.id} className="border rounded-lg p-4">
                              {/* Company details here, same as below but with Approve/Reject */}
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="font-semibold text-lg">{company.company_name}</h3>
                                  <p className="text-sm text-muted-foreground">{company.profiles?.full_name} • {company.profiles?.email}</p>
                              <p className="text-sm mt-1">{company.company_description}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                  <Button size="sm" variant="default" onClick={() => handleUpdateStatus(company.id, 'approved')}>
                                    <Check className="w-4 h-4 mr-2" /> Approve
                              </Button>
                                  <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(company.id, 'rejected')}>
                                    <X className="w-4 h-4 mr-2" /> Reject
                              </Button>
                            </div>
                          </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="all" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>All Companies</CardTitle>
                      <CardDescription>View and manage all registered companies, regardless of their status.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {otherCompanies.length === 0 ? (
                        <div className="text-center py-8">
                           <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                           <h3 className="text-lg font-semibold mb-2">No Companies</h3>
                           <p className="text-muted-foreground">No companies have been approved or rejected yet.</p>
                            </div>
                      ) : (
                        <div className="space-y-4">
                          {otherCompanies.map((company) => (
                            <div key={company.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-4">
                            <div>
                                  <h3 className="font-semibold text-lg">{company.company_name}</h3>
                                  <p className="text-sm text-muted-foreground">{company.profiles?.full_name} • {company.profiles?.email}</p>
                            </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={
                                      company.status === 'approved' ? 'default'
                                    : company.status === 'rejected' ? 'destructive'
                                    : 'secondary'
                                  }>{company.status}</Badge>
                                  <Button size="sm" variant="destructive" onClick={() => handleDeleteCompany(company.id)}>
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="blogs">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Blog Management</CardTitle>
                        <CardDescription>Create and manage blog posts</CardDescription>
                      </div>
                      <Button onClick={() => setShowBlogForm(!showBlogForm)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Blog
                      </Button>
                    </div>
                  </CardHeader>
                  
                  {showBlogForm && (
                    <CardContent className="border-t pt-6">
                      <div className="space-y-4">
                        <Input
                          placeholder="Blog title"
                          value={blogForm.title}
                          onChange={(e) => setBlogForm(prev => ({ ...prev, title: e.target.value }))}
                        />
                        <Input
                          placeholder="Excerpt (short description)"
                          value={blogForm.excerpt}
                          onChange={(e) => setBlogForm(prev => ({ ...prev, excerpt: e.target.value }))}
                        />
                        <ImageUpload 
                          onUploadSuccess={(url) => setBlogForm(prev => ({ ...prev, featured_image_url: url }))}
                          initialUrl={blogForm.featured_image_url}
                        />
                        <Input
                          placeholder="Meta description (for SEO)"
                          value={blogForm.meta_description}
                          onChange={(e) => setBlogForm(prev => ({ ...prev, meta_description: e.target.value }))}
                        />
                        <Textarea
                          placeholder="Blog content (Markdown supported)"
                          rows={8}
                          value={blogForm.content}
                          onChange={(e) => setBlogForm(prev => ({ ...prev, content: e.target.value }))}
                        />
                        <div className="flex items-center gap-4">
                          <Select 
                            value={blogForm.status} 
                            onValueChange={(value) => setBlogForm(prev => ({ ...prev, status: value }))}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="published">Published</SelectItem>
                            </SelectContent>
                          </Select>
                          
                          <div className="flex gap-2">
                            <Button onClick={handleCreateBlog}>Create Blog</Button>
                            <Button variant="outline" onClick={() => setShowBlogForm(false)}>Cancel</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>

                <Card>
                  <CardContent className="p-6">
                    {blogs.length === 0 ? (
                      <div className="text-center py-8">
                        <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Blogs</h3>
                        <p className="text-muted-foreground">Create your first blog post above.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {blogs.map((blog) => (
                          <div key={blog.id} className="border rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h3 className="font-semibold">{blog.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{blog.excerpt}</p>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                                  <span>By {blog.profiles?.full_name}</span>
                                  <span>{blog.views_count} views</span>
                                  <span>{blog.likes_count} likes</span>
                                  <span>{formatDistanceToNow(new Date(blog.created_at), { addSuffix: true })}</span>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 ml-4">
                                <Select 
                                  value={blog.status} 
                                  onValueChange={(value) => handleUpdateBlogStatus(blog.id, value)}
                                >
                                  <SelectTrigger className="w-[120px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">Published</SelectItem>
                                  </SelectContent>
                                </Select>
                                
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleDeleteBlog(blog.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            
                            <Badge variant={blog.status === 'published' ? "default" : "secondary"}>
                              {blog.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </>
  )
}

export default AdminDashboard
