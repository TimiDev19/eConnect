create extension if not exists pgcrypto;
create table public.administrators(id uuid primary key references auth.users(id) on delete cascade, role text not null check(role in ('admin','editor')), created_at timestamptz default now());
create table public.attendees(id uuid primary key default gen_random_uuid(), email text not null unique, details jsonb not null, consent_at timestamptz not null default now(), created_at timestamptz default now());
create table public.registrations(id uuid primary key default gen_random_uuid(), reference text not null unique, attendee_id uuid not null references public.attendees(id), attendance text not null check(attendance in ('Physical','Virtual')), country text not null, status text not null default 'pending' check(status in ('pending','confirmed','cancelled')), details jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now());
create table public.payments(id uuid primary key default gen_random_uuid(), reference text not null unique, registration_id uuid references public.registrations(id), category text not null, amount bigint not null check(amount>0), currency text not null, status text not null default 'pending' check(status in ('pending','successful','failed','abandoned')), provider_data jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
create table public.event_settings(id text primary key, value jsonb not null, updated_at timestamptz default now());
insert into public.event_settings values ('public','{}',now());
create table public.speakers(id uuid primary key default gen_random_uuid(), details jsonb not null, created_at timestamptz default now());
create table public.programme_sessions(id uuid primary key default gen_random_uuid(), details jsonb not null, created_at timestamptz default now());
create table public.project_showcases(id uuid primary key default gen_random_uuid(), details jsonb not null, file_path text, status text not null default 'pending' check(status in ('pending','approved','rejected')), created_at timestamptz default now());
create table public.sponsorship_enquiries(id uuid primary key default gen_random_uuid(), details jsonb not null, status text not null default 'pending' check(status in ('pending','approved','rejected')), created_at timestamptz default now());
create table public.email_notifications(id uuid primary key default gen_random_uuid(), recipient text not null, subject text not null, body text not null, status text not null default 'pending', created_at timestamptz default now());
create table public.audit_logs(id uuid primary key default gen_random_uuid(), actor uuid references auth.users(id), action text not null, details jsonb, created_at timestamptz default now());
create table public.contact_messages(id uuid primary key default gen_random_uuid(), details jsonb not null, created_at timestamptz default now());
create table public.rate_limits(key text primary key, hits integer not null, expires_at timestamptz not null);
create index on public.registrations(attendee_id);
create index on public.registrations(country,attendance);
create index on public.payments(registration_id);
create index on public.project_showcases(status,created_at);
create index on public.sponsorship_enquiries(status,created_at);
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.administrators where id=auth.uid()) $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
do $$ declare t text; begin
 foreach t in array array['administrators','attendees','registrations','payments','event_settings','speakers','programme_sessions','project_showcases','sponsorship_enquiries','email_notifications','audit_logs','contact_messages','rate_limits'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from anon, authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 end loop;
end $$;
create policy admin_read on public.administrators for select to authenticated using (id=auth.uid());
grant select on public.administrators to authenticated;
create function public.consume_rate(k text, lim integer, seconds integer) returns boolean language plpgsql security definer set search_path=public as $$
declare n integer; begin
 insert into rate_limits(key,hits,expires_at) values(k,1,now()+make_interval(secs=>seconds))
 on conflict(key) do update set hits=case when rate_limits.expires_at<now() then 1 else rate_limits.hits+1 end,
 expires_at=case when rate_limits.expires_at<now() then now()+make_interval(secs=>seconds) else rate_limits.expires_at end returning hits into n;
 return n<=lim;
end $$;
revoke all on function public.consume_rate(text,integer,integer) from public,anon,authenticated;
grant execute on function public.consume_rate(text,integer,integer) to service_role;
create function public.complete_payment(ref text, amt bigint, cur text) returns boolean language plpgsql security definer set search_path=public as $$
declare p payments%rowtype; begin
 select * into p from payments where reference=ref for update;
 if not found or p.amount<>amt or p.currency<>cur then raise exception 'Payment mismatch'; end if;
 if p.status='successful' then return false; end if;
 update payments set status='successful',updated_at=now() where id=p.id;
 update registrations set status='confirmed',updated_at=now() where id=p.registration_id and status='pending';
 return true;
end $$;
revoke all on function public.complete_payment(text,bigint,text) from public,anon,authenticated;
grant execute on function public.complete_payment(text,bigint,text) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('showcase-files','showcase-files',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict(id) do nothing;
create unique index one_sponsorship_payment on public.payments ((provider_data->>'enquiryId')) where category='Sponsorship';
alter table public.speakers add column name text, add column designation text, add column country text, add column bio text, add column photo text;
alter table public.programme_sessions add column title text, add column position integer;
alter table public.project_showcases add column email text generated always as (details->>'email') stored, add column country text generated always as (details->>'country') stored, add column title text generated always as (details->>'title') stored;
alter table public.sponsorship_enquiries add column email text generated always as (details->>'email') stored, add column organisation text generated always as (details->>'organisation') stored;
create index on public.project_showcases(email);
create index on public.sponsorship_enquiries(email);
create function public.sync_event_content() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.id='public' then
  delete from speakers;
  insert into speakers(details,name,designation,country,bio,photo)
  select x,x->>'name',x->>'designation',x->>'country',x->>'bio',x->>'photo'
  from jsonb_array_elements(coalesce(new.value->'speakers','[]'::jsonb)) x;
  delete from programme_sessions;
  insert into programme_sessions(details,title,position)
  select to_jsonb(x.value),x.value,x.ordinality::integer
  from jsonb_array_elements_text(coalesce(new.value->'programme','[]'::jsonb)) with ordinality x(value,ordinality);
 end if;
 return new;
end $$;
revoke all on function public.sync_event_content() from public,anon,authenticated;
create trigger sync_event_content after insert or update on public.event_settings for each row execute function public.sync_event_content();
