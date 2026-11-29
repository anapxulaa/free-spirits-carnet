/* Punto de entrada: conecta todos los módulos. */
(function (FS) {
  "use strict";
  const { $, initUI, createPhotoSlot, initPhotoUpload, initFields, syncFields, initFolio, initTour, syncTour, initSave } = FS;
  function start() {
    initUI();

    const slot = createPhotoSlot($("#boxMain"), $("#imgMain"), $("#phMain"));
    initPhotoUpload({
      dz: $("#dzMain"),
      input: $("#fileMain"),
      slot,
      zoom: $("#zoomMain"),
      title: $("#dzMainTitle"),
      thumb: $("#dzThumb"),
      clearBtn: $("#clearMain")
    });

    initFields();
    initFolio();
    initTour();
    initSave(slot);

    /* Las medidas de texto dependen de la fuente: se recalculan al cargarla. */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { syncFields(); syncTour(); });
    }
    requestAnimationFrame(slot.layout);
  }

  /* Los módulos se ejecutan después de leer el HTML, pero por si acaso: */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(window.FS = window.FS || {});
