-- Quita el duelo entero. No toca nada más del proyecto.
drop function if exists public.carmenes_votar(uuid, bigint, bigint[]), public.carmenes_duelo(bigint[]), public.carmenes_presentar(text), public.carmenes_clasificacion(text[]), public.carmenes_quien();
drop table if exists public.carmenes_votos, public.carmenes_turnos, public.carmenes_estadios, public.carmenes_ajustes;
