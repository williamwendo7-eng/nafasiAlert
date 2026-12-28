create table profiles(user_id uuid primary key references auth.users on delete cascade,
  courses text not null, location text not null default '', email_ok boolean not null default false,
  consent_at timestamptz not null default now());
create table push_subscriptions(endpoint text primary key,
  user_id uuid not null references auth.users on delete cascade, subscription jsonb not null);
create table openings(id bigint generated always as identity primary key, url text unique not null,
  company text, role text, courses text, location text, deadline date, asks_fee boolean not null default false,
  found_at timestamptz not null default now());
create table seen_pages(url text primary key);
create table sent(user_id uuid references auth.users on delete cascade,
  opening_id bigint references openings on delete cascade, primary key(user_id,opening_id));

alter table profiles enable row level security;
alter table push_subscriptions enable row level security;
alter table openings enable row level security;
alter table seen_pages enable row level security;
alter table sent enable row level security;
create policy own_profile on profiles to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy own_push on push_subscriptions to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy read_openings on openings for select to authenticated using (not asks_fee);
grant select,insert,update,delete on profiles,push_subscriptions to authenticated;
grant select on openings to authenticated;
grant all on profiles,push_subscriptions,openings,seen_pages,sent to service_role;

create function delete_my_account() returns void language sql security definer set search_path='' as
$$ delete from auth.users where id = auth.uid() $$;
revoke execute on function delete_my_account() from public, anon;
grant execute on function delete_my_account() to authenticated;
