-- Saved items publish as they are: no title or "why I saved it" required.
-- (The site falls back to the link's site for a missing title, and skips
-- the "why" block when there's none.)
alter table public.saved_items drop constraint published_is_complete;
