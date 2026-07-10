(function () {
  "use strict";

  const $ = sel => document.querySelector(sel);
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // La historia empieza siempre en el sobre: sin esto, al recargar a mitad
  // de página el navegador restaura el scroll con el candado puesto.
  // Chrome restaura de forma asíncrona, así que se refuerza tras "load".
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function alSobre() {
    if (document.body.classList.contains("no-scroll")) scrollTo(0, 0);
  }
  alSobre();
  addEventListener("load", () => {
    alSobre();
    setTimeout(alSobre, 120);
  });

  /* ---- Configuración: el enlace compartido tiene prioridad sobre config.js ---- */
  let cfg = CONFIG;
  if (location.hash.length > 1) {
    try {
      cfg = Object.assign({}, CONFIG, Codec.decode(location.hash.slice(1)));
    } catch (e) {
      console.warn("Enlace inválido; se usa la configuración local.", e);
    }
  }

  document.body.dataset.tema = cfg.tema || "rosa";
  document.title = (cfg.titulo || "Nuestro aniversario") + " ❤";
  if (typeof iniciarAmbiente === "function") iniciarAmbiente();

  /* ---- Fechas en español ---- */
  function fechaLarga(str) {
    const d = new Date(str.length <= 10 ? str + "T12:00:00" : str);
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---- Rellenar contenido (siempre con textContent: nunca HTML de terceros) ---- */
  $("#portada-nombre").textContent = "Para " + (cfg.nombre || "ti");
  $("#titulo").textContent = cfg.titulo || "Nuestro aniversario";
  $("#desde").textContent = "desde el " + fechaLarga(cfg.fechaInicio);
  iniciarContador(cfg.fechaInicio);

  // Si hoy es el aniversario exacto, celebración extra
  const hoy = new Date();
  const inicio = new Date(cfg.fechaInicio);
  if (hoy.getDate() === inicio.getDate() && hoy.getMonth() === inicio.getMonth() && hoy > inicio) {
    const feliz = document.createElement("p");
    feliz.className = "feliz";
    feliz.textContent = "🎉 ¡Hoy es el día! Feliz aniversario 🎉";
    $("#contador").appendChild(feliz);
  }

  const carta = Array.isArray(cfg.carta) ? cfg.carta.filter(Boolean) : [];
  if (!carta.length) $("#carta").hidden = true;

  const fotos = Array.isArray(cfg.fotos) ? cfg.fotos.filter(f => f && f.src) : [];
  if (fotos.length) {
    const cont = $("#polaroids");
    fotos.forEach((f, i) => {
      const fig = document.createElement("figure");
      fig.className = "polaroid";
      fig.style.setProperty("--i", i);
      const img = new Image();
      img.src = f.src;
      img.alt = f.texto || "Un recuerdo nuestro";
      img.loading = "lazy";
      const cap = document.createElement("figcaption");
      cap.textContent = f.texto || "";
      fig.append(img, cap);
      cont.appendChild(fig);
    });
  } else {
    $("#galeria").hidden = true;
  }

  const hitos = Array.isArray(cfg.hitos) ? cfg.hitos.filter(h => h && h.fecha && h.texto) : [];
  if (hitos.length) {
    const lista = $("#hitos");
    hitos.forEach((h, i) => {
      const li = document.createElement("li");
      li.className = "hito";
      li.style.setProperty("--i", i);
      const fecha = document.createElement("span");
      fecha.className = "hito-fecha";
      fecha.textContent = fechaLarga(h.fecha);
      const texto = document.createElement("p");
      texto.className = "hito-texto";
      texto.textContent = h.texto;
      li.append(fecha, texto);
      lista.appendChild(li);
    });
  } else {
    $("#timeline").hidden = true;
  }

  $("#final-mensaje").textContent = cfg.final || "Te quiero.";
  $("#final-firma").textContent = cfg.firma || "";

  /* ---- Abrir el sobre: desbloquea el scroll y arranca la música ---- */
  const sobre = $("#sobre");

  function abrir() {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    iniciarMusica();
    setTimeout(() => {
      document.body.classList.add("abierto");
      document.body.classList.remove("no-scroll");
      $("#contador").scrollIntoView({ behavior: reducido ? "auto" : "smooth" });
    }, reducido ? 0 : 1300);
  }

  sobre.addEventListener("click", abrir);
  sobre.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrir();
    }
  });

  /* ---- Música ----
     Prioridad: Spotify (reproductor oficial, legal) → melodía generada
     en el navegador ("magica", sin archivos ni copyright) → mp3 propio.
     Se inicia dentro del gesto del usuario porque los navegadores
     bloquean el audio automático antes de cualquier interacción. */
  function botonMusica(alPulsar) {
    const btn = document.createElement("button");
    btn.className = "btn-musica";
    btn.textContent = "♪";
    btn.setAttribute("aria-label", "Pausar o reanudar la música");
    btn.addEventListener("click", () => {
      btn.classList.toggle("pausado", !alPulsar());
    });
    $("#reproductor").appendChild(btn);
    return btn;
  }

  function iniciarMusica() {
    const cont = $("#reproductor");
    const id = Codec.spotifyId(cfg.spotify);
    if (id) {
      const ifr = document.createElement("iframe");
      ifr.src = "https://open.spotify.com/embed/track/" + id;
      ifr.allow = "encrypted-media";
      ifr.loading = "lazy";
      ifr.title = "Nuestra canción";
      cont.appendChild(ifr);
    } else if (cfg.musica === "magica") {
      MusicaMagica.iniciar();
      botonMusica(() => MusicaMagica.alternar());
    } else if (cfg.musica) {
      const audio = new Audio(cfg.musica);
      audio.loop = true;
      const btn = botonMusica(() => {
        if (audio.paused) {
          audio.play();
          return true;
        }
        audio.pause();
        return false;
      });
      audio.play().catch(() => btn.classList.add("pausado"));
    }
  }

  /* ---- Apariciones al hacer scroll ---- */
  let cartaEscrita = false;
  const observador = new IntersectionObserver(entradas => {
    for (const en of entradas) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("visible");
      if (en.target.id === "carta" && !cartaEscrita) {
        cartaEscrita = true;
        escribirCarta();
      }
      if (en.target.id === "final") lanzarConfeti();
      observador.unobserve(en.target);
    }
  }, { threshold: 0.2 });

  document.querySelectorAll(".revelar").forEach(s => observador.observe(s));

  /* ---- Máquina de escribir, párrafo a párrafo ---- */
  function escribirCarta() {
    const cont = $("#carta-texto");
    if (reducido) {
      carta.forEach(t => {
        const p = document.createElement("p");
        p.textContent = t;
        cont.appendChild(p);
      });
      return;
    }
    let i = 0;
    (function siguiente() {
      if (i >= carta.length) return;
      const texto = carta[i++];
      const p = document.createElement("p");
      p.className = "escribiendo";
      cont.appendChild(p);
      let n = 0;
      const timer = setInterval(() => {
        p.textContent = texto.slice(0, ++n);
        if (n >= texto.length) {
          clearInterval(timer);
          p.classList.remove("escribiendo");
          setTimeout(siguiente, 550);
        }
      }, 34);
    })();
  }

  /* ---- Confeti en canvas, sin librerías ---- */
  function lanzarConfeti() {
    if (reducido) return;
    const canvas = $("#confeti");
    const ctx = canvas.getContext("2d");
    canvas.width = innerWidth;
    canvas.height = innerHeight;

    const estilo = getComputedStyle(document.body);
    const colores = [
      estilo.getPropertyValue("--primario").trim(),
      estilo.getPropertyValue("--primario-suave").trim(),
      estilo.getPropertyValue("--primario-oscuro").trim(),
      "#ffffff"
    ];

    const piezas = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.6,
      w: 6 + Math.random() * 6,
      h: 9 + Math.random() * 8,
      vx: -1.4 + Math.random() * 2.8,
      vy: 2 + Math.random() * 3,
      rot: Math.random() * Math.PI,
      vr: -0.1 + Math.random() * 0.2,
      color: colores[Math.floor(Math.random() * colores.length)]
    }));

    (function fotograma() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let quedan = false;
      for (const p of piezas) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y < canvas.height + 20) quedan = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (quedan) requestAnimationFrame(fotograma);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
  }
})();
