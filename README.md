# 💌 Aniversario — página regalo + generador de enlaces

Una página de aniversario con scroll narrativo (sobre → contador en vivo → carta →
polaroids → timeline → confeti) **y** un generador público (`crear.html`) para que
cualquier persona cree su propia versión y la comparta con un solo enlace.

Sin librerías, sin servidor, sin base de datos. HTML, CSS y JS puros.

## Cómo probarla

Doble clic en `index.html`. Funciona directamente (las fotos de ejemplo y las
fuentes necesitan internet).

## Dos modos de uso

### Modo 1 — Tu versión personal (editando archivos)

1. Abre `js/config.js`: **todo lo personalizable está ahí** (nombre, fecha, carta,
   fotos, hitos, tema, música).
2. Pon tus fotos en `img/fotos/` (1.jpg, 2.jpg...) y apunta los `src` a ellas.
   Comprímelas antes a ~150 KB en [squoosh.app](https://squoosh.app) o el sitio
   tardará en móvil.
3. Música (3 opciones en `config.js`):
   - `spotify`: pega el enlace de la canción (legal y gratis, usa el reproductor oficial).
   - `musica: "magica"` (por defecto): melodía suave **original generada en el
     navegador** con Web Audio — sin archivos, sin peso, sin copyright.
   - `musica: "audio/cancion.mp3"`: solo si tienes derechos sobre el archivo —
     subir un MP3 comercial a un repo público es infracción de copyright y
     GitHub puede recibir un DMCA.

### Modo 2 — Público: cualquiera crea la suya y comparte el enlace

Abre `crear.html`. La persona rellena el formulario, pega los enlaces de sus fotos
y pulsa **Generar mi enlace**. El resultado es un enlace tipo:

```
https://tu-usuario.github.io/aniversario/#eyJub21icmUiOiJBbmEiLC...
```

**Cómo funciona:** toda la configuración (textos, fechas, enlaces de fotos, tema,
canción) se codifica en Base64 y viaja dentro del propio enlace (`#hash`).
`index.html` la lee al abrir y la aplica. No hay servidor ni registro: el enlace
*es* la página.

**Las fotos** no pueden viajar dentro del enlace (pesarían demasiado), así que se
suben gratis a [postimages.org](https://postimages.org) (sin cuenta) o
[imgbb.com](https://imgbb.com) y se pega el *enlace directo*. El formulario lo
explica con instrucciones.

Límites honestos de este enfoque:

- El enlace es largo (normalmente 1–3 mil caracteres). WhatsApp, Telegram y el
  navegador lo aceptan sin problema; el generador avisa si supera los 7000.
- La preview de WhatsApp (og:image) es la misma para todos los enlaces, porque
  WhatsApp no ejecuta JavaScript.
- Las fotos dependen del hosting externo: si se borran allí, dejan de verse.

## Publicar en GitHub Pages

1. Sube todo el contenido de esta carpeta al repo.
2. En el repo: **Settings → Pages → Branch: `main`, carpeta `/ (root)` → Save**.
3. En unos minutos estará en `https://deymer6.github.io/aniversario/`
   (las metas `og:url` y `og:image` de `index.html` ya apuntan ahí).

El archivo `.nojekyll` ya está incluido para que Pages no ignore ninguna carpeta.

## Estructura

```
aniversario/
├── index.html          ← la página regalo
├── crear.html          ← el generador público de enlaces
├── css/
│   ├── reset.css
│   ├── variables.css   ← paleta y tipografías (temas: rosa | dorado | noche)
│   ├── style.css
│   └── crear.css
├── js/
│   ├── config.js       ← lo único que editas en el modo personal
│   ├── codec.js        ← codifica la config dentro del enlace
│   ├── contador.js
│   ├── main.js
│   └── crear.js
├── img/
│   ├── fotos/          ← tus fotos (modo personal)
│   └── og-image.jpg    ← preview al compartir (reemplázala por una tuya si quieres)
├── audio/              ← solo música con derechos propios
├── .nojekyll
└── README.md
```

## Detalles técnicos

- El audio/reproductor arranca en el clic del sobre (los navegadores bloquean el
  autoplay antes de una interacción).
- Apariciones al scroll con `IntersectionObserver`, sin librerías.
- `prefers-reduced-motion: reduce` desactiva animaciones, confeti y máquina de
  escribir (el texto aparece completo).
- Todo el contenido del enlace se inserta con `textContent`, nunca como HTML,
  para que un enlace manipulado no pueda inyectar código.
- Temas con variables CSS: cambiar `data-tema` en `<body>` cambia toda la paleta.
