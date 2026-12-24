-- Everyone may look, but only the owner may change anything.
-- Run once in the Supabase SQL Editor, after schema.sql.
-- The long id is the owner's account in Authentication > Users. It is not a secret.
begin;

drop policy "Anyone can view clothes" on public.clothing_items;
drop policy "Anyone can add clothes" on public.clothing_items;
drop policy "Anyone can view favorites" on public.favorite_outfits;
drop policy "Anyone can save favorites" on public.favorite_outfits;
drop policy "Anyone can remove favorites" on public.favorite_outfits;
drop policy "Anyone can upload clothing photos" on storage.objects;

-- "anon" is a visitor, "authenticated" is someone who has logged in.
revoke insert on public.clothing_items from anon;
revoke insert, delete on public.favorite_outfits from anon;
grant select, insert on public.clothing_items to authenticated;
grant select, insert, delete on public.favorite_outfits to authenticated;

create policy "Everyone can view clothes" on public.clothing_items
  for select to anon, authenticated using (true);
create policy "The owner can add clothes" on public.clothing_items
  for insert to authenticated
  with check ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632');

create policy "Everyone can view favorites" on public.favorite_outfits
  for select to anon, authenticated using (true);
create policy "The owner can save favorites" on public.favorite_outfits
  for insert to authenticated
  with check ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632');
create policy "The owner can remove favorites" on public.favorite_outfits
  for delete to authenticated
  using ((select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632');

create policy "The owner can upload clothing photos" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'clothes'
    and (select auth.uid()) = '67f5ba76-ca11-4a90-827c-49dad863d632'
  );

commit;
