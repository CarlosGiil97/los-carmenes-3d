"use client";
import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";

/* El diseño viaja en la dirección: se quita antes de contar la visita para no guardar lo que alguien haya escrito. */
const limpia = (ruta: string) => (ruta.startsWith("/e/") ? "/e/compartido" : ruta);

export default function Visitas() {
  const ruta = limpia(usePathname() ?? "/");
  return <Analytics route={ruta} path={ruta} beforeSend={(e) => {
    const u = new URL(e.url);
    u.hash = "";
    u.pathname = limpia(u.pathname);
    return { ...e, url: u.toString() };
  }} />;
}
