/* Utilidades compartidas por todos los módulos. */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const pad2 = (n) => String(n).padStart(2, "0");

export function slugify(s) {
  return (s || "paciente")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "paciente";
}

/* Mide texto con un canvas oculto para encoger la letra cuando no cabe. */
const measureCtx = document.createElement("canvas").getContext("2d");
export function fitScale(text, font, maxW) {
  measureCtx.font = font;
  const w = measureCtx.measureText(text).width * 1.12;
  return w > maxW ? Math.max(maxW / w, 0.3) : 1;
}

/* Carga un <script> clásico bajo demanda (para heic2any). */
export function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { s.remove(); reject(new Error("No cargó " + src)); };
    document.head.appendChild(s);
  });
}
