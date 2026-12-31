/* Dibuja un diseño como SVG, con la misma planta que el modelo 3D. Sirve para la imagen que
   muestran X y WhatsApp al pegar un enlace: no hace falta guardar fotos de nadie. */
import { CESPED, Diseno, PALETA, ZONAS, Zona } from "./diseno";

const q = Math.PI / 2, R1 = 350, A1 = (8.9 * Math.PI) / 180, r0 = 3, A2 = (7 * Math.PI) / 180, EX = 41.2;
const cx = EX - R1 + (R1 - r0) * Math.cos(A1), cz = (R1 - r0) * Math.sin(A1);
const qx = cx + r0 * Math.sin(A2), qz = cz + r0 * Math.cos(A2), R2 = qx / Math.sin(A2), z0 = qz - R2 * Math.cos(A2);
const RANGO: Record<Zona, [number, number]> = { E: [-A1, A1], SE: [A1, q - A2], S: [q - A2, q + A2], SW: [q + A2, 2 * q - A1], W: [2 * q - A1, 2 * q + A1], NW: [2 * q + A1, 3 * q - A2], N: [3 * q - A2, 3 * q + A2], NE: [3 * q + A2, 4 * q - A1] };
type V = [number, number, number];

function planta(th: number, d: number): [number, number] {
  const c = Math.cos(th), s = Math.sin(th), C = Math.abs(c), Z = Math.abs(s), f = Math.atan2(Z, C);
  let x, z;
  if (f <= A1 + 1e-9) { x = EX - R1 + (R1 + d) * C; z = (R1 + d) * Z; }
  else if (f < q - A2 - 1e-9) { x = cx + (r0 + d) * C; z = cz + (r0 + d) * Z; }
  else { x = (R2 + d) * C; z = z0 + (R2 + d) * Z; }
  return [c < 0 ? -x : x, s < 0 ? -z : z];
}
const punto = (th: number, d: number, y: number): V => { const [x, z] = planta(th, d); return [x, y, z]; };

const OJO: V = [-150, 128, 168], MIRA: V = [0, 2, 2], FOCO = 1330, CX = 600, CY = 268;
const resta = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const prod = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const F = unit(resta(MIRA, OJO)), D = unit(cruz(F, [0, 1, 0])), U = cruz(D, F), SOL = unit([-150, 230, 120]);
const proy = (p: V) => { const v = resta(p, OJO), z = prod(v, F); return [CX + (prod(v, D) / z) * FOCO, CY - (prod(v, U) / z) * FOCO, z]; };

function tono(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => Math.max(0, Math.min(255, Math.round(c * k)))).join(",") + ")";
}

export function dibuja(d: Diseno): string {
  const caras: { z: number; s: string }[] = [], noche = [1, 0.92, 0.72][d.luz];
  const cara = (ps: V[], color: string, o = 1, cerca = 0) => {
    const n = unit(cruz(resta(ps[1], ps[0]), resta(ps[2], ps[0]))), luz = 0.74 + 0.3 * Math.abs(prod(n, SOL)), q2 = ps.map(proy), c = tono(color, luz * noche);
    caras.push({ z: q2.reduce((s, p) => s + p[2], 0) / q2.length - cerca, s: `<polygon points="${q2.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="${c}" stroke="${c}" stroke-width=".6"${o < 1 ? ` opacity="${o}"` : ""}/>` });
  };
  const anillo = d.anillo ? PALETA[d.anillo - 1] : "#d3bf98";
  const alto = (z: Zona) => (z === "W" ? (d.cubierta.SW && d.anillo4.SW) || (d.cubierta.NW && d.anillo4.NW) : d.anillo4[z]) ? 9.4 : 0;
  for (const z of ZONAS) {
    const [a, b] = RANGO[z], n = z.length > 1 ? 9 : z === "E" || z === "W" ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const t0 = a + ((b - a) * i) / n, t1 = a + ((b - a) * (i + 1)) / n;
      const tira = (d0: number, y0: number, d1: number, y1: number, c: string, o = 1, cerca = 0) => cara([punto(t0, d0, y0), punto(t1, d0, y0), punto(t1, d1, y1), punto(t0, d1, y1)], c, o, cerca);
      const niveles: number[][] = [[2.6, 1.2, 11.7, 5.3], [11.4, 8.2, 17.1, 11.2], [17.9, 13.8, 25.5, 18.8]];
      if (d.anillo4[z]) niveles.push(z === "W" ? [25.6, 19.6, 29.9, 22.1] : [24.6, 22.6, 31.4, 27.9]);
      niveles.forEach(([d0, y0, d1, y1], t) => {
        if (z.length > 1 && d.esquina[z] < 2 && (t === 0 ? i === 4 : d.esquina[z] === 0 || i % 3 === 2)) return;
        const [c0, c1, dib] = d.gradas[z][t];
        for (let k = 0; k < 3; k++) {
          const f0 = k / 3, f1 = (k + 1) / 3;
          const segundo = dib === 1 ? k % 2 : dib === 2 ? i % 2 : dib === 3 ? (i + k) % 2 : dib === 4 ? +(f0 < 0.5 + 0.36 * Math.sin(i)) : dib === 5 ? +((i * 7 + k * 5) % 3 === 0) : dib === 6 ? +(k === 2) : 0;
          tira(d0 + (d1 - d0) * f0, y0 + (y1 - y0) * f0, d0 + (d1 - d0) * f1, y0 + (y1 - y0) * f1, PALETA[segundo ? c1 : c0]);
        }
        tira(d0, z.length > 1 && d.esquina[z] === 1 && t ? y0 - 3 : y0 - 1.3, d0, y0, "#b3182a");
      });
      tira(28.8, 15.9, 28.8, 19.1, anillo); tira(25.6, 18.9, 28.8, 18.9, "#cfc4ae");
      tira(23, 5, 27, 15.9, i % 2 ? "#5d554c" : "#bdb19c"); tira(28.8, 5.2, 37, 5.2, "#c9a878", 1, -30);
      if (d.piel) {
        const h = d.anillo4[z] ? (z === "W" ? 23.6 : 29.4) : 20.4;
        for (let k = 0; k < 3; k++) {
          const y0 = 12.8 + ((h - 12.8) * k) / 3, y1 = 12.8 + ((h - 12.8) * (k + 1)) / 3, d0 = 32 + 2.6 * Math.sin((k / 3) * Math.PI), d1 = 32 + 2.6 * Math.sin(((k + 1) / 3) * Math.PI);
          const A = PALETA[d.pielA], B = PALETA[d.pielB];
          if (d.piel === 1 || d.piel === 3) { const alt = (i + k) % 2; cara([punto(t0, d0, y0), punto(t1, d0, y0), punto(alt ? t1 : t0, d1, y1)], (i * 3 + k) % 4 < 2 ? A : B, 1, 1); cara(alt ? [punto(t0, d0, y0), punto(t1, d1, y1), punto(t0, d1, y1)] : [punto(t1, d0, y0), punto(t1, d1, y1), punto(t0, d1, y1)], (i * 5 + k) % 3 ? B : A, 1, 1); }
          else tira(d0, y0, d1, y1, d.piel === 2 ? (i % 2 ? B : A) : k % 2 ? B : A, 1, 1);
        }
      }
      if (d.cubierta[z]) {
        const h = alto(z), c = PALETA[d.colorCubierta], o = d.translucida ? 0.45 : 1;
        const perfil = [[7.4, 29.8], [13.6, 28.2], [21.5, 25.6], [35, 24.4]];
        for (let k = 0; k < 3; k++) tira(perfil[k][0], perfil[k][1] + h, perfil[k + 1][0], perfil[k + 1][1] + h, c, o, 14);
        tira(7.4, 29 + h, 7.4, 29.8 + h, c, o, 14); tira(35, 23.4 + h, 35, 24.4 + h, c, o, 14);
      }
    }
  }
  if (d.torres) for (const [x, z] of [[61, -82.5], [61, 82.5], [-61, 82.5], [-61, -82.5]]) {
    const k = 0.92, w = 1.1; cara([[x - w, 5, z], [x + w, 5, z], [x * k + 0.7, 46, z * k], [x * k - 0.7, 46, z * k]], "#e9e7e1", 1, 6);
    cara([[x * k - 5, 39, z * k + 5], [x * k + 5, 39, z * k - 5], [x * k + 5, 42, z * k - 5], [x * k - 5, 42, z * k + 5]], d.luz ? "#ffffff" : "#b9bdc0", 0.85, 7);
  }
  const plano = (ps: number[][], c: string) => `<polygon points="${ps.map(([x, z]) => proy([x, 0, z]).slice(0, 2).map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${tono(c, noche)}"/>`;
  const linea = (ps: number[][], cierra = false) => `<poly${cierra ? "gon" : "line"} points="${ps.map(([x, z]) => proy([x, 0, z]).slice(0, 2).map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#f4f7ee" stroke-width="1.6"/>`;
  const [c0, c1] = CESPED[d.cesped], rect = (x: number, a: number, b: number) => [[-x, a], [x, a], [x, b], [-x, b]];
  let campo = plano(Array.from({ length: 72 }, (_, i) => planta((i / 72) * 4 * q, 52)), "#b3a88f") + plano(rect(41, -60, 60), "#4d7a36");
  for (let i = 0; i < 13; i++) campo += plano(rect(35, -54 + i * 8.31, -54 + (i + 1) * 8.31), i % 2 ? c1 : c0);
  campo += linea(rect(34, -52.78, 52.78), true) + linea([[-34, 0], [34, 0]]) + linea(Array.from({ length: 40 }, (_, i) => [9.15 * Math.cos((i / 40) * 4 * q), 9.15 * Math.sin((i / 40) * 4 * q)]), true);
  for (const s of [-1, 1]) campo += linea([[-20.16, s * 52.78], [-20.16, s * 36.28], [20.16, s * 36.28], [20.16, s * 52.78]]);
  const cielo = ["#cfe2ee", "#f3c3a0", "#232842"][d.luz];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="${cielo}"/>${campo}${caras.sort((a, b) => b.z - a.z).map((c) => c.s).join("")}</svg>`;
}
