/* Contador en vivo: días, horas, minutos y segundos desde fechaInicio */

function iniciarContador(fechaInicio) {
  const inicio = new Date(fechaInicio).getTime();
  const el = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, "0");

  function tick() {
    const seg = Math.max(0, Math.floor((Date.now() - inicio) / 1000));
    el("dias").textContent = Math.floor(seg / 86400);
    el("horas").textContent = pad(Math.floor(seg / 3600) % 24);
    el("minutos").textContent = pad(Math.floor(seg / 60) % 60);
    el("segundos").textContent = pad(seg % 60);
  }

  tick();
  setInterval(tick, 1000);
}
