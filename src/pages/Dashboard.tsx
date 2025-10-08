import { useAuth } from '@/hooks/useAuth'
import { useEffect, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { User, Building, MessageCircle, FileText, Shield, Settings, Bell } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Link, Navigate, useNavigate } from 'react-router-dom'

interface Profile {
  id: string
  full_name: string
  email: string
  avatar_url: string
  role: string
  created_at: string
}

interface UserQuestion {
  id: string
  title: string
  status: string
  answers_count: number
  created_at: string
}

interface UserLead {
  id: string
  inquiry_type: string
  status: string
  created_at: string
  company_profiles: {
    company_name: string
  }
  insurance_types: {
    name: string
  }
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [questions, setQuestions] = useState<UserQuestion[]>([])
  const [leads, setLeads] = useState<UserLead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    if (!user) return

    setLoading(true)
    
    // Fetch profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileData) {
      setProfile(profileData)
      
      // Redirect based on user role
      if (profileData.role === 'admin') {
        navigate('/admin')
        return
      } else if (profileData.role === 'company') {
        navigate('/company')
        return
      }
    }

    // Fetch user's questions
    const { data: questionsData } = await supabase
      .from('questions')
      .select('id, title, status, answers_count, created_at')
      .eq('author_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)

    if (questionsData) {
      setQuestions(questionsData)
    }

    // Fetch user's leads
    const { data: leadsData } = await supabase
      .from('leads')
      .select(`
        id, inquiry_type, status, created_at,
        company_profiles (company_name),
        insurance_types (name)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)

    if (leadsData) {
      setLeads(leadsData)
    }

    setLoading(false)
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

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'resolved':
      case 'converted':
        return 'bg-secondary text-secondary-foreground'
      case 'closed':
        return 'bg-muted text-muted-foreground'
      case 'new':
      case 'open':
        return 'bg-primary text-primary-foreground'
      case 'in_progress':
        return 'bg-accent text-accent-foreground'
      default:
        return 'bg-muted text-muted-foreground'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'company':
        return <Building className="w-4 h-4" />
      case 'admin':
        return <Shield className="w-4 h-4" />
      case 'blog_author':
        return <FileText className="w-4 h-4" />
      default:
        return <User className="w-4 h-4" />
    }
  }

  const getRoleName = (role: string) => {
    switch (role) {
      case 'company':
        return 'Company Account'
      case 'admin':
        return 'Administrator'
      case 'blog_author':
        return 'Blog Author'
      default:
        return 'User'
    }
  }

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.full_name || user.email}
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
          <div className="space-y-8">
            {/* Profile Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Profile Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={profile?.avatar_url} />
                    <AvatarFallback>
                      {profile?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{profile?.full_name || 'User'}</h3>
                    <p className="text-muted-foreground">{profile?.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="text-xs">
                        {getRoleIcon(profile?.role || 'user')}
                        <span className="ml-1">{getRoleName(profile?.role || 'user')}</span>
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        Member since {formatDistanceToNow(new Date(profile?.created_at || ''), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <Button variant="outline">
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="activity" className="space-y-6">
              <TabsList>
                <TabsTrigger value="activity">Recent Activity</TabsTrigger>
                <TabsTrigger value="questions">My Questions</TabsTrigger>
                <TabsTrigger value="leads">My Requests</TabsTrigger>
              </TabsList>

              <TabsContent value="activity" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Questions Asked</CardTitle>
                      <CardDescription>Your recent questions</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {questions.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No questions yet. <Link to="/questions" className="text-primary hover:underline">Ask your first question</Link>
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {questions.slice(0, 3).map((question) => (
                            <div key={question.id} className="flex items-center justify-between p-2 rounded border">
                              <div className="flex-1">
                                <p className="font-medium text-sm line-clamp-1">{question.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {question.answers_count} answers • {formatDistanceToNow(new Date(question.created_at), { addSuffix: true })}
                                </p>
                              </div>
                              <Badge className={`text-xs ${getStatusColor(question.status)}`}>
                                {question.status}
                              </Badge>
                            </div>
                          ))}
                          {questions.length > 3 && (
                            <Button variant="ghost" size="sm" asChild className="w-full">
                              <Link to="/questions">View All Questions</Link>
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Consultation Requests</CardTitle>
                      <CardDescription>Your recent company contacts</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {leads.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">
                          No requests yet. <Link to="/companies" className="text-primary hover:underline">Browse companies</Link>
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {leads.slice(0, 3).map((lead) => (
                            <div key={lead.id} className="p-2 rounded border">
                              <div className="flex items-center justify-between mb-1">
                                <p className="font-medium text-sm">{lead.company_profiles?.company_name}</p>
                                <Badge className={`text-xs ${getStatusColor(lead.status)}`}>
                                  {lead.status.replace('_', ' ')}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {lead.insurance_types?.name} • {lead.inquiry_type.replace('_', ' ')}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          ))}
                          {leads.length > 3 && (
                            <Button variant="ghost" size="sm" className="w-full">
                              View All Requests
                            </Button>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="questions">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>All My Questions</CardTitle>
                      <Button asChild>
                        <Link to="/questions">
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Ask New Question
                        </Link>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {questions.length === 0 ? (
                      <div className="text-center py-8">
                        <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Questions Yet</h3>
                        <p className="text-muted-foreground mb-4">Start engaging with the community by asking your first question.</p>
                        <Button asChild>
                          <Link to="/questions">Ask a Question</Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {questions.map((question) => (
                          <div key={question.id} className="border rounded p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-medium">{question.title}</h3>
                              <Badge className={getStatusColor(question.status)}>
                                {question.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{question.answers_count} answers</span>
                              <span>{formatDistanceToNow(new Date(question.created_at), { addSuffix: true })}</span>
                            </div>
                          </div>
                        ))}
                        <Button variant="ghost" asChild className="w-full">
                          <Link to="/questions">View All in Q&A Section</Link>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="leads">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Consultation Requests</CardTitle>
                      <Button asChild>
                        <Link to="/companies">
                          <Building className="w-4 h-4 mr-2" />
                          Browse Companies
                        </Link>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {leads.length === 0 ? (
                      <div className="text-center py-8">
                        <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Requests Yet</h3>
                        <p className="text-muted-foreground mb-4">Browse insurance companies and request consultations.</p>
                        <Button asChild>
                          <Link to="/companies">Find Companies</Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {leads.map((lead) => (
                          <div key={lead.id} className="border rounded p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="font-medium">{lead.company_profiles?.company_name}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {lead.insurance_types?.name} • {lead.inquiry_type.replace('_', ' ')}
                                </p>
                              </div>
                              <Badge className={getStatusColor(lead.status)}>
                                {lead.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Requested {formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </>
  )
}

export default Dashboard