import type { Metadata, Viewport } from "next";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./estadio.css";
import "./texto.css";
import Visitas from "./visitas";
import { DUELO } from "@/lib/duelo";

const dominio = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const title = "Los Cármenes a vista de dron", description = "Vuela por el Nuevo Los Cármenes en 3D y móntalo a tu manera: gradas, cubierta, fachada, tifo y leds. Recreación no oficial.";
const images = [{ url: "/og/portada", width: 1200, height: 630 }];

export const metadata: Metadata = {
  metadataBase: new URL(dominio), title, description,
  openGraph: { title, description, images, type: "website", locale: "es_ES" },
  twitter: { card: "summary_large_image", title, description, images },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#c4122f" };

/* ajustes que lee public/estadio.js. Son públicos: la seguridad está en las reglas de Supabase */
const ajustes = JSON.stringify({ web: true, duelo: DUELO, url: process.env.NEXT_PUBLIC_SUPABASE_URL, clave: process.env.NEXT_PUBLIC_SUPABASE_CLAVE, google: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID, cafe: process.env.NEXT_PUBLIC_CAFE || "https://buymeacoffee.com/carlosgiil97" }).replace(/</g, "\\u003c");

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <script id="cfg" type="application/json" dangerouslySetInnerHTML={{ __html: ajustes }} />
        {children}
        <Visitas />
      </body>
    </html>
  );
}
