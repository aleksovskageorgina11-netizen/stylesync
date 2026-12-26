-- Adds "sport" to the occasions that clothes and favorite outfits may have.
-- Run once in the Supabase SQL Editor, after schema.sql.
begin;

alter table public.clothing_items
  drop constraint clothing_items_occasions_check,
  add constraint clothing_items_occasions_check check (
    cardinality(occasions) > 0
    and occasions <@ array['casual', 'formal', 'business', 'evening', 'sport']
  );

alter table public.favorite_outfits
  drop constraint favorite_outfits_occasion_check,
  add constraint favorite_outfits_occasion_check check (
    occasion in ('casual', 'formal', 'business', 'evening', 'sport')
  );

commit;
