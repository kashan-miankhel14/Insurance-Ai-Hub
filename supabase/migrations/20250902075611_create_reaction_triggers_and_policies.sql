-- Function to update likes and dislikes counts on the blogs table
CREATE OR REPLACE FUNCTION public.update_blog_reaction_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'DELETE') THEN
    UPDATE public.blogs
    SET
      likes_count = (SELECT COUNT(*) FROM public.blog_reactions WHERE blog_id = OLD.blog_id AND reaction_type = 'like'),
      dislikes_count = (SELECT COUNT(*) FROM public.blog_reactions WHERE blog_id = OLD.blog_id AND reaction_type = 'dislike')
    WHERE id = OLD.blog_id;
    RETURN OLD;
  ELSE
    UPDATE public.blogs
    SET
      likes_count = (SELECT COUNT(*) FROM public.blog_reactions WHERE blog_id = NEW.blog_id AND reaction_type = 'like'),
      dislikes_count = (SELECT COUNT(*) FROM public.blog_reactions WHERE blog_id = NEW.blog_id AND reaction_type = 'dislike')
    WHERE id = NEW.blog_id;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for after insert on blog_reactions
CREATE TRIGGER on_blog_reaction_insert
  AFTER INSERT ON public.blog_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_blog_reaction_counts();

-- Trigger for after update on blog_reactions
CREATE TRIGGER on_blog_reaction_update
  AFTER UPDATE ON public.blog_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_blog_reaction_counts();

-- Trigger for after delete on blog_reactions
CREATE TRIGGER on_blog_reaction_delete
  AFTER DELETE ON public.blog_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_blog_reaction_counts();

-- Enable RLS for blog_reactions table
ALTER TABLE public.blog_reactions ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own reactions
CREATE POLICY "Allow users to manage their own reactions"
ON public.blog_reactions
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
