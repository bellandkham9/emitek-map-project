-- ============================================================
-- ProjectMap — Schéma Supabase
-- À exécuter dans l'éditeur SQL de votre projet Supabase
-- ============================================================

create extension if not exists "uuid-ossp";

create table if not exists public.projets (
  id            uuid primary key default uuid_generate_v4(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references auth.users(id) on delete set null,
  titre         text not null,
  description   text not null default '',
  axe           text not null default 'Ops',
  statut        text not null default 'en-cours'
                  check (statut in ('en-cours','attente','risque','cloture')),
  equipe        text not null default 'Produit',
  responsable   text not null default '',
  budget        integer not null default 0,
  avancement    integer not null default 0
                  check (avancement >= 0 and avancement <= 100),
  priorite      text not null default 'normale'
                  check (priorite in ('critique','haute','normale')),
  date_debut    date,
  date_fin      date,
  deps          text[] not null default '{}',
  bloque        text[] not null default '{}',
  tags          text[] not null default '{}'
);

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists on_projet_updated on public.projets;
create trigger on_projet_updated
  before update on public.projets
  for each row execute procedure public.handle_updated_at();

alter table public.projets enable row level security;
create policy "select_auth" on public.projets for select using (auth.role() = 'authenticated');
create policy "insert_auth" on public.projets for insert with check (auth.role() = 'authenticated');
create policy "update_auth" on public.projets for update using (auth.role() = 'authenticated');
create policy "delete_auth" on public.projets for delete using (auth.role() = 'authenticated');

drop publication if exists supabase_realtime;
create publication supabase_realtime for table public.projets;
