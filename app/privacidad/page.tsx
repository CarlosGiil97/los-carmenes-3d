import type { Metadata } from "next";
import Link from "next/link";
import Apoyo from "../apoyo";

export const metadata: Metadata = { title: "Privacidad" };
const responsable = process.env.NEXT_PUBLIC_RESPONSABLE, contacto = process.env.NEXT_PUBLIC_CONTACTO;

/* lo de las cuentas solo se explica si están activadas */
const cuentas = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_CLAVE && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

export default function Privacidad() {
  return (
    <main className="texto">
      <Apoyo />
      <h1>Privacidad</h1>
      <p>{cuentas ? "Puedes usar toda la web sin cuenta. En ese caso, tus" : "La web no tiene cuentas ni pide datos. Tus"} diseños se quedan en tu navegador y no nos llegan, salvo que los presentes al duelo.</p>
      {cuentas && <>
      <h2>Si entras con Google</h2>
      <p>Guardamos tu nombre, tu correo, tu foto de perfil de Google y los diseños que haces. Sirven solo para que los tengas en todos tus dispositivos. No los vendemos ni los usamos para publicidad.</p>
      <p>La base legal es tu petición de tener una cuenta. Los datos se guardan mientras la tengas.</p>
      <h2>Quién más interviene</h2>
      <p>Google comprueba tu identidad, Supabase guarda los datos y Vercel aloja la web. Actúan como proveedores.</p>
      </>}
      <h2>Contador de visitas</h2>
      <p>Contamos las visitas con Vercel Web Analytics, que no usa cookies. Vemos datos agregados, como la página, el país, el tipo de dispositivo y la web desde la que se llega. No recogemos el contenido de los diseños compartidos.</p>
      <h2>Duelo de estadios</h2>
      <p>Si presentas un diseño, guardamos sus formas y colores, sin el nombre ni los textos que hayas escrito. Los votos se guardan sin ningún dato de quien vota.</p>
      <p>Para frenar abusos guardamos durante unos dos días una huella cifrada de la conexión, que cambia cada día. Los datos están en Supabase, en servidores de la Unión Europea.</p>
      <h2>Propinas</h2>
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
