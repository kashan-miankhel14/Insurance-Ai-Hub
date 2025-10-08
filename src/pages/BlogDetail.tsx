import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Calendar, Clock, ThumbsUp, ThumbsDown, Eye, Share2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

interface Blog {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  slug: string;
  author_id: string;
  featured_image_url: string | null;
  tags: string[] | null;
  likes_count: number;
  dislikes_count: number;
  views_count: number;
  read_time: number | null;
  published_at: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  } | null;
}

const BlogDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [userReaction, setUserReaction] = useState<'like' | 'dislike' | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (slug) {
      fetchBlog();
      incrementViewCount();
    }
  }, [slug]);

  useEffect(() => {
    if (blog && user) {
      fetchUserReaction();
    }
  }, [blog, user]);

  const fetchBlog = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select(`
          *,
          profiles!inner(full_name, avatar_url)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      setBlog(data);
    } catch (error) {
      console.error('Error fetching blog:', error);
      toast({
        title: "Error",
        description: "Failed to load blog post",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async () => {
    try {
      // Update view count manually for now
      if (blog?.id) {
        await supabase
          .from('blogs')
          .update({ views_count: (blog.views_count || 0) + 1 })
          .eq('id', blog.id);
      }
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const fetchUserReaction = async () => {
    try {
      const { data, error } = await supabase
        .from('blog_reactions')
        .select('reaction_type')
        .eq('blog_id', blog?.id)
        .eq('user_id', user?.id)
        .single();

      if (data) {
        setUserReaction(data.reaction_type as 'like' | 'dislike');
      }
    } catch (error) {
      // No reaction found, which is fine
    }
  };

  const handleReaction = async (type: 'like' | 'dislike') => {
    if (!user || !blog) {
      toast({
        title: "Authentication required",
        description: "Please log in to react to posts",
        variant: "destructive"
      });
      return;
    }

    try {
      if (userReaction === type) {
        // Remove reaction
        await supabase
          .from('blog_reactions')
          .delete()
          .eq('blog_id', blog.id)
          .eq('user_id', user.id);
        setUserReaction(null);
      } else {
        // Add or update reaction
        await supabase
          .from('blog_reactions')
          .upsert({
            blog_id: blog.id,
            user_id: user.id,
            reaction_type: type
          });
        setUserReaction(type);
      }

      // Refresh blog to get updated counts
      fetchBlog();
    } catch (error) {
      console.error('Error updating reaction:', error);
      toast({
        title: "Error",
        description: "Failed to update reaction",
        variant: "destructive"
      });
    }
  };

  const sharePost = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blog?.title,
          text: blog?.excerpt,
          url: window.location.href,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Blog link copied to clipboard"
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-64 bg-muted rounded"></div>
            <div className="space-y-2">
              <div className="h-4 bg-muted rounded"></div>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Blog Post Not Found</h1>
          <p className="text-muted-foreground mb-4">The blog post you're looking for doesn't exist.</p>
          <Link to="/blogs">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blogs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 pt-20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back button */}
          <Link to="/blogs" className="inline-block mb-6">
            <Button variant="ghost">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Blogs
            </Button>
          </Link>

          <Card>
            <CardHeader>
              {blog.featured_image_url && (
                <img
                  src={blog.featured_image_url}
                  alt={blog.title}
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}
              
              <div className="space-y-4">
                <CardTitle className="text-3xl font-bold leading-tight">
                  {blog.title}
                </CardTitle>
                
                {blog.excerpt && (
                  <p className="text-lg text-muted-foreground">
                    {blog.excerpt}
                  </p>
                )}

                {/* Author and meta info */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={blog.profiles?.avatar_url || ''} />
                      <AvatarFallback>
                        {blog.profiles?.full_name?.charAt(0) || 'A'}
                      </AvatarFallback>
                    </Avatar>
                    <span>{blog.profiles?.full_name || 'Anonymous'}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(blog.published_at || blog.created_at).toLocaleDateString()}
                  </div>
                  
                  {blog.read_time && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {blog.read_time} min read
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {blog.views_count} views
                  </div>
                </div>

                {/* Tags */}
                {blog.tags && blog.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {blog.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {/* Blog content */}
              <div 
                className="prose prose-gray max-w-none mb-8"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />

              <Separator className="my-8" />

              {/* Engagement actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button
                    variant={userReaction === 'like' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleReaction('like')}
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" />
                    {blog.likes_count}
                  </Button>
                  
                  <Button
                    variant={userReaction === 'dislike' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleReaction('dislike')}
                  >
                    <ThumbsDown className="h-4 w-4 mr-2" />
                    {blog.dislikes_count}
                  </Button>
                </div>

                <Button variant="outline" size="sm" onClick={sharePost}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BlogDetail;