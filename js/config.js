/* ⚙️ TODO LO PERSONALIZABLE ESTÁ AQUÍ.
   Esta configuración se usa cuando la página se abre SIN enlace generado.
   Los enlaces creados con crear.html llevan su propia configuración
   dentro del enlace y tienen prioridad sobre este archivo. */

const CONFIG = {
  // A quién va dedicada la página
  nombre: "Ana",

  // Fecha y hora exacta del inicio (para el contador en vivo)
  fechaInicio: "2024-03-15T20:30:00",

  titulo: "Nuestro primer año",

  // La carta: un párrafo por línea. Se escribe sola, letra a letra.
  carta: [
    "Hace un año no sabía que un mensaje cualquiera iba a cambiarlo todo.",
    "Hoy no me imagino un día sin tu risa, sin tus audios eternos, sin ese \"¿ya comiste?\" de todas las tardes.",
    "Gracias por este año. Que vengan muchos más."
  ],

  // Fotos: pon tus archivos en img/fotos/ (1.jpg, 2.jpg...) y cambia los src.
  // Mientras tanto, estos placeholders permiten ver el diseño funcionando.
  fotos: [
    { src: "https://picsum.photos/seed/amor1/400/500", texto: "Primera cita" },
    { src: "https://picsum.photos/seed/amor2/400/500", texto: "El viaje" },
    { src: "https://picsum.photos/seed/amor3/400/500", texto: "Tu cumpleaños" },
    { src: "https://picsum.photos/seed/amor4/400/500", texto: "Un domingo cualquiera" }
  ],

  // Hitos del año, en orden
  hitos: [
    { fecha: "2024-03-15", texto: "Nos conocimos" },
    { fecha: "2024-05-20", texto: "Primera cita de verdad" },
    { fecha: "2024-07-02", texto: "Primer viaje juntos" },
    { fecha: "2024-12-31", texto: "Nuestro primer Año Nuevo" }
  ],

  // Mensaje de cierre
  final: "Gracias por el mejor año de mi vida.",
  firma: "— Tu persona favorita",

  // Tema visual: "rosa" | "dorado" | "noche"
  tema: "rosa",

  // Música (elige UNA opción):
  // 1) Enlace de Spotify (legal y gratis): pega el enlace de la canción.
  //    Ej: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT"
  spotify: "",
  // 2) "magica" = melodía suave original generada en el navegador
  //    (sin archivos, sin copyright). Es la opción por defecto.
  // 3) O un archivo propio en audio/ (solo si tienes derechos sobre él).
  //    Ej: "audio/cancion.mp3"
  musica: "magica"
};
