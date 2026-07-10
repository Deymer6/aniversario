/* Ambiente de fondo: corazones que flotan hacia arriba (temas claros)
   y cielo de estrellas con corazones dorados (tema noche).
   Canvas puro, muy sutil, detrás del contenido. */

function iniciarAmbiente() {
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("ambiente");
  if (!canvas || reducido) return;

  const ctx = canvas.getContext("2d");
  let ancho = 0;
  let alto = 0;
  let piezas = [];

  const estilo = getComputedStyle(document.body);
  const primario = estilo.getPropertyValue("--primario").trim();
  const suave = estilo.getPropertyValue("--primario-suave").trim();
  const esNoche = document.body.dataset.tema === "noche";

  function redimensionar() {
    ancho = canvas.width = innerWidth;
    alto = canvas.height = innerHeight;
    sembrar();
  }

  function sembrar() {
    piezas = [];
    const nCorazones = Math.min(esNoche ? 10 : 18, Math.floor(ancho / 55));
    for (let i = 0; i < nCorazones; i++) {
      piezas.push({
        tipo: "corazon",
        x: Math.random() * ancho,
        y: Math.random() * alto,
        tam: 7 + Math.random() * 11,
        vel: 0.12 + Math.random() * 0.3,
        vaiven: 0.4 + Math.random() * 0.9,
        fase: Math.random() * Math.PI * 2,
        alfa: 0.06 + Math.random() * 0.12,
        color: Math.random() < 0.5 ? primario : suave
      });
    }
    if (esNoche) {
      const nEstrellas = Math.min(46, Math.floor(ancho / 26));
      for (let i = 0; i < nEstrellas; i++) {
        piezas.push({
          tipo: "estrella",
          x: Math.random() * ancho,
          y: Math.random() * alto,
          tam: 0.6 + Math.random() * 1.6,
          fase: Math.random() * Math.PI * 2,
          ritmo: 0.4 + Math.random() * 1.2
        });
      }
    }
  }

  // Un corazón dibujado como unión de dos círculos y un triángulo
  // (un solo path para que la transparencia quede uniforme).
  function trazarCorazon(x, y, s, giro) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(giro);
    ctx.beginPath();
    ctx.arc(-s * 0.32, -s * 0.22, s * 0.4, 0, Math.PI * 2);
    ctx.arc(s * 0.32, -s * 0.22, s * 0.4, 0, Math.PI * 2);
    ctx.moveTo(-s * 0.68, -s * 0.06);
    ctx.lineTo(0, s * 0.72);
    ctx.lineTo(s * 0.68, -s * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  let anterior = performance.now();

  function fotograma(ahora) {
    const dt = Math.min(50, ahora - anterior);
    anterior = ahora;
    ctx.clearRect(0, 0, ancho, alto);

    for (const p of piezas) {
      if (p.tipo === "corazon") {
        p.y -= p.vel * dt * 0.06;
        p.fase += dt * 0.0012;
        const bamboleo = Math.sin(p.fase) * p.vaiven;
        if (p.y < -24) {
          p.y = alto + 24;
          p.x = Math.random() * ancho;
        }
        ctx.globalAlpha = p.alfa;
        ctx.fillStyle = p.color;
        trazarCorazon(p.x + bamboleo * 14, p.y, p.tam, bamboleo * 0.25);
      } else {
        p.fase += dt * 0.001 * p.ritmo;
        ctx.globalAlpha = 0.25 + Math.abs(Math.sin(p.fase)) * 0.55;
        ctx.fillStyle = "#efe6d2";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    idAnim = requestAnimationFrame(fotograma);
  }

  let idAnim = null;

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(idAnim);
    } else {
      anterior = performance.now();
      idAnim = requestAnimationFrame(fotograma);
    }
  });

  addEventListener("resize", redimensionar);
  redimensionar();
  idAnim = requestAnimationFrame(fotograma);
}
