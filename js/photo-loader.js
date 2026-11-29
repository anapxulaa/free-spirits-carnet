/* Convierte cualquier archivo que entregue la galería en una imagen lista
   para el carnet. Es la parte que más fallaba, así que la lógica es:

   1. Rechazar sólo lo que claramente NO es foto (video, PDF, texto…).
      Antes se rechazaba todo lo que no tuviera tipo MIME image/* ni
      extensión conocida, y algunas galerías de Android entregan
      «application/octet-stream» sin extensión: la foto era válida y
      la página decía que no lo era.
   2. Intentar abrirla de forma nativa. Safari en iPhone abre HEIC sin
      ayuda y casi siempre lo convierte a JPG al elegirla, así que esto
      resuelve la gran mayoría de los casos al instante.
   3. Sólo si falla Y la firma del archivo dice HEIC, descargar heic2any
      (≈1 MB) bajo demanda y convertir. Antes se cargaba siempre, en el
      <head>, bloqueando la página aunque nadie lo necesitara.
   4. Reducir fotos enormes a 2400 px por lado, conservando la
      transparencia de los PNG (antes se pasaban a JPG y el fondo
      transparente salía negro).
*/
(function (FS) {
  "use strict";
  const { loadScript } = FS;
  const MAX_DIM = 2400;
  const HEIC_CDNS = [
    "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js",
    "https://unpkg.com/heic2any@0.0.4/dist/heic2any.min.js"
  ];

  class PhotoError extends Error {
    constructor(code) { super(code); this.code = code; }
  }

  const PHOTO_MESSAGES = {
    "not-image": "Ese archivo no parece una foto. Elige una imagen JPG, PNG o HEIC de tu galería.",
    "empty": "La foto llegó vacía. Si está en la nube (Google Fotos / iCloud), descárgala a tu teléfono y vuelve a intentarlo.",
    "heic-lib": "No se pudo cargar el conversor de fotos de iPhone. Revisa tu conexión y vuelve a intentarlo.",
    "heic": "No se pudo convertir esa foto de iPhone. Prueba con otra o haz una captura de pantalla de la foto y súbela.",
    "decode": "No se pudo abrir esa foto. Prueba con otra foto de tu galería."
  };

  /* ---------- Paso 1: ¿es claramente otra cosa? ---------- */
  const NOT_IMAGE_TYPE = /^(video|audio|text)\/|^application\/(pdf|zip|json|msword|vnd\.)/i;
  const NOT_IMAGE_EXT = /\.(mp4|mov|m4v|webm|avi|mkv|mp3|wav|m4a|pdf|txt|docx?|xlsx?|pptx?|zip|json)$/i;

  function isClearlyNotImage(file) {
    return NOT_IMAGE_TYPE.test(file.type || "") || NOT_IMAGE_EXT.test(file.name || "");
  }

  /* ---------- Paso 2: abrir la imagen ---------- */
  function decode(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!img.naturalWidth || !img.naturalHeight) {
          URL.revokeObjectURL(url);
          reject(new PhotoError("decode"));
          return;
        }
        resolve({ img, url });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new PhotoError("decode")); };
      img.src = url;
    });
  }

  /* ---------- Paso 3: HEIC ---------- */
  async function looksHeic(file) {
    const t = (file.type || "").toLowerCase();
    if (t.includes("heic") || t.includes("heif")) return true;
    if (/\.(heic|heif)$/i.test(file.name || "")) return true;
    try {
      /* Firma del archivo: caja «ftyp» con marca HEIC/HEIF. */
      const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const str = (o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
      return str(4) === "ftyp" && /^(heic|heix|hevc|hevx|hevm|hevs|heim|heis|mif1|mif2|msf1)/i.test(str(8));
    } catch {
      return false;
    }
  }

  let heicLibPromise = null;
  function loadHeicLib() {
    if (typeof window.heic2any === "function") return Promise.resolve(window.heic2any);
    if (!heicLibPromise) {
      heicLibPromise = HEIC_CDNS.reduce(
        (p, src) => p.catch(() => loadScript(src)),
        Promise.reject(new Error("start"))
      ).then(() => {
        if (typeof window.heic2any !== "function") throw new Error("heic2any");
        return window.heic2any;
      });
      /* Si falla, se permite reintentar en el siguiente intento. */
      heicLibPromise.catch(() => { heicLibPromise = null; });
    }
    return heicLibPromise;
  }

  async function convertHeic(file) {
    let heic2any;
    try { heic2any = await loadHeicLib(); }
    catch { throw new PhotoError("heic-lib"); }
    let out;
    try { out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 }); }
    catch { throw new PhotoError("heic"); }
    const blob = Array.isArray(out) ? out[0] : out;
    if (!blob) throw new PhotoError("heic");
    return decode(blob);
  }

  /* ---------- Paso 4: reducir fotos gigantes ---------- */
  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
      if (!canvas.toBlob) { resolve(null); return; }
      canvas.toBlob((b) => resolve(b), type, quality);
    });
  }

  async function downscale(decoded, sourceType) {
    const { img } = decoded;
    const big = Math.max(img.naturalWidth, img.naturalHeight);
    if (big <= MAX_DIM) return decoded;
    try {
      const sc = MAX_DIM / big;
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.naturalWidth * sc);
      cv.height = Math.round(img.naturalHeight * sc);
      const ctx = cv.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const keepAlpha = /png|webp|gif|avif/i.test(sourceType || "");
      const blob = await canvasToBlob(cv, keepAlpha ? "image/png" : "image/jpeg", 0.92);
      if (!blob) return decoded;
      const small = await decode(blob);
      URL.revokeObjectURL(decoded.url);
      return small;
    } catch {
      return decoded; /* Si algo falla, se usa la foto original. */
    }
  }

  /**
   * Carga un archivo de foto.
   * @param {File} file
   * @param {(state: "converting") => void} [onStatus]
   * @returns {Promise<{img: HTMLImageElement, url: string}>}
   */
  async function loadPhoto(file, onStatus) {
    if (!file) throw new PhotoError("decode");
    if (isClearlyNotImage(file)) throw new PhotoError("not-image");
    if (file.size === 0) throw new PhotoError("empty");

    let decoded;
    try {
      decoded = await decode(file);
    } catch {
      if (!(await looksHeic(file))) throw new PhotoError("decode");
      if (onStatus) onStatus("converting");
      decoded = await convertHeic(file);
    }
    return downscale(decoded, file.type);
  }

  Object.assign(FS, { PhotoError, PHOTO_MESSAGES, loadPhoto });
})(window.FS = window.FS || {});
