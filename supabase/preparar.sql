-- Una fila por persona con sus diseños. Cada cual solo ve y toca la suya.
create table if not exists public.estadios (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  datos jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now(),
  constraint estadios_tamano check (octet_length(datos::text) < 120000)
);

alter table public.estadios enable row level security;
revoke all on public.estadios from anon;
grant select, insert, update, delete on public.estadios to authenticated;

create policy "ver lo mio"     on public.estadios for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear lo mio"   on public.estadios for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar lo mio" on public.estadios for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar lo mio"  on public.estadios for delete to authenticated using ((select auth.uid()) = user_id);

-- Permite a cada persona borrar su propia cuenta desde la web.
create or replace function public.borra_mi_cuenta() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.borra_mi_cuenta() from public, anon;
grant execute on function public.borra_mi_cuenta() to authenticated;
