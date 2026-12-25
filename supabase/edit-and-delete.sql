-- Lets the owner change and delete clothes, and delete their photos.
-- Run once in the Supabase SQL Editor, after login.sql.
begin;

grant update, delete on public.clothing_items to authenticated;

create policy "The owner can change clothes" on public.clothing_items
  for update to authenticated
  using ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632')
  with check ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632');
create policy "The owner can delete clothes" on public.clothing_items
  for delete to authenticated
  using ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632');

-- Supabase must be able to find a photo before it can delete it, so this needs two rules.
create policy "The owner can find clothing photos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'clothes'
    and (select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632'
  );
create policy "The owner can delete clothing photos" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'clothes'
    and (select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632'
  );

commit;
