/* Lee el código de un enlace compartido. Mismo formato que codifica() en public/estadio.js:
   si cambias uno, cambia el otro. */
export const ZONAS = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"] as const;
export type Zona = (typeof ZONAS)[number];
export const PALETA = ["#b5142d", "#6d1226", "#f3f1ec", "#1d1d20", "#8f9498", "#1f6fc9", "#6db5e8", "#16254d", "#2f8a3e", "#14503a", "#f2c12e", "#e8762b", "#ee8fb4", "#6b3fa0", "#c9a66b", "#1fa39a"];
export const CESPED = [["#567a38", "#648845"], ["#3f8a2a", "#56a636"], ["#2c5426", "#37652f"], ["#28609f", "#3473b6"], ["#94212f", "#ad3140"], ["#55388a", "#65459f"]];
const B32 = "abcdefghijklmnopqrstuvwxyz234567";

export type Diseno = {
  gradas: Record<Zona, [number, number, number][]>;
  anillo4: Record<Zona, boolean>;
  cubierta: Record<Zona, boolean>;
  esquina: Record<Zona, number>;
  colorCubierta: number; translucida: boolean;
  piel: number; pielA: number; pielB: number; anillo: number;
  torres: boolean; cesped: number; luz: number;
};

export function lee(codigo: string): Diseno | null {
  if (!/^e-[a-z2-7]{20,600}$/.test(codigo)) return null;
  const b: number[] = [];
  for (const x of codigo.slice(2)) for (let i = 4; i >= 0; i--) b.push((B32.indexOf(x) >> i) & 1);
  let p = 0;
  const r = (n: number) => { let v = 0; while (n--) { if (p >= b.length) throw new Error("corto"); v = v * 2 + b[p++]; } return v; };
  const texto = (n: number) => { const l = r(n); p += l * 6; if (p > b.length) throw new Error("corto"); };
  try {
    const version = r(3);
    if (version < 1 || version > 3) return null;
    const d = { gradas: {}, anillo4: {}, cubierta: {}, esquina: {} } as Diseno;
    let previo: [number, number, number] = [0, 2, 0];
    for (const z of ZONAS) { d.gradas[z] = []; for (let t = 0; t < 4; t++) { if (r(1)) previo = [r(4), r(4), r(3) % 7]; d.gradas[z].push(previo); } }
    for (const z of ZONAS) { d.anillo4[z] = !!r(1); d.cubierta[z] = !!r(1); d.esquina[z] = z.length > 1 ? r(2) % 3 : 2; if (d.anillo4[z]) d.esquina[z] = 2; }
    d.colorCubierta = r(4); d.translucida = !!r(1);
    for (let i = 0; i < 4; i++) texto(4);
    r(4); texto(6);
    d.piel = r(3) % 5; d.pielA = r(4); d.pielB = r(4); d.anillo = r(5) % 17;
    d.torres = !!r(1); r(4); r(3); d.cesped = r(3) % 6; r(5); d.luz = r(2) % 3; r(1);
    if (version > 1) { texto(5); r(4); r(4); r(2); r(1); texto(4); r(4); r(4); }
    if (version > 2) { let n = r(4); while (n--) { texto(5); r(4); r(4); r(4); } }
    let h = 7; for (let i = 0; i < p; i++) h = (h * 33 + b[i] + 1) % 1021;
    return r(10) === h ? d : null;
  } catch { return null; }
}

/* el estadio actual, para la portada */
export function actual(): Diseno {
  const d = { gradas: {}, anillo4: {}, cubierta: {}, esquina: {}, colorCubierta: 2, translucida: false, piel: 0, pielA: 0, pielB: 2, anillo: 0, torres: true, cesped: 0, luz: 0 } as unknown as Diseno;
  for (const z of ZONAS) { d.gradas[z] = [0, 1, 2, 3].map((t) => [z.length > 1 && (t === 1 || t === 2) ? 5 : 0, 2, 0]); d.anillo4[z] = false; d.cubierta[z] = z === "W"; d.esquina[z] = z.length > 1 ? 1 : 2; }
  return d;
}
