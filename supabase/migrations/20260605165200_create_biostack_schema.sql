create table public.shelves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  capacity integer not null default 5 check (capacity >= 1 and capacity <= 12),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.compounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  shelf_id uuid not null references public.shelves (id) on delete cascade,
  name text not null,
  dose text not null default '',
  frequency text not null default '',
  total_volume text,
  source text,
  admin_type text not null default 'vial' check (
    admin_type in ('vial', 'dropper', 'nasal', 'powder', 'capsule')
  ),
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index shelves_user_id_idx on public.shelves (user_id);
create index shelves_user_sort_idx on public.shelves (user_id, sort_order);
create index compounds_user_id_idx on public.compounds (user_id);
create index compounds_shelf_id_idx on public.compounds (shelf_id);
create index compounds_shelf_sort_idx on public.compounds (shelf_id, sort_order);

alter table public.shelves enable row level security;
alter table public.compounds enable row level security;

create policy "Users can view own shelves"
  on public.shelves for select
  using (auth.uid() = user_id);

create policy "Users can insert own shelves"
  on public.shelves for insert
  with check (auth.uid() = user_id);

create policy "Users can update own shelves"
  on public.shelves for update
  using (auth.uid() = user_id);

create policy "Users can delete own shelves"
  on public.shelves for delete
  using (auth.uid() = user_id);

create policy "Users can view own compounds"
  on public.compounds for select
  using (auth.uid() = user_id);

create policy "Users can insert own compounds"
  on public.compounds for insert
  with check (auth.uid() = user_id);

create policy "Users can update own compounds"
  on public.compounds for update
  using (auth.uid() = user_id);

create policy "Users can delete own compounds"
  on public.compounds for delete
  using (auth.uid() = user_id);
