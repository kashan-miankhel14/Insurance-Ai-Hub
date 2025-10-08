import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Calendar, ThumbsUp, ThumbsDown, Eye, CheckCircle, Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface Question {
  id: string;
  title: string;
  content: string;
  author_id: string | null;
  author_name: string | null;
  is_anonymous: boolean;
  insurance_type_id: string | null;
  tags: string[] | null;
  likes_count: number;
  dislikes_count: number;
  views_count: number;
  answers_count: number;
  status: string;
  created_at: string;
  insurance_types: {
    name: string;
  } | null;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  } | null;
}

interface Answer {
  id: string;
  content: string;
  author_id: string | null;
  question_id: string;
  is_accepted: boolean;
  likes_count: number;
  dislikes_count: number;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  } | null;
}

const QuestionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [newAnswer, setNewAnswer] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (id) {
      fetchQuestion();
      fetchAnswers();
      incrementViewCount();
    }
  }, [id]);

  useEffect(() => {
    if (question && user) {
      fetchUserReaction();
    }
  }, [question, user]);

  const fetchQuestion = async () => {
    try {
      const { data, error } = await supabase
        .from('questions')
        .select(`
          *,
          insurance_types(name),
          profiles(full_name, avatar_url)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setQuestion(data);
    } catch (error) {
      console.error('Error fetching question:', error);
      toast({
        title: "Error",
        description: "Failed to load question",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAnswers = async () => {
    try {
      const { data, error } = await supabase
        .from('answers')
        .select(`
          *,
          profiles(full_name, avatar_url)
        `)
        .eq('question_id', id)
        .order('is_accepted', { ascending: false })
        .order('created_at', { ascending: true });

      if (error) throw error;
      setAnswers(data || []);
    } catch (error) {
      console.error('Error fetching answers:', error);
    }
  };

  const incrementViewCount = async () => {
    try {
      // Update view count manually for now
      if (question?.id) {
        await supabase
          .from('questions')
          .update({ views_count: (question.views_count || 0) + 1 })
          .eq('id', question.id);
      }
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const fetchUserReaction = async () => {
    try {
      const { data, error } = await supabase
        .from('qa_reactions')
        .select('reaction_type')
        .eq('target_id', question?.id)
        .eq('target_type', 'question')
        .eq('user_id', user?.id)
        .single();

      if (data) {
        setUserReaction(data.reaction_type as 'like' | 'dislike');
      }
    } catch (error) {
      // No reaction found, which is fine
    }
  };

  const handleQuestionReaction = async (type: 'like' | 'dislike') => {
    if (!user || !question) {
      toast({
        title: "Authentication required",
        description: "Please log in to react to questions",
        variant: "destructive"
      });
      return;
    }

    try {
      if (userReaction === type) {
        // Remove reaction
        await supabase
          .from('qa_reactions')
          .delete()
          .eq('target_id', question.id)
          .eq('target_type', 'question')
          .eq('user_id', user.id);
        setUserReaction(null);
      } else {
        // Add or update reaction
        await supabase
          .from('qa_reactions')
          .upsert({
            target_id: question.id,
            target_type: 'question',
            user_id: user.id,
            reaction_type: type
          });
        setUserReaction(type);
      }

      // Refresh question to get updated counts
      fetchQuestion();
    } catch (error) {
      console.error('Error updating reaction:', error);
      toast({
        title: "Error",
        description: "Failed to update reaction",
        variant: "destructive"
      });
    }
  };

  const submitAnswer = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to submit an answer",
        variant: "destructive"
      });
      return;
    }

    if (!newAnswer.trim()) {
      toast({
        title: "Answer required",
        description: "Please enter an answer before submitting",
        variant: "destructive"
      });
      return;
    }

    setSubmittingAnswer(true);
    try {
      const { error } = await supabase
        .from('answers')
        .insert({
          question_id: id,
          author_id: user.id,
          content: newAnswer.trim()
        });

      if (error) throw error;

      setNewAnswer('');
      fetchAnswers();
      fetchQuestion(); // Refresh to update answer count
      
      toast({
        title: "Answer submitted",
        description: "Your answer has been posted successfully"
      });
    } catch (error) {
      console.error('Error submitting answer:', error);
      toast({
        title: "Error",
        description: "Failed to submit answer",
        variant: "destructive"
      });
    } finally {
      setSubmittingAnswer(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-32 bg-muted rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Question Not Found</h1>
          <p className="text-muted-foreground mb-4">The question you're looking for doesn't exist.</p>
          <Link to="/questions">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Questions
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Back button */}
          <Link to="/questions" className="inline-block">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Questions
            </Button>
          </Link>

          {/* Question Card */}
          <Card>
            <CardHeader>
              <div className="space-y-4">
                <CardTitle className="text-2xl font-bold leading-tight">
                  {question.title}
                </CardTitle>
                
                {/* Meta info */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={question.profiles?.avatar_url || ''} />
                      <AvatarFallback>
                        {question.is_anonymous ? 'A' : (question.profiles?.full_name?.charAt(0) || question.author_name?.charAt(0) || 'U')}
                      </AvatarFallback>
                    </Avatar>
                    <span>
                      {question.is_anonymous ? 'Anonymous' : (question.profiles?.full_name || question.author_name || 'User')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(question.created_at).toLocaleDateString()}
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {question.views_count} views
                  </div>
                </div>

                {/* Tags and category */}
                <div className="flex flex-wrap gap-2">
                  {question.insurance_types && (
                    <Badge variant="default">
                      {question.insurance_types.name}
                    </Badge>
                  )}
                  {question.tags && question.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="prose prose-gray max-w-none mb-6">
                {question.content}
              </div>

              {/* Question actions */}
              <div className="flex items-center gap-4">
                <Button
                  variant={userReaction === 'like' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleQuestionReaction('like')}
                >
                  <ThumbsUp className="h-4 w-4 mr-2" />
                  {question.likes_count}
                </Button>
                
                <Button
                  variant={userReaction === 'dislike' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleQuestionReaction('dislike')}
                >
                  <ThumbsDown className="h-4 w-4 mr-2" />
                  {question.dislikes_count}
                </Button>

                <span className="text-sm text-muted-foreground">
                  {question.answers_count} answers
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Answer Form */}
          {user && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Your Answer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Share your knowledge and help others..."
                    className="min-h-32"
                  />
                  <Button 
                    onClick={submitAnswer}
                    disabled={submittingAnswer || !newAnswer.trim()}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    {submittingAnswer ? 'Submitting...' : 'Submit Answer'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Answers */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">
              {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
            </h3>
            
            {answers.map((answer) => (
              <Card key={answer.id}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {answer.is_accepted && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">Accepted Answer</span>
                      </div>
                    )}
                    
                    <div className="prose prose-gray max-w-none">
                      {answer.content}
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm">
                          <ThumbsUp className="h-4 w-4 mr-2" />
                          {answer.likes_count}
                        </Button>
                        
                        <Button variant="outline" size="sm">
                          <ThumbsDown className="h-4 w-4 mr-2" />
                          {answer.dislikes_count}
                        </Button>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={answer.profiles?.avatar_url || ''} />
                          <AvatarFallback>
                            {answer.profiles?.full_name?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span>{answer.profiles?.full_name || 'User'}</span>
                        <span>•</span>
                        <span>{new Date(answer.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {answers.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    No answers yet. {user ? 'Be the first to answer!' : 'Log in to submit an answer.'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionDetail;