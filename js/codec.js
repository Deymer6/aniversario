/* Codifica/decodifica la configuración dentro del propio enlace (#hash).
   Así cualquier persona puede crear su versión en crear.html y compartir
   un enlace que funciona sin servidor ni base de datos: todo viaja en la URL. */

const Codec = {
  // objeto → base64 seguro para URL
  encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },

  // base64 de URL → objeto (lanza error si el enlace está corrupto)
  decode(str) {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  },

  // Extrae el ID de un enlace de Spotify (track). Devuelve "" si no lo es.
  spotifyId(url) {
    const m = /track[/:]([A-Za-z0-9]{10,})/.exec(url || "");
    return m ? m[1] : "";
  }
};
