import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacidad" };
const responsable = process.env.NEXT_PUBLIC_RESPONSABLE, contacto = process.env.NEXT_PUBLIC_CONTACTO;

export default function Privacidad() {
  return (
    <main className="texto">
      <h1>Privacidad</h1>
      <p>Puedes usar toda la web sin cuenta. En ese caso, tus diseños se quedan en tu navegador y no nos llegan.</p>
      <h2>Si entras con Google</h2>
      <p>Guardamos tu nombre, tu correo, tu foto de perfil de Google y los diseños que haces. Sirven solo para que los tengas en todos tus dispositivos. No los vendemos ni los usamos para publicidad.</p>
      <p>La base legal es tu petición de tener una cuenta. Los datos se guardan mientras la tengas.</p>
      <h2>Quién más interviene</h2>
      <p>Google comprueba tu identidad, Supabase guarda los datos y Vercel aloja la web. Actúan como proveedores.</p>
      <h2>Contador de visitas</h2>
      <p>Contamos las visitas con Vercel Web Analytics, que no usa cookies. Vemos datos agregados, como la página, el país, el tipo de dispositivo y la web desde la que se llega. No recogemos el contenido de los diseños compartidos.</p>
      <h2>Invitar a un café</h2>
      <p>El botón abre Buy Me a Coffee, una web externa con su propia política de privacidad. El pago se hace allí y aquí no recibimos los datos de tu tarjeta.</p>
      <h2>Enlaces compartidos</h2>
      <p>El diseño va dentro del enlace. Quien lo tenga puede ver lo que hayas escrito en él.</p>
      <h2>Borrar tus datos</h2>
      <p>Abre Vista, Mi cuenta y pulsa Borrar mi cuenta. Se eliminan al momento tu cuenta y tus diseños en la nube.</p>
      <h2>Responsable y contacto</h2>
      <p>{responsable || "El autor de esta web"}.{contacto && <> <a href={`mailto:${contacto}`}>{contacto}</a>.</>} Puedes pedir ver, corregir o borrar tus datos, y reclamar ante la Agencia Española de Protección de Datos.</p>
      <p><Link href="/">Volver al estadio</Link></p>
    </main>
  );
}
