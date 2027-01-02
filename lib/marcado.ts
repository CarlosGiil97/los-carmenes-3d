/* Interfaz del estadio. La maneja public/estadio.js. */
export const marcado = "<canvas id=\"v\" tabindex=\"0\" aria-label=\"Vista 3D del estadio. Arrastra para mover el mapa, usa la rueda para acercarte y el botón derecho para girar.\"></canvas>\n" +
  "\n" +
  "<button id=\"cafe\" aria-haspopup=\"dialog\" title=\"Apoya esta web\"><svg viewBox=\"0 0 24 24\" width=\"25\" height=\"25\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z\" fill=\"#fff\"/><path d=\"M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3.2c-.9 1.200.9 2 0 3.300M12.500 3.200c-.9 1.200.9 2 0 3.300\"/></svg><span>Apoya la web</span></button>\n" +
  "<button id=\"son\" aria-pressed=\"false\" aria-label=\"Sonido del estadio\" title=\"Sonido del estadio\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 9.500h3.500L12 5.500v13l-4.500-4H4z\" fill=\"currentColor\"/><path class=\"no\" d=\"M16 9.500l5 5M21 9.500l-5 5\"/><path class=\"si\" d=\"M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400\"/></svg><span class=\"no\">Activar sonido</span><span class=\"si\">Con sonido</span></button>\n" +
  "<section id=\"inicio\">\n" +
  "  <h1 id=\"iT\">Los Cármenes a vista de dron</h1>\n" +
  "  <p id=\"iP\">Vuela por el Nuevo Los Cármenes, míralo ampliado o móntalo a tu manera, pieza a pieza.</p>\n" +
  "  <div class=\"b\"><button id=\"bRec\" hidden>Hoy, derbi: mira el recibimiento</button><button id=\"despegar\" disabled>Construyendo el estadio…</button><button id=\"crear0\" class=\"s\" disabled>Monta el tuyo</button><a class=\"duelo s\" href=\"/duelo\" hidden>Vota el mejor</a></div>\n" +
  "  <small>Recreación 3D no oficial, hecha con planos abiertos, fotos aéreas y los renders del proyecto. No es una copia exacta.</small>\n" +
  "</section>\n" +
  "\n" +
  "<div id=\"hud\">\n" +
  "  <div id=\"arriba\">\n" +
  "    <button id=\"mMenu\" aria-expanded=\"false\" aria-controls=\"menu\"><svg viewBox=\"0 0 20 20\" width=\"18\" height=\"18\" aria-hidden=\"true\"><path d=\"M2 5h16M2 10h16M2 15h16\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>Vista</button>\n" +
  "    <button id=\"crear\">Monta el tuyo</button>\n" +
  "    <button id=\"goles\">Goles</button>\n" +
  "    <div id=\"tele\"><span id=\"tAlt\">0 m</span><span id=\"tVel\">0 km/h</span></div>\n" +
  "    <div id=\"menu\" hidden>\n" +
  "      <div id=\"mEst\"><b>Estadio</b><div class=\"grupo\" id=\"gEst\" role=\"group\" aria-label=\"Versión del estadio\"><button id=\"hoy\" aria-pressed=\"true\">Hoy</button><button id=\"amp\" aria-pressed=\"false\">Ampliado</button><button id=\"mioB\" aria-pressed=\"false\">El mío</button></div></div>\n" +
  "      <div><b>Luz</b><div class=\"grupo\" role=\"group\" aria-label=\"Luz\"><button data-luz=\"dia\" aria-pressed=\"true\">Día</button><button data-luz=\"tarde\" aria-pressed=\"false\">Tarde</button><button data-luz=\"noche\" aria-pressed=\"false\">Noche</button></div></div>\n" +
  "      <button id=\"publico\" aria-pressed=\"false\">Público en las gradas</button>\n" +
  "      <button class=\"ent\" hidden>Entrar con Google</button>\n" +
  "      <button id=\"mRec\" hidden>Recibimiento de hoy</button>\n" +
  "      <a class=\"duelo\" href=\"/duelo\" hidden>Duelo de estadios: vota</a>\n" +
  "      <button id=\"info\">Datos y fuentes</button>\n" +
  "    </div>\n" +
  "  </div>\n" +
  "  <div id=\"giro\" role=\"status\" hidden><svg viewBox=\"0 0 24 24\" width=\"28\" height=\"28\" fill=\"none\" stroke=\"#ffd23f\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><rect x=\"7\" y=\"2.5\" width=\"10\" height=\"19\" rx=\"2\"/><path d=\"M11 18.500h2\"/></svg><span>Gira el móvil, se ve mejor<small>¿No gira? Quita el bloqueo de rotación.</small></span><button aria-label=\"Cerrar aviso\">×</button></div>\n" +
  "  <div id=\"ficha\" aria-live=\"polite\"><h2 id=\"fT\"></h2><p id=\"fP\"></p></div>\n" +
  "  <div id=\"teclas\" hidden><span class=\"rat\"><b>Arrastra</b> para moverte, <b>rueda</b> para acercarte, <b>botón derecho</b> para girar e inclinar.</span><span class=\"tac\"><b>Un dedo</b> mueve. <b>Dos dedos</b> acercan, giran e inclinan.</span></div>\n" +
  "  <div id=\"nav\" role=\"group\" aria-label=\"Controles del mapa\">\n" +
  "    <button id=\"norte\" aria-label=\"Poner el norte arriba\" title=\"Norte arriba\"><svg viewBox=\"0 0 26 26\" aria-hidden=\"true\"><path d=\"M13 2l5 11H8z\" fill=\"#c4122f\"/><path d=\"M13 24l5-11H8z\" fill=\"#b9adb0\"/></svg></button>\n" +
  "    <button id=\"v3\" aria-label=\"Cambiar entre vista desde arriba e inclinada\">2D</button>\n" +
  "    <div class=\"j\"><button id=\"mas\" aria-label=\"Acercar\">+</button><button id=\"menos\" aria-label=\"Alejar\">−</button></div>\n" +
  "  </div>\n" +
  "  <div id=\"abajo\">\n" +
  "    <button id=\"play\">Pausa</button>\n" +
  "    <div id=\"paradas\" role=\"group\" aria-label=\"Paradas del recorrido\"></div>\n" +
  "    <button id=\"modo\">Explorar</button>\n" +
  "  </div>\n" +
  "</div>\n" +
  "\n" +
  "<section id=\"ed\" hidden aria-label=\"Editor del estadio\">\n" +
  "  <header><h2>Monta tu estadio</h2><button id=\"des\" disabled>Deshacer</button><button id=\"reh\" disabled>Rehacer</button><button id=\"azar\">Al azar</button><button id=\"rest\">Restablecer</button></header>\n" +
  "  <div id=\"eTabs\" role=\"tablist\"></div>\n" +
  "  <div id=\"eC\"></div>\n" +
  "  <div id=\"av\" role=\"status\" hidden></div>\n" +
  "  <footer><span id=\"eAf\"></span><button id=\"listo\">Volar</button><button id=\"comp\">Compartir</button></footer>\n" +
  "</section>\n" +
  "<section id=\"gol\" hidden aria-label=\"Goles recreados\">\n" +
  "  <div class=\"gc\"><select id=\"gL\" aria-label=\"Elige un gol\"></select><button id=\"gX\">Salir</button></div>\n" +
  "  <h2 id=\"gT\"></h2><b id=\"gF\"></b><p id=\"gH\"></p>\n" +
  "  <div class=\"gb\"><button id=\"gR\">Pausa</button><button id=\"gS\" aria-pressed=\"false\">Cámara lenta</button><button id=\"gN\">Siguiente</button></div>\n" +
  "  <div class=\"gb\" id=\"gC\" role=\"group\" aria-label=\"Cámara\"><button data-cam=\"tv\">Tele</button><button data-cam=\"red\">Tras la red</button><button data-cam=\"dron\">Dron</button></div>\n" +
  "  <small>Recreación aproximada a partir de crónicas. La colocación de los demás, las equipaciones y la portería son orientativas. <span id=\"gU\"></span></small>\n" +
  "</section>\n" +
  "<div id=\"gNom\" aria-hidden=\"true\"></div>\n" +
  "<dialog id=\"dCafe\" aria-labelledby=\"cafT\"><div class=\"x\"><button id=\"cafX\">Cerrar</button></div><div class=\"c\">\n" +
  "  <h2 id=\"cafT\">¿Te ha gustado?</h2>\n" +
  "  <p>Esta web es gratis y sin publicidad. La hago yo solo, en mis ratos libres.</p>\n" +
  "  <p>Si quieres que siga creciendo, puedes dejarme una propina, como si me invitaras a un café. Se paga con tarjeta en Buy Me a Coffee, una web para apoyar proyectos como este.</p>\n" +
  "  <div class=\"b\"><a class=\"cafe\" hidden target=\"_blank\" rel=\"noopener\">Dejar una propina</a><button id=\"cafN\">Ahora no</button></div>\n" +
  "</div></dialog>\n" +
  "<dialog id=\"dCom\" aria-labelledby=\"cT\"><div class=\"x\"><button id=\"cCer\">Cerrar</button></div><div class=\"c\">\n" +
  "  <h2 id=\"cT\">Comparte tu estadio</h2>\n" +
  "  <img id=\"cF\" alt=\"Vista aérea de tu estadio\">\n" +
  "  <label>El diseño va dentro del enlace<input id=\"cU\" readonly></label>\n" +
  "  <div class=\"b\"><button id=\"cC\">Copiar enlace</button><a id=\"cW\" target=\"_blank\" rel=\"noopener\">WhatsApp</a><a id=\"cX\" target=\"_blank\" rel=\"noopener\">X</a><button id=\"gFoto\">Guardar foto</button><button id=\"gMas\" hidden>Más…</button></div>\n" +
  "  <div id=\"alDuelo\" hidden><button id=\"bDuelo\">Presentarlo al duelo</button><p id=\"tDuelo\">La gente vota entre dos estadios y hay una clasificación. El tuyo sale sin nombre ni textos.</p></div>\n" +
  "</div></dialog>\n" +
  "\n" +
  "<dialog id=\"dEnt\" aria-labelledby=\"enT\"><div class=\"x\"><button id=\"entX\">Cerrar</button></div><div class=\"c\">\n" +
  "  <h2 id=\"enT\">Tu cuenta</h2>\n" +
  "  <div id=\"entNo\"><p>Entra y tendrás tus diseños en el móvil y en el ordenador. Lo que ya has hecho aquí se guarda también.</p><div id=\"gBtn\"></div><p id=\"entA\" role=\"status\"></p><small>Solo guardamos tu nombre, tu correo y tus diseños. <a href=\"/privacidad\" target=\"_blank\">Privacidad</a></small></div>\n" +
  "  <div id=\"entSi\" hidden><p><b id=\"entN\"></b></p><p id=\"entE\" role=\"status\"></p><div class=\"b\"><button id=\"entS\">Salir</button><button id=\"entB\">Borrar mi cuenta</button></div></div>\n" +
  "</div></dialog>\n" +
  "\n" +
  "<dialog id=\"dlg\" aria-labelledby=\"dT\"><div class=\"x\"><button id=\"cerrar\">Cerrar</button></div><div class=\"c\">\n" +
  "  <h2 id=\"dT\">Qué es fiel y qué es aproximado</h2>\n" +
  "  <h3>Datos oficiales</h3>\n" +
  "  <ul>\n" +
  "    <li>Inauguración el 16 de mayo de 1995, 19.336 localidades y campo de 105 × 68 m: <a href=\"https://www.granadacf.es/noticias/una-nueva-casa-para-los-nuevos-tiempos\">Granada CF</a>.</li>\n" +
  "    <li>Las esquinas supletorias añaden 2.328 butacas, hasta 21.664: <a href=\"https://www.granadaenjuego.com/Granada-CF/el-granada-cf-comienza-la-instalacion-de-las-gradas-supletorias\">Granada en Juego, 2024</a>. Otros medios dan cifras algo distintas.</li>\n" +
  "    <li>Arco, cuarto anillo y ampliación por fases, hasta cerca de 30.000 espectadores: <a href=\"https://www.granadacf.es/noticias/el-granada-cf-presenta-el-proyecto-de-ampliacion-del-estadio-nuevo-los-carmenes\">Granada CF, marzo de 2026</a>.</li>\n" +
  "    <li>Plazas de cada fase, hasta 30.610 con zonas de hospitalidad: <a href=\"https://www.ahoragranada.com/noticias/el-granada-cf-dice-que-ampliara-el-estadio-a-30-610-espectadores-con-un-cuarto-anillo-pero-lo-fia-a-la-concesion/\">Ahora Granada</a>.</li>\n" +
  "    <li>Situación y altitud de las cumbres de Sierra Nevada: <a href=\"https://mapadeespana.com/montanas/sierra-nevada/\">Mapa de España</a>.</li>\n" +
  "  </ul>\n" +
  "  <h3>Sale de datos o fotos</h3>\n" +
  "  <ul>\n" +
  "    <li>Medida exacta del campo en el modelo (105,56 × 68 m) y palcos entre el primer y el segundo nivel de grada: <a href=\"https://www.wsp.com/es-es/proyectos/nuevo-estadio-los-carmenes\">WSP, autora de la estructura</a>.</li>\n" +
  "    <li>Longitud y fondo de cada grada, esquinas, cubierta, entrada principal, puertas, quioscos y rótulo «1931» del Fondo Sur: medidos sobre la ortofoto <a href=\"https://pnoa.ign.es/\">PNOA, © Instituto Geográfico Nacional</a>, y contrastados con Google Maps.</li>\n" +
  "    <li>Desnivel del terreno, soportal y entrada de Tribuna, puertas 2 y 3, escalinata noreste, taquillas, muros y marquesina sureste: observados en Google Street View, con imágenes de 2016 a 2026.</li>\n" +
  "    <li>Calles, metro y Palacio de Deportes: <a href=\"https://www.openstreetmap.org/#map=18/37.15300/-3.59580\">© colaboradores de OpenStreetMap</a>.</li>\n" +
  "    <li>Tres anillos de 12, 6 y 9 filas: <a href=\"https://stadiumdb.com/stadiums/esp/estadio_nuevo_los_carmenes\">StadiumDB</a>.</li>\n" +
  "    <li>Cubierta de Tribuna, esquinas abiertas, anillo perimetral, rótulo de Preferencia y focos ovalados: fotos aéreas y de interior de <a href=\"https://espanaestadios.com/2018/08/16/granada-estadio-nuevo-de-los-carmenes/\">Estadios de España</a>.</li>\n" +
  "    <li>Puntales en V, chapa del techo, cabina central y forma de los focos: fotos de cada grada en <a href=\"https://footballtripper.com/spain/granada-stadium/\">Football Tripper</a>.</li>\n" +
  "    <li>Hormigón envejecido del anillo, ventanas en rombo y bastidor rojo del marcador: foto de diciembre de 2026 en <a href=\"https://www.granadaenjuego.com/granada-cf/ya-se-esta-trabajando-en-el-estadio-ha-confirmado-beristain\">Granada en Juego</a>.</li>\n" +
  "    <li>Césped artificial en el perímetro, y túnel y áreas técnicas en rojo: <a href=\"https://www.granadacf.es/noticias/el-granada-cf-emprende-las-primeras-mejoras-en-los-carmenes-de-cara-a-la-temporada\">Granada CF</a>.</li>\n" +
  "    <li>Puertas 6 y 7, arco, cuarto anillo y fachada de triángulos: imágenes del club en <a href=\"https://www.granadadigital.es/reforma-los-carmenes-arco-estadio/\">GranadaDigital</a>.</li>\n" +
  "  </ul>\n" +
  "  <h3>Es una estimación mía</h3>\n" +
  "  <ul>\n" +
  "    <li>Las alturas y la pendiente de las gradas, y el desnivel exacto de las calles. No hay planos publicados con cotas; están deducidos de las fotos, con uno o dos metros de margen.</li>\n" +
  "    <li>El montaje interior de las gradas supletorias. Las butacas azules y las lonas rojas salen de una <a href=\"https://www.ahoragranada.com/noticias/el-granada-cf-preve-iniciar-las-obras-de-las-esquinas-cuando-concluya-la-temporada/\">foto de Ahora Granada, diciembre de 2026</a>.</li>\n" +
  "    <li>El dibujo exacto de los triángulos de la fachada nueva y el cuarto anillo de Tribuna.</li>\n" +
  "    <li>Los edificios lejanos, que son decorado, y las laderas de Sierra Nevada. Las cumbres están en su dirección real, con la altura un 30 % exagerada.</li>\n" +
  "  </ul>\n" +
  "  <h3>No está modelado</h3>\n" +
  "  <ul><li>Vestuarios, sala de prensa y palcos por dentro. No encontré material suficiente y he preferido no inventarlos.</li></ul>\n" +
  "  <h3>Sobre la ampliación</h3>\n" +
  "  <ul>\n" +
  "    <li>El contador del editor usa esas cifras, pieza a pieza. No incluye palcos. El reparto entre fondos y esquinas de Tribuna es una estimación.</li>\n" +
  "    <li>Calendario de las esquinas: <a href=\"https://www.101tv.es/granadacf/la-reforma-de-las-cuatro-esquinas-de-los-carmenes-comenzara-tras-finalizar-la-temporada/\">101TV, diciembre de 2026</a>.</li>\n" +
  "    <li>Es un proyecto y puede cambiar. Los renders del club no incluyen una cubierta completa.</li>\n" +
  "  </ul>\n" +
  "  <p>Página de un aficionado, sin relación con el Granada CF ni con el Ayuntamiento de Granada.</p>\n" +
  "</div></dialog>";
