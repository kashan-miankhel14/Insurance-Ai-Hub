import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Search, MessageCircle, ThumbsUp, Eye, Plus, HelpCircle, CheckCircle, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'

interface Question {
  id: string
  title: string
  content: string
  author_name: string
  views_count: number
  likes_count: number
  answers_count: number
  status: string
  is_anonymous: boolean
  created_at: string
  tags: string[]
  insurance_types: {
    name: string
  } | null
  profiles: {
    full_name: string
    avatar_url: string
  } | null
}

interface InsuranceType {
  id: string
  name: string
}

const Questions = () => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [questions, setQuestions] = useState<Question[]>([])
  const [insuranceTypes, setInsuranceTypes] = useState<InsuranceType[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedInsuranceType, setSelectedInsuranceType] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    content: '',
    insurance_type_id: '',
    is_anonymous: false,
    author_name: ''
  })

  useEffect(() => {
    fetchQuestions()
    fetchInsuranceTypes()
  }, [])

  const fetchInsuranceTypes = async () => {
    const { data } = await supabase
      .from('insurance_types')
      .select('*')
      .order('name')
    
    if (data) setInsuranceTypes(data)
  }

  const fetchQuestions = async () => {
    setLoading(true)
    let query = supabase
      .from('questions')
      .select(`
        *,
        insurance_types (name),
        profiles (full_name, avatar_url)
      `)

    if (searchTerm) {
      query = query.or(`title.ilike.%${searchTerm}%,content.ilike.%${searchTerm}%`)
    }

    if (selectedInsuranceType && selectedInsuranceType !== 'all') {
      query = query.eq('insurance_type_id', selectedInsuranceType)
    }

    if (statusFilter && statusFilter !== 'all') {
      query = query.eq('status', statusFilter)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching questions:', error)
    } else {
      setQuestions(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchQuestions()
    }, 300)
    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedInsuranceType, statusFilter])

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newQuestion.title.trim() || !newQuestion.content.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please fill in both title and content"
      })
      return
    }

    if (newQuestion.is_anonymous && !newQuestion.author_name.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Name",
        description: "Please provide your name for anonymous questions"
      })
      return
    }

    setSubmitting(true)

    const questionData = {
      title: newQuestion.title.trim(),
      content: newQuestion.content.trim(),
      insurance_type_id: newQuestion.insurance_type_id && newQuestion.insurance_type_id !== 'none' ? newQuestion.insurance_type_id : null,
      is_anonymous: newQuestion.is_anonymous,
      author_name: newQuestion.is_anonymous ? newQuestion.author_name.trim() : null,
      author_id: user && !newQuestion.is_anonymous ? user.id : null
    }

    const { error } = await supabase
      .from('questions')
      .insert([questionData])

    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to submit question. Please try again."
      })
    } else {
      toast({
        title: "Success!",
        description: "Your question has been submitted successfully."
      })
      setNewQuestion({
        title: '',
        content: '',
        insurance_type_id: '',
        is_anonymous: false,
        author_name: ''
      })
      setIsDialogOpen(false)
      fetchQuestions()
    }
    setSubmitting(false)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle className="w-4 h-4 text-secondary" />
      case 'closed':
        return <Clock className="w-4 h-4 text-muted-foreground" />
      default:
        return <HelpCircle className="w-4 h-4 text-primary" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved':
        return 'bg-secondary text-secondary-foreground'
      case 'closed':
        return 'bg-muted text-muted-foreground'
      default:
        return 'bg-primary text-primary-foreground'
    }
  }

  return (
    <>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold">Q&A Community</h1>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Ask Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Ask a Question</DialogTitle>
                  <DialogDescription>
                    Get expert answers from our insurance community
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmitQuestion} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="question-title">Question Title *</Label>
                    <Input
                      id="question-title"
                      placeholder="What would you like to know about insurance?"
                      value={newQuestion.title}
                      onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="question-content">Question Details *</Label>
                    <Textarea
                      id="question-content"
                      placeholder="Provide more details about your question..."
                      rows={4}
                      value={newQuestion.content}
                      onChange={(e) => setNewQuestion({ ...newQuestion, content: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="insurance-type">Insurance Type (Optional)</Label>
                      <Select 
                        value={newQuestion.insurance_type_id} 
                        onValueChange={(value) => setNewQuestion({ ...newQuestion, insurance_type_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select insurance type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No specific type</SelectItem>
                        {insuranceTypes.map((type) => (
                          <SelectItem key={type.id} value={type.id}>
                            {type.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="anonymous"
                      checked={newQuestion.is_anonymous}
                      onCheckedChange={(checked) => 
                        setNewQuestion({ ...newQuestion, is_anonymous: checked as boolean })
                      }
                    />
                    <Label htmlFor="anonymous">Ask anonymously</Label>
                  </div>

                  {newQuestion.is_anonymous && (
                    <div className="space-y-2">
                      <Label htmlFor="author-name">Your Name *</Label>
                      <Input
                        id="author-name"
                        placeholder="Enter your name"
                        value={newQuestion.author_name}
                        onChange={(e) => setNewQuestion({ ...newQuestion, author_name: e.target.value })}
                        required
                      />
                    </div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? "Submitting..." : "Submit Question"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
          
          <p className="text-muted-foreground mb-6">
            Ask questions and get expert answers from insurance professionals and community members
          </p>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Select value={selectedInsuranceType} onValueChange={setSelectedInsuranceType}>
              <SelectTrigger>
                <SelectValue placeholder="Insurance Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {insuranceTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('')
                setSelectedInsuranceType('all')
                setStatusFilter('all')
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : questions.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Questions Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? "Try adjusting your search terms or browse all questions."
                  : "Be the first to ask a question!"
                }
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Ask the First Question
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((question) => (
              <Card key={question.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={`text-xs ${getStatusColor(question.status)}`}>
                          {getStatusIcon(question.status)}
                          <span className="ml-1 capitalize">{question.status}</span>
                        </Badge>
                        {question.insurance_types && (
                          <Badge variant="outline" className="text-xs">
                            {question.insurance_types.name}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="hover:text-primary transition-colors">
                        <Link to={`/question/${question.id}`}>
                          {question.title}
                        </Link>
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-2">
                        {question.content}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {question.is_anonymous || !question.profiles ? (
                          <Avatar className="w-6 h-6">
                            <AvatarFallback>
                              {question.author_name?.charAt(0) || 'A'}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={question.profiles.avatar_url} />
                            <AvatarFallback>
                              {question.profiles.full_name?.charAt(0) || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <span className="text-sm text-muted-foreground">
                          {question.is_anonymous 
                            ? question.author_name 
                            : question.profiles?.full_name || 'Anonymous'
                          }
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(question.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{question.views_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{question.likes_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{question.answers_count}</span>
                      </div>
                    </div>
                  </div>

                  {question.tags && question.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-4">
                      {question.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

export default Questions