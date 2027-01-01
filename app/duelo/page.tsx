import type { Metadata } from "next";
import Link from "next/link";
import Apoyo from "../apoyo";
import Votar from "./votar";
import "./duelo.css";

const title = "Duelo de estadios: vota el mejor Los Cármenes", description = "Dos versiones del estadio, montadas por la afición. ¿Con cuál te quedas?", images = [{ url: "/og/duelo", width: 1200, height: 630 }];
export const metadata: Metadata = { title, description, openGraph: { title, description, images, type: "website", locale: "es_ES" }, twitter: { card: "summary_large_image", title, description, images } };

export default function Duelo() {
  return (
    <main className="duelo-p">
      <nav><Link href="/" prefetch={false}>‹ Estadio en 3D</Link></nav>
      <Apoyo />
      <Votar />
    </main>
  );
}
