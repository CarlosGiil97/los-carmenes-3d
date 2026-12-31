import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacidad" };
const responsable = process.env.NEXT_PUBLIC_RESPONSABLE, contacto = process.env.NEXT_PUBLIC_CONTACTO;

const cafe = process.env.NEXT_PUBLIC_CAFE || "https://buymeacoffee.com/carlosgiil97";

/* lo de las cuentas solo se explica si están activadas */
const cuentas = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_CLAVE && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export default function Privacidad() {
  return (
    <main className="texto">
      <a id="cafe" href={cafe} target="_blank" rel="noopener" aria-label="Invítame a un café" title="Invítame a un café"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#fff"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.2c-.9 1.200.9 2 0 3.300M12.500 3.200c-.9 1.200.9 2 0 3.300"/></svg></a>
      <h1>Privacidad</h1>
      <p>{cuentas ? "Puedes usar toda la web sin cuenta. En ese caso, tus" : "La web no tiene cuentas ni pide datos. Tus"} diseños se quedan en tu navegador y no nos llegan.</p>
      {cuentas && <>
      <h2>Si entras con Google</h2>
      <p>Guardamos tu nombre, tu correo, tu foto de perfil de Google y los diseños que haces. Sirven solo para que los tengas en todos tus dispositivos. No los vendemos ni los usamos para publicidad.</p>
      <p>La base legal es tu petición de tener una cuenta. Los datos se guardan mientras la tengas.</p>
      <h2>Quién más interviene</h2>
      <p>Google comprueba tu identidad, Supabase guarda los datos y Vercel aloja la web. Actúan como proveedores.</p>
      </>}
      <h2>Contador de visitas</h2>
      <p>Contamos las visitas con Vercel Web Analytics, que no usa cookies. Vemos datos agregados, como la página, el país, el tipo de dispositivo y la web desde la que se llega. No recogemos el contenido de los diseños compartidos.</p>
      <h2>Invitar a un café</h2>
      <p>El botón abre Buy Me a Coffee, una web externa con su propia política de privacidad. El pago se hace allí y aquí no recibimos los datos de tu tarjeta.</p>
      <h2>Enlaces compartidos</h2>
      <p>El diseño va dentro del enlace. Quien lo tenga puede ver lo que hayas escrito en él.</p>
      {cuentas && <>
      <h2>Borrar tus datos</h2>
      <p>Abre Vista, Mi cuenta y pulsa Borrar mi cuenta. Se eliminan al momento tu cuenta y tus diseños en la nube.</p>
      </>}
      <h2>Alojamiento</h2>
      <p>La web está alojada en Vercel, que recibe datos técnicos de la conexión, como la dirección IP, para poder mostrarla.</p>
      <h2>{contacto ? "Responsable y contacto" : "Responsable"}</h2>
      <p>{responsable || "El autor de esta web"}.{contacto && <> <a href={`mailto:${contacto}`}>{contacto}</a>.</>} Puedes pedir ver, corregir o borrar tus datos, y reclamar ante la Agencia Española de Protección de Datos.</p>
      <p><Link href="/">Volver al estadio</Link></p>
    </main>
  );
}
