/* Lógica del generador: construye la configuración desde el formulario,
   la codifica en el enlace y guarda un borrador en localStorage. */

(function () {
  "use strict";

  const $ = sel => document.querySelector(sel);
  const CLAVE_BORRADOR = "aniversario-borrador";

  /* ---- Filas dinámicas: fotos ---- */
  function filaFoto(src = "", texto = "") {
    const fila = document.createElement("div");
    fila.className = "fila";

    const mini = document.createElement("img");
    mini.className = "mini";
    mini.alt = "";
    if (src) mini.src = src;

    const campos = document.createElement("div");
    campos.className = "campos";

    const inputSrc = document.createElement("input");
    inputSrc.type = "url";
    inputSrc.placeholder = "https://... (enlace directo de la foto)";
    inputSrc.value = src;
    inputSrc.className = "foto-src";
    inputSrc.addEventListener("change", () => {
      mini.src = inputSrc.value || "";
    });

    const inputTexto = document.createElement("input");
    inputTexto.type = "text";
    inputTexto.placeholder = "Pie de foto (ej: Primera cita)";
    inputTexto.value = texto;
    inputTexto.className = "foto-texto";

    campos.append(inputSrc, inputTexto);

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "btn-quitar";
    quitar.textContent = "✕";
    quitar.setAttribute("aria-label", "Quitar esta foto");
    quitar.addEventListener("click", () => {
      fila.remove();
      guardarBorrador();
    });

    fila.append(mini, campos, quitar);
    $("#fotos-lista").appendChild(fila);
  }

  /* ---- Filas dinámicas: hitos ---- */
  function filaHito(fecha = "", texto = "") {
    const fila = document.createElement("div");
    fila.className = "fila hito-fila";

    const inputFecha = document.createElement("input");
    inputFecha.type = "date";
    inputFecha.value = fecha;
    inputFecha.className = "hito-fecha";

    const inputTexto = document.createElement("input");
    inputTexto.type = "text";
    inputTexto.placeholder = "¿Qué pasó? (ej: Nos conocimos)";
    inputTexto.value = texto;
    inputTexto.className = "hito-texto";

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "btn-quitar";
    quitar.textContent = "✕";
    quitar.setAttribute("aria-label", "Quitar este hito");
    quitar.addEventListener("click", () => {
      fila.remove();
      guardarBorrador();
    });

    fila.append(inputFecha, inputTexto, quitar);
    $("#hitos-lista").appendChild(fila);
  }

  $("#btn-foto").addEventListener("click", () => filaFoto());
  $("#btn-hito").addEventListener("click", () => filaHito());

  /* ---- Leer el formulario como configuración ---- */
  function leerConfig() {
    return {
      nombre: $("#f-nombre").value.trim(),
      titulo: $("#f-titulo").value.trim() || "Nuestro aniversario",
      fechaInicio: $("#f-fecha").value,
      carta: $("#f-carta").value.split("\n").map(t => t.trim()).filter(Boolean),
      fotos: [...document.querySelectorAll("#fotos-lista .fila")]
        .map(f => ({
          src: f.querySelector(".foto-src").value.trim(),
          texto: f.querySelector(".foto-texto").value.trim()
        }))
        .filter(f => f.src),
      hitos: [...document.querySelectorAll("#hitos-lista .fila")]
        .map(h => ({
          fecha: h.querySelector(".hito-fecha").value,
          texto: h.querySelector(".hito-texto").value.trim()
        }))
        .filter(h => h.fecha && h.texto),
      tema: document.querySelector('input[name="tema"]:checked').value,
      spotify: $("#f-spotify").value.trim(),
      musica: $("#f-melodia").checked ? "magica" : "",
      final: $("#f-final").value.trim(),
      firma: $("#f-firma").value.trim()
    };
  }

  /* ---- Borrador en localStorage ---- */
  let timerGuardado;
  function guardarBorrador() {
    clearTimeout(timerGuardado);
    timerGuardado = setTimeout(() => {
      try {
        localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(leerConfig()));
      } catch (e) { /* almacenamiento lleno o bloqueado: no pasa nada */ }
    }, 400);
  }

  function restaurarBorrador() {
    let cfg = null;
    try {
      cfg = JSON.parse(localStorage.getItem(CLAVE_BORRADOR));
    } catch (e) { /* borrador corrupto: se ignora */ }

    if (cfg) {
      $("#f-nombre").value = cfg.nombre || "";
      $("#f-titulo").value = cfg.titulo || "";
      $("#f-fecha").value = cfg.fechaInicio || "";
      $("#f-carta").value = (cfg.carta || []).join("\n");
      $("#f-spotify").value = cfg.spotify || "";
      $("#f-melodia").checked = cfg.musica === undefined ? true : cfg.musica === "magica";
      $("#f-final").value = cfg.final || "";
      $("#f-firma").value = cfg.firma || "";
      const radio = document.querySelector(`input[name="tema"][value="${cfg.tema}"]`);
      if (radio) radio.checked = true;
      (cfg.fotos && cfg.fotos.length ? cfg.fotos : [{}]).forEach(f => filaFoto(f.src, f.texto));
      (cfg.hitos && cfg.hitos.length ? cfg.hitos : [{}]).forEach(h => filaHito(h.fecha, h.texto));
    } else {
      filaFoto();
      filaFoto();
      filaHito();
      filaHito();
    }
    aplicarTema();
  }

  /* ---- Tema en vivo mientras se edita ---- */
  function aplicarTema() {
    document.body.dataset.tema = document.querySelector('input[name="tema"]:checked').value;
  }

  document.querySelectorAll('input[name="tema"]').forEach(r =>
    r.addEventListener("change", aplicarTema)
  );

  $("#formulario").addEventListener("input", guardarBorrador);

  /* ---- Generar el enlace ---- */
  $("#formulario").addEventListener("submit", e => {
    e.preventDefault();

    const cfg = leerConfig();

    // Aviso si el enlace de Spotify no es de una canción
    $("#spotify-error").hidden = !(cfg.spotify && !Codec.spotifyId(cfg.spotify));

    // Enlace a index.html en la misma carpeta, con la config en el #hash
    let base = location.href.split("#")[0].replace(/crear\.html.*$/i, "");
    if (location.protocol === "file:") base += "index.html";
    const enlace = base + "#" + Codec.encode(cfg);

    $("#enlace").value = enlace;
    $("#btn-ver").href = enlace;
    $("#enlace-aviso").hidden = enlace.length < 7000;
    $("#resultado").hidden = false;
    $("#resultado").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ---- Copiar ---- */
  $("#btn-copiar").addEventListener("click", async () => {
    const campo = $("#enlace");
    try {
      await navigator.clipboard.writeText(campo.value);
    } catch (e) {
      campo.select();
      document.execCommand("copy");
    }
    const btn = $("#btn-copiar");
    btn.textContent = "¡Copiado!";
    setTimeout(() => (btn.textContent = "Copiar"), 1600);
  });

  /* ---- Empezar de cero ---- */
  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("¿Borrar todo lo escrito y empezar de cero?")) return;
    localStorage.removeItem(CLAVE_BORRADOR);
    location.reload();
  });

  restaurarBorrador();
})();
