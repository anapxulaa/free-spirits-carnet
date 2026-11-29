/* Zona de subida: toque, arrastrar y soltar, zoom y quitar foto. */
(function (FS) {
  "use strict";
  const { loadPhoto, PhotoError, PHOTO_MESSAGES, toast, showNotice, hideNotice } = FS;
  const TEXTS = {
    empty: "Toca o arrastra tu foto",
    busy: "Abriendo tu foto",
    converting: "Convirtiendo tu foto de iPhone",
    done: "¡Foto lista! Toca para cambiarla"
  };

  function initPhotoUpload({ dz, input, slot, zoom, title, thumb, clearBtn }) {
    /* Cada carga lleva un número: si la persona elige otra foto mientras
       la primera todavía se procesa, el resultado viejo se descarta en vez
       de pisar a la nueva (antes podía quedar la foto equivocada). */
    let loadId = 0;

    const setTitle = (t) => { title.textContent = t; };
    const setBusy = (on) => {
      dz.classList.toggle("busy", on);
      dz.setAttribute("aria-busy", on ? "true" : "false");
    };

    function showPhoto(photo) {
      slot.setImage(photo);
      zoom.disabled = false;
      zoom.value = 1;
      thumb.src = photo.url;
      thumb.hidden = false;
      dz.classList.add("has-photo");
      setTitle(TEXTS.done);
      toast("¡Foto lista! Ya está en tu carnet, al final de la página.");
    }

    async function handleFile(file) {
      if (!file) return;
      const id = ++loadId;
      hideNotice();
      setBusy(true);
      setTitle(TEXTS.busy);
      try {
        const photo = await loadPhoto(file, () => {
          if (id === loadId) setTitle(TEXTS.converting);
        });
        if (id !== loadId) { URL.revokeObjectURL(photo.url); return; }
        showPhoto(photo);
      } catch (err) {
        if (id !== loadId) return;
        const code = err instanceof PhotoError ? err.code : "decode";
        showNotice(PHOTO_MESSAGES[code] || PHOTO_MESSAGES.decode);
        setTitle(slot.st.img ? TEXTS.done : TEXTS.empty);
        console.warn("[carnet] foto:", code, err);
      } finally {
        if (id === loadId) setBusy(false);
      }
    }

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      /* Se limpia DESPUÉS de leer el archivo, para poder volver a elegir
         la misma foto y que dispare «change» otra vez. */
      input.value = "";
      handleFile(file);
    });

    /* Toda la zona funciona como botón: reenvía el toque al input dentro
       del mismo gesto del usuario (los <label> fallan en navegadores
       dentro de apps como Instagram o TikTok). */
    dz.addEventListener("click", (e) => {
      if (e.target === input || dz.classList.contains("busy")) return;
      input.click();
    });

    /* Arrastrar y soltar (escritorio). El contador evita el parpadeo de
       «dragleave» al pasar sobre los elementos hijos de la zona. */
    let dragDepth = 0;
    dz.addEventListener("dragenter", (e) => { e.preventDefault(); dragDepth++; dz.classList.add("dragging"); });
    dz.addEventListener("dragover", (e) => { e.preventDefault(); });
    dz.addEventListener("dragleave", () => { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) dz.classList.remove("dragging"); });
    dz.addEventListener("drop", (e) => {
      e.preventDefault();
      dragDepth = 0;
      dz.classList.remove("dragging");
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      handleFile(f);
    });
    /* Soltar la foto fuera de la zona no debe abrirla en otra pestaña
       y hacer perder todo lo capturado. */
    ["dragover", "drop"].forEach((ev) =>
      window.addEventListener(ev, (e) => { if (!dz.contains(e.target)) e.preventDefault(); })
    );

    zoom.addEventListener("input", () => slot.setZoom(parseFloat(zoom.value)));

    clearBtn.addEventListener("click", () => {
      loadId++; /* cancela cualquier carga en curso */
      setBusy(false);
      hideNotice();
      slot.clear();
      zoom.disabled = true;
      zoom.value = 1;
      thumb.hidden = true;
      thumb.removeAttribute("src");
      dz.classList.remove("has-photo");
      setTitle(TEXTS.empty);
    });
  }

  Object.assign(FS, { initPhotoUpload });
})(window.FS = window.FS || {});
