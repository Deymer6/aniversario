/* Melodía suave generada en el navegador con Web Audio.
   Es música original creada por código: sin archivos, sin copyright, sin peso.
   Suena a caja de música: arpegios lentos sobre acordes cálidos, con eco. */

const MusicaMagica = (() => {
  let ctx = null;
  let master = null;
  let timer = null;
  let tProxima = 0;
  let barra = 0;

  const DUR_ACORDE = 3.9;          // segundos por acorde
  const PASO = DUR_ACORDE / 8;     // una nota del arpegio por paso

  // Progresión cálida: Cmaj7 → Am7 → Fmaj7 → Gsus. Frecuencias en Hz.
  const ACORDES = [
    [261.63, 329.63, 392.00, 493.88],
    [220.00, 261.63, 329.63, 392.00],
    [174.61, 220.00, 261.63, 329.63],
    [196.00, 261.63, 293.66, 392.00]
  ];

  function crearContexto() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;

    // eco suave para que suene amplio y soñador
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.42;
    const retro = ctx.createGain();
    retro.gain.value = 0.3;
    const mezclaEco = ctx.createGain();
    mezclaEco.gain.value = 0.28;

    master.connect(ctx.destination);
    master.connect(delay);
    delay.connect(retro);
    retro.connect(delay);
    delay.connect(mezclaEco);
    mezclaEco.connect(ctx.destination);
  }

  // Una nota tipo caja de música: ataque corto, cola larga.
  function nota(freq, t, dur, pico, tipo) {
    const osc = ctx.createOscillator();
    const gan = ctx.createGain();
    osc.type = tipo;
    osc.frequency.value = freq;
    gan.gain.setValueAtTime(0.0001, t);
    gan.gain.linearRampToValueAtTime(pico, t + 0.035);
    gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gan);
    gan.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  // Colchón grave: dos ondas suaves sosteniendo el acorde.
  function colchon(freq, t, dur) {
    const osc = ctx.createOscillator();
    const gan = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gan.gain.setValueAtTime(0.0001, t);
    gan.gain.linearRampToValueAtTime(0.045, t + 1.3);
    gan.gain.setValueAtTime(0.045, t + dur - 1.1);
    gan.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(gan);
    gan.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  function programarBarra() {
    const acorde = ACORDES[barra % ACORDES.length];
    const t0 = tProxima;

    colchon(acorde[0] / 2, t0, DUR_ACORDE + 0.4);
    colchon(acorde[2] / 2, t0, DUR_ACORDE + 0.4);

    for (let i = 0; i < 8; i++) {
      const f = acorde[Math.floor(Math.random() * acorde.length)] *
                (Math.random() < 0.28 ? 2 : 1);
      nota(f, t0 + i * PASO + Math.random() * 0.02, 1.7, 0.15, "sine");
    }

    // campanita alta ocasional
    if (Math.random() < 0.5) {
      const f = acorde[1 + Math.floor(Math.random() * 2)] * 2;
      nota(f, t0 + PASO * (2 + Math.floor(Math.random() * 4)), 2.4, 0.06, "triangle");
    }

    tProxima += DUR_ACORDE;
    barra++;
  }

  return {
    // Llamar SIEMPRE desde un gesto del usuario (el navegador lo exige).
    iniciar() {
      if (!ctx) {
        crearContexto();
        tProxima = ctx.currentTime + 0.1;
        // planifica con antelación para sobrevivir pestañas en segundo plano
        timer = setInterval(() => {
          while (tProxima < ctx.currentTime + 2.5) programarBarra();
        }, 400);
        programarBarra();
      }
      if (ctx.state === "suspended") ctx.resume();
      return true;
    },

    // Pausa/reanuda. Devuelve true si queda sonando.
    alternar() {
      if (!ctx) return this.iniciar();
      if (ctx.state === "running") {
        ctx.suspend();
        return false;
      }
      ctx.resume();
      return true;
    }
  };
})();
