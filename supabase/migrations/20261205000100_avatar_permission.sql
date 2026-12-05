-- Profiles restrict UPDATE to specific safe columns; include the new avatar path.
grant update (avatar_path) on public.profiles to authenticated;
