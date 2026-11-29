/* Avisos de la interfaz: toast inferior y aviso en línea del bloque de foto. */
(function (FS) {
  "use strict";
  const { $ } = FS;
  /* ---------- Toast ---------- */
  let toastTimer = null;

  function hideToast() {
    $("#toast").classList.remove("show");
    clearTimeout(toastTimer);
  }

  function toast(msg, ms = 3600) {
    $("#toastMsg").textContent = msg;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, ms);
  }

  /* ---------- Aviso en línea (errores de la foto) ----------
     Vive dentro del bloque de la foto, en el flujo de la página:
     nunca flota sobre los campos y se cierra con la ×. */
  function showNotice(msg) {
    $("#photoNoticeMsg").textContent = msg;
    $("#photoNotice").classList.add("show");
  }

  function hideNotice() {
    $("#photoNotice").classList.remove("show");
  }

  function initUI() {
    $("#toastClose").addEventListener("click", hideToast);
    $("#photoNoticeClose").addEventListener("click", hideNotice);
  }

  Object.assign(FS, { hideToast, toast, showNotice, hideNotice, initUI });
})(window.FS = window.FS || {});
