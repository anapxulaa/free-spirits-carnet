/* Punto de entrada: conecta todos los módulos. */
import { $ } from "./utils.js";
import { initUI } from "./ui.js";
import { createPhotoSlot } from "./photo-slot.js";
import { initPhotoUpload } from "./photo-upload.js";
import { initFields, syncFields } from "./fields.js";
import { initFolio } from "./folio.js";
import { initTour, syncTour } from "./tour.js";
import { initSave } from "./save.js";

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
