"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { lee } from "@/lib/diseno";
import { dibuja } from "@/lib/dibujo";
import { pide } from "@/lib/duelo";

type Lado = { id: number; codigo: string };
type Pareja = { turno?: string; a: Lado; b: Lado; cerrado?: boolean; limite?: boolean };
type Cuenta = { id: number; votos: number; ganados: number };
type Voto = { ok: boolean; gana?: Cuenta; pierde?: Cuenta; sig: Pareja };
type Fila = { codigo: string; votos: number; ganados: number; puesto: number | null };
type Tabla = { top: Fila[]; mios: Fila[]; votos: number; estadios: number };

/* el dibujo se hace en el móvil a partir del código: no hay fotos que descargar */
const hechas = new Map<string, string>();
function foto(codigo: string) {
  let u = hechas.get(codigo);
  if (!u) {
    const d = lee(codigo);
    if (!d) return "";
    if (hechas.size > 60) { const [k, v] = hechas.entries().next().value!; URL.revokeObjectURL(v); hechas.delete(k); }
    u = URL.createObjectURL(new Blob([dibuja(d).replace('viewBox="0 0 1200 630"', 'viewBox="20 8 1160 580"').replace('width="1200" height="630"', 'width="1160" height="580"')], { type: "image/svg+xml" }));
    hechas.set(codigo, u);
  }
  return u;
}
const pct = (c: { votos: number; ganados: number }) => Math.round((c.ganados / Math.max(1, c.votos)) * 100);
const mios = (): string[] => { try { const l = JSON.parse(localStorage.getItem("lc-duelo") || "[]"); return Array.isArray(l) ? l.filter((x) => typeof x === "string").slice(0, 40) : []; } catch { return []; } };
const num = (n: number) => n.toLocaleString("es-ES");

export default function Votar() {
  const [p, setP] = useState<Pareja | null>(null), [res, setRes] = useState<Voto | null>(null), [elegido, setElegido] = useState(0);
  const [fallo, setFallo] = useState(false), [n, setN] = useState(0), [ver, setVer] = useState<"votar" | "tabla">("votar"), [tabla, setTabla] = useState<Tabla | null>(null);
  const vistos = useRef<number[]>([]), espera = useRef<ReturnType<typeof setTimeout> | null>(null), ocupado = useRef(false);

  const pon = useCallback((x: Pareja) => {
    if (x.a) { vistos.current = [...vistos.current, x.a.id, x.b.id].slice(-10); foto(x.a.codigo); foto(x.b.codigo); }
    setRes(null); setElegido(0); setP(x); ocupado.current = false;
  }, []);
  const nueva = useCallback(async () => {
    if (ocupado.current) return;
    ocupado.current = true; setFallo(false);
    try { pon(await pide<Pareja>("duelo", { p_evita: vistos.current })); } catch { ocupado.current = false; setFallo(true); }
  }, [pon]);
  const carga = useCallback(async () => { try { setTabla(await pide<Tabla>("clasificacion", { p_mios: mios() })); } catch { setFallo(true); } }, []);

  useEffect(() => { nueva(); if (location.hash === "#clasificacion") { setVer("tabla"); carga(); } return () => { if (espera.current) clearTimeout(espera.current); }; }, [nueva, carga]);

  const sigue = (v: Voto) => { if (espera.current) clearTimeout(espera.current); espera.current = null; pon(v.sig); };
  const vota = async (id: number) => {
    if (res) return sigue(res);
    if (!p?.turno || ocupado.current) return;
    ocupado.current = true; setElegido(id); setFallo(false);
    try {
      const v = await pide<Voto>("votar", { p_turno: p.turno, p_gana: id, p_evita: vistos.current });
      if (!v.ok) return pon(v.sig);
      setRes(v); setN((x) => x + 1); ocupado.current = false;
      espera.current = setTimeout(() => sigue(v), 1700);
    } catch { ocupado.current = false; setElegido(0); setFallo(true); }
  };
  const comparte = async () => {
    const url = location.origin + "/duelo", text = "¿Cuál es el mejor Los Cármenes? Vota aquí:";
    if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* lo ha cerrado */ } }
    else open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url), "_blank", "noopener");
  };

  const lado = (l: Lado, nombre: string) => {
    const c = res && (res.gana!.id === l.id ? res.gana! : res.pierde!), si = elegido === l.id;
    return (
      <div className={"lado" + (si ? " si" : elegido ? " no" : "")} key={l.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <button className="voto" onClick={() => vota(l.id)} aria-label={`Votar el estadio ${nombre}`}><img src={foto(l.codigo)} alt="" width={1160} height={580} /></button>
        {c && <div className="dato" role="status">{c.votos === 1 ? <b>{si ? "Gana su primer duelo" : "Pierde su primer duelo"}</b> : <><b>{pct(c)} %</b> ganados en {num(c.votos)} duelos</>}</div>}
        {!c && <a href={`/e/${l.codigo}?duelo`}>Verlo en 3D</a>}
      </div>
    );
  };
  const fila = (f: Fila, k: string) => (
    <li key={k}><span className="pos">{f.puesto ?? "–"}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <a href={`/e/${f.codigo}?duelo`}><img src={foto(f.codigo)} alt="Verlo en 3D" width={1160} height={580} loading="lazy" /></a>
      <span><b>{f.votos ? `${pct(f)} % ganados` : "Aún sin votos"}</b><small>{f.votos ? `${num(f.votos)} ${f.votos === 1 ? "duelo" : "duelos"}` : "Saldrá pronto"}{f.votos > 0 && !f.puesto ? ". Entra en la lista a los 5" : ""}</small></span></li>
  );

  return (
    <>
      <header>
        <h1>{ver === "votar" ? "¿Con cuál te quedas?" : "Clasificación"}</h1>
        <div className="pes" role="group" aria-label="Ver"><button aria-pressed={ver === "votar"} onClick={() => setVer("votar")}>Votar</button><button aria-pressed={ver === "tabla"} onClick={() => { setVer("tabla"); setTabla(null); carga(); }}>Clasificación</button></div>
      </header>
      {fallo && <p className="aviso" role="alert">No hay conexión con el duelo. <button onClick={() => (ver === "tabla" ? carga() : nueva())}>Probar otra vez</button></p>}
      {ver === "votar" ? (
        p?.cerrado ? <p className="aviso">El duelo está parado ahora mismo. Vuelve en un rato.</p>
        : p?.limite ? <p className="aviso">Has votado muchísimo en la última hora. Descansa un poco y vuelve.</p>
        : <>
            <div className="ring">{p?.a ? <>{lado(p.a, "de arriba")}{!elegido && <span className="vs" aria-hidden="true">o</span>}{lado(p.b, "de abajo")}</> : <><div className="lado vacio" /><div className="lado vacio" /></>}</div>
            <div className="pie"><span>{n === 0 ? "Toca el que más te guste" : n === 1 ? "Llevas 1 voto" : `Llevas ${n} votos`}</span>{res ? <button onClick={() => sigue(res)}>Siguiente</button> : <button onClick={nueva} disabled={!p?.a}>Pasar</button>}</div>
          </>
      ) : tabla ? (
        <>
          <p className="total">{num(tabla.votos)} {tabla.votos === 1 ? "voto" : "votos"} a {num(tabla.estadios)} estadios</p>
          {tabla.mios.length > 0 && <><h2>{tabla.mios.length > 1 ? "Los tuyos" : "El tuyo"}</h2><ol>{tabla.mios.map((f) => fila(f, "m" + f.codigo))}</ol><h2>Los mejores</h2></>}
          {tabla.top.length ? <ol>{tabla.top.map((f) => fila(f, f.codigo))}</ol> : <p className="aviso">Todavía no hay bastantes votos. Cada estadio entra en la lista cuando lleva 5 duelos.</p>}
        </>
      ) : !fallo && <p className="aviso">Cargando…</p>}
      <aside><p><b>¿Crees que lo harías mejor?</b> Monta el tuyo y, al compartirlo, preséntalo al duelo.</p><div><a href="/#monta">Montar el mío</a><button onClick={comparte}>Invitar a votar</button></div></aside>
    </>
  );
}
