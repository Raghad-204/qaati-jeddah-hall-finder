create policy "Anyone can read hall images" on storage.objects for select to anon, authenticated
  using (bucket_id = 'hall-images');