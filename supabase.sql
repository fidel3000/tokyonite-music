-- Run once in Supabase dashboard > SQL Editor.
-- IMPORTANT: replace slack60@outlook.com below with the same email as ARTIST_EMAIL in src/config.js.

create table if not exists tracks(
  id uuid primary key default gen_random_uuid(),
  title text not null,
  album text,
  category text,
  link text,
  audio_url text,
  cover_url text,
  created_at timestamptz default now());

alter table tracks add column if not exists category text;
alter table tracks add column if not exists link text;
alter table tracks add column if not exists audio_url text;
alter table tracks alter column audio_url drop not null;

create table if not exists likes(
  user_id uuid references auth.users on delete cascade default auth.uid(),
  track_id uuid references tracks on delete cascade,
  primary key(user_id, track_id));

alter table tracks enable row level security;
alter table likes enable row level security;

create or replace function is_artist() returns boolean language sql stable security definer set search_path = public, auth as
$$ select lower(coalesce(auth.jwt()->>'email', '')) = lower('slack60@outlook.com') $$;

drop policy if exists "anyone reads tracks" on tracks;
create policy "anyone reads tracks" on tracks for select using (true);

drop policy if exists "artist manages tracks" on tracks;
create policy "artist manages tracks" on tracks for all using (is_artist()) with check (is_artist());

drop policy if exists "fans manage own likes" on likes;
create policy "fans manage own likes" on likes for all using (auth.uid()=user_id) with check (auth.uid()=user_id);

insert into storage.buckets(id,name,public)
values('music','music',true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "anyone reads files" on storage.objects;
create policy "anyone reads files" on storage.objects for select using (bucket_id='music');

drop policy if exists "artist uploads files" on storage.objects;
create policy "artist uploads files" on storage.objects for insert with check (bucket_id='music' and is_artist());

drop policy if exists "artist deletes files" on storage.objects;
create policy "artist deletes files" on storage.objects for delete using (bucket_id='music' and is_artist());

-- In-app account deletion (required by Apple for apps that let people create accounts).
create or replace function delete_my_account() returns void language sql security definer set search_path = public, auth as
$$ delete from auth.users where id = auth.uid() $$;

revoke all on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
