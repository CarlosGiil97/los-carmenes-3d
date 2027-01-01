/* Duelo de estadios. La clave es pública: en Supabase solo se puede entrar por las funciones carmenes_*. */
export const DUELO = {
  url: process.env.NEXT_PUBLIC_DUELO_URL || "https://bhjltqcqetvozwznktda.supabase.co",
  clave: process.env.NEXT_PUBLIC_DUELO_CLAVE || "sb_publishable_5J8nwKLRVzqEONBFyNScLw__7ZTd5Vb",
};
export async function pide<T>(f: "duelo" | "votar" | "clasificacion", datos: object): Promise<T> {
  const r = await fetch(`${DUELO.url}/rest/v1/rpc/carmenes_${f}`, { method: "POST", headers: { apikey: DUELO.clave, "content-type": "application/json" }, body: JSON.stringify(datos) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
