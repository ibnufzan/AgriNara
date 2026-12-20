-- Create private buckets only. Store files through the Supabase Storage API.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('user-profile-photos', 'user-profile-photos', false, 2097152,
    array['image/jpeg', 'image/png', 'image/webp']),
  ('farm-report-photos', 'farm-report-photos', false, 3145728,
    array['image/jpeg', 'image/png', 'image/webp']),
  ('workspace-media', 'workspace-media', false, 3145728,
    array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
--> statement-breakpoint
do $$
begin
  if exists (
    select 1 from storage.buckets
    where id in ('user-profile-photos', 'farm-report-photos', 'workspace-media')
      and (
        public is distinct from false
        or file_size_limit is distinct from
          case when id = 'user-profile-photos' then 2097152 else 3145728 end
        or not coalesce(
          allowed_mime_types @> array['image/jpeg', 'image/png', 'image/webp']
          and allowed_mime_types <@ array['image/jpeg', 'image/png', 'image/webp'],
          false
        )
      )
  ) then
    raise exception 'An existing media bucket has different access or file limits';
  end if;
end;
$$;
