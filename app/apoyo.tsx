"use client";
import { useRef } from "react";

const CAFE = process.env.NEXT_PUBLIC_CAFE || "https://buymeacoffee.com/carlosgiil97";

/* el mismo botón y la misma ventana que en el estadio, para las páginas sin 3D */
export default function Apoyo() {
  const d = useRef<HTMLDialogElement>(null), cierra = () => d.current?.close();
  return (
    <>
      <button id="cafe" aria-haspopup="dialog" title="Apoya esta web" onClick={() => d.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#fff"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.2c-.9 1.200.9 2 0 3.300M12.500 3.200c-.9 1.200.9 2 0 3.300"/></svg>
        <span>Apoya la web</span>
      </button>
      <dialog id="dCafe" ref={d} aria-labelledby="cafT" onClick={(e) => e.target === d.current && cierra()}>
        <div className="x"><button onClick={cierra}>Cerrar</button></div>
        <div className="c">
          <h2 id="cafT">¿Te ha gustado?</h2>
          <p>Esta web es gratis y sin publicidad. La hago yo solo, en mis ratos libres.</p>
          <p>Si quieres que siga creciendo, puedes dejarme una propina, como si me invitaras a un café. Se paga con tarjeta en Buy Me a Coffee, una web para apoyar proyectos como este.</p>
          <div className="b"><a href={CAFE} target="_blank" rel="noopener" onClick={cierra}>Dejar una propina</a><button onClick={cierra}>Ahora no</button></div>
        </div>
      </dialog>
    </>
  );
}
