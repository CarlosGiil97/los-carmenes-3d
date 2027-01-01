import { actual, lee } from "@/lib/diseno";
import { imagen, pareja } from "@/lib/imagen";

export async function GET(_: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  if (codigo === "portada") return imagen(actual(), "Monta tu propio Los Cármenes");
  if (codigo === "duelo") return pareja(["e-oaraaaaaakvlvkeaaacaiaqeqa4adeaaaaoe", "e-oaq4eebaoccaqhbbaidqqqebyiica4eebaoccaqhbbaiaaaqacaaabaaaiciaaqbsaaaa6s"].map((c) => lee(c)!), "¿Con cuál te quedas? Vota");
  const d = lee(codigo);
  return d ? imagen(d, "Así he montado yo Los Cármenes") : new Response("No existe", { status: 404 });
}
