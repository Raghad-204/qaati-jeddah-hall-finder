DROP POLICY IF EXISTS "Anyone uploads hall images" ON storage.objects;
CREATE POLICY "Anyone uploads hall images" ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'hall-images' AND lower(storage.extension(name)) IN ('jpg','jpeg','png','webp'));
CREATE POLICY "Admin updates hall images" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'hall-images' AND (select public.has_role((select auth.uid()), 'admin')))
WITH CHECK (bucket_id = 'hall-images' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin deletes hall images" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'hall-images' AND (select public.has_role((select auth.uid()), 'admin')));