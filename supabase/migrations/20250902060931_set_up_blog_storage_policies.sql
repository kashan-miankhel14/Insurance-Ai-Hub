-- Create the public bucket for blog images if it doesn't already exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-images', 'blog-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for blog-images bucket

-- 1. Allow public read access to all images
CREATE POLICY "Public Read Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'blog-images' );

-- 2. Allow admin users to upload images
CREATE POLICY "Admin Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'blog-images' AND
  auth.role() = 'authenticated' AND
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- 3. Allow admin users to update images
CREATE POLICY "Admin Update"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'blog-images' AND
  auth.role() = 'authenticated' AND
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);

-- 4. Allow admin users to delete images
CREATE POLICY "Admin Delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'blog-images' AND
  auth.role() = 'authenticated' AND
  (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin'
);
