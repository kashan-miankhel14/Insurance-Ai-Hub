-- Function to update likes and dislikes counts on questions and answers
CREATE OR REPLACE FUNCTION public.update_qa_reaction_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'DELETE') THEN
    IF OLD.target_type = 'question' THEN
      UPDATE public.questions
      SET
        likes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = OLD.target_id AND reaction_type = 'like'),
        dislikes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = OLD.target_id AND reaction_type = 'dislike')
      WHERE id = OLD.target_id;
    ELSIF OLD.target_type = 'answer' THEN
      UPDATE public.answers
      SET
        likes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = OLD.target_id AND reaction_type = 'like'),
        dislikes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = OLD.target_id AND reaction_type = 'dislike')
      WHERE id = OLD.target_id;
    END IF;
    RETURN OLD;
  ELSE
    IF NEW.target_type = 'question' THEN
      UPDATE public.questions
      SET
        likes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = NEW.target_id AND reaction_type = 'like'),
        dislikes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = NEW.target_id AND reaction_type = 'dislike')
      WHERE id = NEW.target_id;
    ELSIF NEW.target_type = 'answer' THEN
      UPDATE public.answers
      SET
        likes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = NEW.target_id AND reaction_type = 'like'),
        dislikes_count = (SELECT COUNT(*) FROM public.qa_reactions WHERE target_id = NEW.target_id AND reaction_type = 'dislike')
      WHERE id = NEW.target_id;
    END IF;
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Triggers for qa_reactions
CREATE TRIGGER on_qa_reaction_insert
  AFTER INSERT ON public.qa_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_qa_reaction_counts();

CREATE TRIGGER on_qa_reaction_update
  AFTER UPDATE ON public.qa_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_qa_reaction_counts();

CREATE TRIGGER on_qa_reaction_delete
  AFTER DELETE ON public.qa_reactions
  FOR EACH ROW EXECUTE PROCEDURE public.update_qa_reaction_counts();

-- Enable RLS for qa_reactions table
ALTER TABLE public.qa_reactions ENABLE ROW LEVEL SECURITY;

-- Allow users to manage their own reactions on questions and answers
CREATE POLICY "Allow users to manage their own qa_reactions"
ON public.qa_reactions
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
