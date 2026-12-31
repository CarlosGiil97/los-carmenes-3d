import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { lee } from "@/lib/diseno";
import { Estadio } from "../../estadio";

type Props = { params: Promise<{ codigo: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { codigo } = await params;
  if (!lee(codigo)) return {};
  const title = "Mira cómo he montado Los Cármenes", description = "Vuela por mi versión del estadio y monta la tuya, pieza a pieza.", images = [{ url: `/og/${codigo}`, width: 1200, height: 630 }];
  return { title, description, robots: { index: false }, openGraph: { title, description, images, type: "website", locale: "es_ES" }, twitter: { card: "summary_large_image", title, description, images } };
}

export default async function Compartido({ params }: Props) {
  if (!lee((await params).codigo)) redirect("/");
  return <Estadio />;
}
