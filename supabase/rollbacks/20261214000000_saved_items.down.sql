-- Undoes 20261214000000_saved_items.sql: drops the saved items, their
-- categories and the admin sign-in, data included. Back up first.
drop table if exists public.admin_sessions;
drop table if exists public.admin_login_tokens;
drop table if exists public.saved_items;
drop table if exists public.saved_categories;
