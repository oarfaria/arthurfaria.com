-- Undoes 20261215000000_publish_as_is.sql. Fails while any published item
-- lacks a title, a why or a kind.
alter table public.saved_items add constraint published_is_complete check (
  status = 'draft' or (length(btrim(title)) > 0 and length(btrim(insight)) > 0 and kind is not null)
);
