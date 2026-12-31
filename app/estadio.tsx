import { marcado } from "@/lib/marcado";

/* La interfaz es HTML fijo y la maneja un módulo propio, fuera de React. */
export function Estadio() {
  return (
    <>
      <div suppressHydrationWarning dangerouslySetInnerHTML={{ __html: marcado }} />
      <script type="module" src="/estadio.js" />
    </>
  );
}
