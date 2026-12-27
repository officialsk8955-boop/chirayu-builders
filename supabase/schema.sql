-- ============================================================================
-- Chirayu Builders & Developers (CBD) — Supabase Database & Storage Schema
-- ============================================================================

-- 1. Residential Projects & Flats Table
create table if not exists public.projects (
  id text primary key,
  status text not null check (status in ('ready', 'progress', 'launch')),
  type text not null check (type in ('2-3bhk', '3-4bhk', 'villa')),
  image_url text not null,
  rera text not null default '',
  title_en text not null,
  title_hi text not null,
  location_en text not null,
  location_hi text not null,
  desc_en text not null,
  desc_hi text not null,
  config_en text not null,
  config_hi text not null,
  area_en text not null,
  area_hi text not null,
  price_en text not null,
  price_hi text not null,
  possession_en text not null,
  possession_hi text not null,
  highlights_en jsonb not null default '[]'::jsonb,
  highlights_hi jsonb not null default '[]'::jsonb,
  specs_en jsonb not null default '[]'::jsonb,
  specs_hi jsonb not null default '[]'::jsonb,
  variants jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Customer Site Visit Bookings Table
create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  ref_id text not null,
  name text not null,
  phone text not null,
  email text default '',
  project_id text default '',
  project_name text default '',
  visit_date text default '',
  message text default '',
  status text not null default 'new' check (status in ('new', 'contacted', 'visited')),
  created_at timestamptz not null default now()
);

-- 3. Visitor & Homeowner Ratings Table
create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  rating integer not null check (rating between 1 and 5),
  name text not null,
  topic_idx integer not null default 0,
  quote text not null,
  created_at timestamptz not null default now()
);

-- 4. Site-Wide CMS Overrides (Hero, Metrics, Office Address, Social Links, About, Footer)
create table if not exists public.site_settings (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Performance Indexes
create index if not exists idx_projects_created_at on public.projects (created_at desc);
create index if not exists idx_site_visits_created_at on public.site_visits (created_at desc);
create index if not exists idx_ratings_created_at on public.ratings (created_at desc);

-- Enable Row-Level Security (RLS)
alter table public.projects enable row level security;
alter table public.site_visits enable row level security;
alter table public.ratings enable row level security;
alter table public.site_settings enable row level security;

-- Explicit API Role Grants
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.site_settings, public.ratings to anon, authenticated;
grant insert on public.site_visits, public.ratings to anon, authenticated;
grant insert, update, delete on public.projects, public.site_settings to authenticated;
grant select, update, delete on public.site_visits to authenticated;
grant delete on public.ratings to authenticated;

-- Projects RLS Policies (Public read; Admin write)
drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin inserts projects" on public.projects;
create policy "Admin inserts projects"
  on public.projects for insert
  to authenticated
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin updates projects" on public.projects;
create policy "Admin updates projects"
  on public.projects for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin deletes projects" on public.projects;
create policy "Admin deletes projects"
  on public.projects for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

-- Site Visits RLS Policies (Visitors submit; Admin reads/updates/deletes)
drop policy if exists "Visitors can submit site visits" on public.site_visits;
create policy "Visitors can submit site visits"
  on public.site_visits for insert
  to anon, authenticated
  with check (char_length(trim(name)) >= 2 and char_length(trim(phone)) >= 10);

drop policy if exists "Admin reads site visits" on public.site_visits;
create policy "Admin reads site visits"
  on public.site_visits for select
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin updates site visits" on public.site_visits;
create policy "Admin updates site visits"
  on public.site_visits for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin deletes site visits" on public.site_visits;
create policy "Admin deletes site visits"
  on public.site_visits for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

-- Ratings RLS Policies (Public read & submit; Admin delete)
drop policy if exists "Public can read ratings" on public.ratings;
create policy "Public can read ratings"
  on public.ratings for select
  to anon, authenticated
  using (true);

drop policy if exists "Visitors can submit ratings" on public.ratings;
create policy "Visitors can submit ratings"
  on public.ratings for insert
  to anon, authenticated
  with check (rating between 1 and 5 and char_length(trim(name)) >= 2);

drop policy if exists "Admin deletes ratings" on public.ratings;
create policy "Admin deletes ratings"
  on public.ratings for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

-- Site Settings RLS Policies (Public read; Admin write)
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin inserts site settings" on public.site_settings;
create policy "Admin inserts site settings"
  on public.site_settings for insert
  to authenticated
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin updates site settings" on public.site_settings;
create policy "Admin updates site settings"
  on public.site_settings for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

drop policy if exists "Admin deletes site settings" on public.site_settings;
create policy "Admin deletes site settings"
  on public.site_settings for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    or lower(((select auth.jwt()) ->> 'email')) = 'officialsk8955@gmail.com'
  );

-- 5. Storage Bucket for Property & Site Photos
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view property images" on storage.objects;
create policy "Public can view property images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'property-images');

drop policy if exists "Admin uploads property images" on storage.objects;
create policy "Admin uploads property images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'property-images'
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or lower((select auth.jwt() ->> 'email')) = 'officialsk8955@gmail.com'
    )
  );

drop policy if exists "Admin updates property images" on storage.objects;
create policy "Admin updates property images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'property-images'
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or lower((select auth.jwt() ->> 'email')) = 'officialsk8955@gmail.com'
    )
  )
  with check (
    bucket_id = 'property-images'
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or lower((select auth.jwt() ->> 'email')) = 'officialsk8955@gmail.com'
    )
  );

drop policy if exists "Admin deletes property images" on storage.objects;
create policy "Admin deletes property images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'property-images'
    and (
      (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      or lower((select auth.jwt() ->> 'email')) = 'officialsk8955@gmail.com'
    )
  );
