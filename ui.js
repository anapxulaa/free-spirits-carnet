/* Avisos de la interfaz: toast inferior y aviso en línea del bloque de foto. */
import { $ } from "./utils.js";

/* ---------- Toast ---------- */
let toastTimer = null;

export function hideToast() {
  $("#toast").classList.remove("show");
  clearTimeout(toastTimer);
}

export function toast(msg, ms = 3600) {
  $("#toastMsg").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms);
}

/* ---------- Aviso en línea (errores de la foto) ----------
   Vive dentro del bloque de la foto, en el flujo de la página:
   nunca flota sobre los campos y se cierra con la ×. */
export function showNotice(msg) {
  $("#photoNoticeMsg").textContent = msg;
  $("#photoNotice").classList.add("show");
}

export function hideNotice() {
  $("#photoNotice").classList.remove("show");
}

export function initUI() {
  $("#toastClose").addEventListener("click", hideToast);
  $("#photoNoticeClose").addEventListener("click", hideNotice);
}
