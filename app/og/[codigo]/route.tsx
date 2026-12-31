import { actual, lee } from "@/lib/diseno";
import { imagen } from "@/lib/imagen";

export async function GET(_: Request, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  if (codigo === "portada") return imagen(actual(), "Monta tu propio Los Cármenes");
  const d = lee(codigo);
  return d ? imagen(d, "Así he montado yo Los Cármenes") : new Response("No existe", { status: 404 });
}
