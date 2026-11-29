/* Guardar el carnet en Fotos / Galería.
   Ruta principal: el menú de compartir del sistema con la imagen adjunta
   («Guardar imagen» en iPhone, «Guardar en Fotos» en Android).
   Si el navegador no puede compartir archivos (navegadores dentro de
   apps, escritorio, iOS viejo), se abre una hoja con la imagen para
   guardarla con presión larga o clic derecho. */
(function (FS) {
  "use strict";
  const { $, slugify, toast, drawCarnet, fontsReady, getValues } = FS;
  const SHARE_TITLE = "Mi carnet de paciente — Free Spirits Wellness Center";
  const DONE_MSG = "¡Listo! Si seleccionaste «Guardar imagen», tu carnet ya está en Fotos.";

  let pending = null;
  let working = false;

  function dataURLtoBlob(dataURL) {
    const [head, body] = dataURL.split(",");
    const mime = (head.match(/:(.*?);/) || [])[1] || "image/png";
    const bin = atob(body);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  function canvasBlob(canvas) {
    return new Promise((resolve) => {
      if (canvas.toBlob) canvas.toBlob((b) => resolve(b || dataURLtoBlob(canvas.toDataURL("image/png"))), "image/png");
      else resolve(dataURLtoBlob(canvas.toDataURL("image/png")));
    });
  }

  function makeFile(blob, filename) {
    try { return new File([blob], filename, { type: "image/png" }); }
    catch { return null; }
  }

  function canShareFile(file) {
    try {
      return !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] }));
    } catch {
      return false;
    }
  }

  function openSheet(blob, file) {
    if (pending) URL.revokeObjectURL(pending.url);
    pending = { url: URL.createObjectURL(blob), file };
    $("#saveImg").src = pending.url;
    $("#btnSaveShare").style.display = canShareFile(file) ? "" : "none";
    $("#saveModal").classList.add("open");
  }

  function closeSheet() {
    $("#saveModal").classList.remove("open");
  }

  function initSave(slot) {
    const modal = $("#saveModal");
    const btn = $("#btnSave");

    $("#btnSaveClose").addEventListener("click", closeSheet);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSheet(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeSheet();
    });

    $("#btnSaveShare").addEventListener("click", async () => {
      if (!pending || !canShareFile(pending.file)) return;
      try {
        await navigator.share({ files: [pending.file], title: SHARE_TITLE });
        closeSheet();
        toast(DONE_MSG);
      } catch (err) {
        if (!err || err.name !== "AbortError") {
          toast("No se pudo abrir el menú de compartir; mantén presionada la imagen para guardarla en Fotos.");
        }
      }
    });

    btn.addEventListener("click", async () => {
      if (working) return; /* evita doble toque */
      working = true;
      btn.disabled = true;
      try {
        await fontsReady();
        const blob = await canvasBlob(drawCarnet(slot));
        const file = makeFile(blob, `carnet-${slugify(getValues().rawName)}.png`);
        if (canShareFile(file)) {
          try {
            await navigator.share({ files: [file], title: SHARE_TITLE });
            toast(DONE_MSG);
          } catch (err) {
            /* Cancelar el menú no es error. Cualquier otro fallo
               (p. ej. se perdió el gesto del usuario) cae a la hoja. */
            if (!err || err.name !== "AbortError") openSheet(blob, file);
          }
        } else {
          openSheet(blob, file);
        }
      } catch (err) {
        console.error("[carnet] guardar:", err);
        toast("No se pudo generar tu carnet. Vuelve a intentarlo.");
      } finally {
        working = false;
        btn.disabled = false;
      }
    });
  }

  Object.assign(FS, { initSave });
})(window.FS = window.FS || {});
