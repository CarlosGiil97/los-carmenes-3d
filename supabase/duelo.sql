-- Duelo de estadios (web Los Cármenes a vista de dron). Todo lo de esta web empieza por carmenes_.
-- Para quitarlo entero: supabase/quitar-duelo.sql
create table public.carmenes_ajustes(
  id boolean primary key default true check (id),
  sal text not null default gen_random_uuid()::text || gen_random_uuid()::text,
  abierto boolean not null default true
);
create table public.carmenes_estadios(
  id bigint generated always as identity primary key,
  codigo text not null unique check (codigo ~ '^e-[a-z2-7]+$' and length(codigo) between 22 and 602),
  elo real not null default 1000,
  votos integer not null default 0,
  ganados integer not null default 0,
  visible boolean not null default true,
  de_casa boolean not null default false,
  quien text,
  creado timestamptz not null default now()
);
create index on public.carmenes_estadios(quien) where quien is not null;
create table public.carmenes_turnos(
  id uuid primary key default gen_random_uuid(),
  a bigint not null references public.carmenes_estadios(id) on delete cascade,
  b bigint not null references public.carmenes_estadios(id) on delete cascade,
  quien text not null,
  usado boolean not null default false,
  creado timestamptz not null default now()
);
create index on public.carmenes_turnos(quien, creado);
create index on public.carmenes_turnos(creado);
create index on public.carmenes_turnos(a);
create index on public.carmenes_turnos(b);
create table public.carmenes_votos(
  id bigint generated always as identity primary key,
  gana bigint not null references public.carmenes_estadios(id) on delete cascade,
  pierde bigint not null references public.carmenes_estadios(id) on delete cascade,
  creado timestamptz not null default now()
);
create index on public.carmenes_votos(gana);
create index on public.carmenes_votos(pierde);
comment on table public.carmenes_estadios is 'Web Los Cármenes 3D: diseños presentados al duelo. Cerrada; solo se usa por las funciones carmenes_*.';
comment on table public.carmenes_turnos is 'Web Los Cármenes 3D: parejas servidas. Huella diaria de la conexión para frenar abusos; se borra a los 2 días.';
comment on table public.carmenes_votos is 'Web Los Cármenes 3D: votos, sin ningún dato de quien vota.';
comment on table public.carmenes_ajustes is 'Web Los Cármenes 3D: interruptor del duelo (abierto) y sal de las huellas.';
insert into public.carmenes_ajustes default values;

alter table public.carmenes_ajustes enable row level security;
alter table public.carmenes_estadios enable row level security;
alter table public.carmenes_turnos enable row level security;
alter table public.carmenes_votos enable row level security;
revoke all on public.carmenes_ajustes, public.carmenes_estadios, public.carmenes_turnos, public.carmenes_votos from anon, authenticated;

-- huella de la conexión, distinta cada día: no permite seguir a nadie
create function public.carmenes_quien() returns text language sql stable security definer set search_path = '' as $$
  select encode(sha256(convert_to(s.sal || current_date::text || coalesce(h.j->>'cf-connecting-ip', split_part(h.j->>'x-forwarded-for', ',', 1), '-'), 'UTF8')), 'hex')
  from public.carmenes_ajustes s, (select coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json j) h
$$;

create function public.carmenes_duelo(p_evita bigint[] default '{}') returns json language plpgsql volatile security definer set search_path = '' as $$
declare q text := public.carmenes_quien(); a public.carmenes_estadios; b public.carmenes_estadios; t uuid;
begin
  if not (select abierto from public.carmenes_ajustes) then return json_build_object('cerrado', true); end if;
  if (select count(*) from public.carmenes_turnos where quien = q and creado > now() - interval '1 hour') >= 500 then return json_build_object('limite', true); end if;
  if random() < 0.02 then
    delete from public.carmenes_turnos where creado < now() - interval '2 days';
    update public.carmenes_estadios set quien = null where quien is not null and creado < now() - interval '2 days';
  end if;
  p_evita := coalesce(p_evita[1:20], '{}');
  -- salen más los que menos se han votado, y contra uno de nivel parecido
  select * into a from public.carmenes_estadios where visible and id <> all(p_evita) order by (votos + 5) * random() limit 1;
  if a.id is null then select * into a from public.carmenes_estadios where visible order by random() limit 1; end if;
  select * into b from public.carmenes_estadios where visible and id <> a.id and id <> all(p_evita) order by abs(elo - a.elo) + random() * 250 limit 1;
  if b.id is null then select * into b from public.carmenes_estadios where visible and id <> a.id order by random() limit 1; end if;
  if b.id is null then return json_build_object('cerrado', true); end if;
  insert into public.carmenes_turnos(a, b, quien) values (a.id, b.id, q) returning id into t;
  return json_build_object('turno', t, 'a', json_build_object('id', a.id, 'codigo', a.codigo), 'b', json_build_object('id', b.id, 'codigo', b.codigo));
end $$;

create function public.carmenes_votar(p_turno uuid, p_gana bigint, p_evita bigint[] default '{}') returns json language plpgsql volatile security definer set search_path = '' as $$
declare t public.carmenes_turnos; g public.carmenes_estadios; p public.carmenes_estadios; d real; pierde bigint;
begin
  update public.carmenes_turnos set usado = true where id = p_turno and not usado and creado > now() - interval '1 hour' and p_gana in (a, b) returning * into t;
  if t.id is null then return json_build_object('ok', false, 'sig', public.carmenes_duelo(p_evita)); end if;
  pierde := case when t.a = p_gana then t.b else t.a end;
  perform 1 from public.carmenes_estadios where id in (t.a, t.b) order by id for update;
  select * into g from public.carmenes_estadios where id = p_gana;
  select * into p from public.carmenes_estadios where id = pierde;
  d := 24 / (1 + power(10, (g.elo - p.elo) / 400));
  update public.carmenes_estadios set elo = elo + d, votos = votos + 1, ganados = ganados + 1 where id = g.id;
  update public.carmenes_estadios set elo = elo - d, votos = votos + 1 where id = p.id;
  insert into public.carmenes_votos(gana, pierde) values (g.id, p.id);
  return json_build_object('ok', true,
    'gana', json_build_object('id', g.id, 'votos', g.votos + 1, 'ganados', g.ganados + 1),
    'pierde', json_build_object('id', p.id, 'votos', p.votos + 1, 'ganados', p.ganados),
    'sig', public.carmenes_duelo(p_evita || array[g.id, p.id]));
end $$;

create function public.carmenes_presentar(p_codigo text) returns json language plpgsql volatile security definer set search_path = '' as $$
declare q text := public.carmenes_quien(); n bigint;
begin
  if p_codigo is null or p_codigo !~ '^e-[a-z2-7]+$' or length(p_codigo) not between 22 and 602 then return json_build_object('error', 'codigo'); end if;
  if not (select abierto from public.carmenes_ajustes) then return json_build_object('error', 'cerrado'); end if;
  if exists (select 1 from public.carmenes_estadios where codigo = p_codigo) then return json_build_object('ok', true, 'nuevo', false); end if;
  if (select count(*) from public.carmenes_estadios where quien = q and creado > now() - interval '1 day') >= 15 then return json_build_object('error', 'limite'); end if;
  if (select count(*) from public.carmenes_estadios) >= 20000 then return json_build_object('error', 'lleno'); end if;
  insert into public.carmenes_estadios(codigo, quien) values (p_codigo, q) on conflict (codigo) do nothing returning id into n;
  return json_build_object('ok', true, 'nuevo', n is not null);
end $$;

create function public.carmenes_clasificacion(p_mios text[] default '{}') returns json language sql stable security definer set search_path = '' as $$
  with r as (select codigo, votos, ganados, rank() over (order by elo desc, id) puesto from public.carmenes_estadios where visible and votos >= 5)
  select json_build_object(
    'top', coalesce((select json_agg(x) from (select * from r order by puesto limit 20) x), '[]'::json),
    'mios', coalesce((select json_agg(x) from (select e.codigo, e.votos, e.ganados, r.puesto from public.carmenes_estadios e left join r on r.codigo = e.codigo where e.visible and e.codigo = any(p_mios[1:40]) order by r.puesto nulls last, e.votos desc limit 5) x), '[]'::json),
    'votos', (select count(*) from public.carmenes_votos),
    'estadios', (select count(*) from public.carmenes_estadios where visible))
$$;

revoke all on function public.carmenes_quien(), public.carmenes_duelo(bigint[]), public.carmenes_votar(uuid, bigint, bigint[]), public.carmenes_presentar(text), public.carmenes_clasificacion(text[]) from public, anon, authenticated;
grant execute on function public.carmenes_duelo(bigint[]), public.carmenes_votar(uuid, bigint, bigint[]), public.carmenes_presentar(text), public.carmenes_clasificacion(text[]) to anon, authenticated;

-- diseños de partida
insert into public.carmenes_estadios(codigo, de_casa) values
  ('e-oaqbkiebabkiebabkiebabkiebabauieqaaaiaacasaaaamqaaaenq', true),
  ('e-oayqgmjrgdidcazrgeynamidgeytbubramytcmgqgebtcmjq2ayqgmjrgdidcazrgeynamidgeytbx3567baaabacamamadiacmaaagk', true),
  ('e-p2d74hrhdypip7q6e4pb5b76dytr4huh7ypcohq6q77b4jy6d2d74hrhdypip7q6e4pb5b76dytr4h3567oaaabad4edya2qbsaaaav2', true),
  ('e-oaqaaaaaakvlvkeaaacacaqeqaeadeaaadge', true),
  ('e-oaraaaaaakvlvkeaaacaiaqeqa4adeaaaaoe', true),
  ('e-oaq4eebaoccaqhbbaidqqqebyiica4eebaoccaqhbbaiaaaqacaaabaaaiciaaqbsaaaa6s', true),
  ('e-oyqxnutjmkzhg5wsnfrle43w2juwfmtto3jgsyvson3ne2lcwjzxnutjmkzhg5wsnfrle43w2juwfnkv2vgqaabaemi6kggabsiaab3i', true),
  ('e-oaqqeuzdajicwastembfakyckmrqeublajjsgasqfmbfgiyckavqeuzdajicwastembfakyckmrqevkv2vdaaabaeaisk2kabdmaabvw', true),
  ('e-pqy4eeznhsj43qqtfu6jhtoccmwtze6nyijs2petzxbbglj4spg4eeznhsj43qqtfu6jhtoccmwtzcviuk4aaababynwja2agcaaabxc', true),
  ('e-oiatemqbapjacmrsaeb5eajsgiaqhuqbgizaca6saezdeaid2iatemqbapjacmrsaeb5eajsgiaqhvkv2vdaaabqdgacksaaacaaaboo', true),
  ('e-ouqslvnhuu2sgjovu6stkizf2wt2knjdexk2pjjvems5lj5fgurslvnhuu2sgjovu6stkizf2wt2kp3567fqaabacki3jueabdeaaabc', true),
  ('e-paqtfckasq4zisqeuhgkeubfbzsrfajiomujickdtfckasq4zisqeuhgkeuavlfkuqaaaia4cjtebabaraaal6a', true),
  ('e-ocqk2wwsqvmfblk22kcvqufnlljikwcqvvnnfbkykcwvvuuflbik2wwsqvmfblk22kcvqufnlljfcvmveaaacagcqfiqiaaeqaacme', true),
  ('e-ohq6eeq5dy7chyqsdupd4i7ccior4prd4ijb2hr6eprbehi6hyr6eeq5dy7chyqsdupd4i7ccior4nkv2vcqaabaddyckwmabsmaabju', true),
  ('e-p4q7fhzfok7sh4u7evzl6i7st4sxfpzd6kpsk4v7epzj6jlsx4r7fhzfok7sh4u7evzl6i7st4sxfnkv2vhaaabac6kc4ayabdaaaaay', true),
  ('e-omasaebhgkjasiaqe4zjecjacattfeqjeaicomusbeqbajzssiesaebhgkjasiaqe4zjecjacattfaeerbdaaabacgacmqsabsaaabhu', true),
  ('e-pwqsuuvlvu6s2kssvowt2ljkkkv22pjnfjjkxlj5fuvffk5nhuwsuuvlvu6s2kssvowt2ljkkkv22p3567naaabad3idwqsagsaaaaki', true),
  ('e-piysg6rrhlncsi32ge5nukjdpiytvwrjen5dcow2ferxumj23iusg6rrhlncsi32ge5nukjdpiytvvkv2vcaaabaaumpkcyafciaaakg', true);
