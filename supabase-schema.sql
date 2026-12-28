create table if not exists public.plannificateur_data (
    user_id uuid primary key references auth.users(id) on delete cascade,
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.plannificateur_data enable row level security;

revoke all on public.plannificateur_data from anon;
revoke all on public.plannificateur_data from public;
grant select, insert, update, delete on public.plannificateur_data to authenticated;

drop policy if exists "Users can read their own planning data" on public.plannificateur_data;
create policy "Users can read their own planning data"
on public.plannificateur_data for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can create their own planning data" on public.plannificateur_data;
create policy "Users can create their own planning data"
on public.plannificateur_data for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own planning data" on public.plannificateur_data;
create policy "Users can update their own planning data"
on public.plannificateur_data for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own planning data" on public.plannificateur_data;
create policy "Users can delete their own planning data"
on public.plannificateur_data for delete to authenticated
using (auth.uid() = user_id);
