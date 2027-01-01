# Los Cármenes a vista de dron

Next.js, funciona sin base de datos. Las cuentas con Google son opcionales. El diseño de cada estadio va dentro del enlace.

## Subirlo a Vercel

**Con GitHub:** sube esta carpeta a un repositorio y, en vercel.com, *Add New → Project → Import*. No hay que configurar nada.

**Desde la terminal:** `npx vercel` para una prueba y `npx vercel --prod` para la versión definitiva.

**Dominio propio:** en el proyecto, *Settings → Domains*. Después crea la variable `NEXT_PUBLIC_SITE_URL` con tu dirección (`https://tudominio.es`) y vuelve a desplegar, para que X y WhatsApp carguen la imagen desde tu dominio.

## Entrar con Google (opcional)

1. **Supabase:** crea un proyecto y ejecuta `supabase/preparar.sql` en *SQL Editor*.
2. **Google Cloud:** en *Google Auth Platform → Clients*, crea un cliente de tipo *Web application*. En *Authorized JavaScript origins* pon `https://tudominio.es` y `http://localhost:3000`. En *Branding*, la página de privacidad es `https://tudominio.es/privacidad`. Publica la aplicación para que entre cualquiera.
3. **Supabase:** en *Authentication → Providers → Google*, actívalo y pega el *Client ID* y el *Client Secret*. El secreto solo va ahí, nunca en el código.
4. **Vercel:** añade las variables de `.env.example` y vuelve a desplegar.

El botón de Buy Me a Coffee lleva a buymeacoffee.com/carlosgiil97; `NEXT_PUBLIC_CAFE` lo cambia.

**Visitas:** se activan en Vercel, en el proyecto, *Analytics → Enable*.

## En local

`npm install` y `npm run dev`

## Dónde está cada cosa

- `public/estadio.js`: modelo 3D, recorrido, editor y goles.
- `app/estadio.css` y `lib/marcado.ts`: aspecto e interfaz.
- `app/e/[codigo]`: página de un diseño compartido.
- `app/og/[codigo]`: imagen de vista previa, dibujada al vuelo con `lib/dibujo.ts`.
- `lib/diseno.ts`: lee los enlaces en el servidor. Si cambias `codifica()` en `estadio.js`, cámbialo también aquí.

La vista previa no muestra los textos que escribe la gente (letras, anuncios), para que nadie publique insultos con tu dominio en la imagen.

## Duelo de estadios

`/duelo` enfrenta diseños de dos en dos. Los datos están en el proyecto de Supabase **Vestuario**, en cuatro tablas `carmenes_*` a las que solo se entra por funciones. `supabase/duelo.sql` lo crea y `supabase/quitar-duelo.sql` lo borra entero.

- Parar el duelo: `update carmenes_ajustes set abierto = false where id;`
- Ocultar un diseño: `update carmenes_estadios set visible = false where codigo = 'e-…';`
