/* Recuadro de foto del carnet: encuadre tipo «cover», zoom y arrastre. */
(function (FS) {
  "use strict";
  const { clamp } = FS;
  function createPhotoSlot(box, imgEl, placeholder) {
    const st = { img: null, url: null, zoom: 1, px: 0.5, py: 0.5 };

    function coverScale(cw, ch) {
      return Math.max(cw / st.img.naturalWidth, ch / st.img.naturalHeight) * st.zoom;
    }

    function layout() {
      if (!st.img) {
        imgEl.style.display = "none";
        placeholder.style.display = "flex";
        return;
      }
      imgEl.style.display = "block";
      placeholder.style.display = "none";
      const cw = box.clientWidth, ch = box.clientHeight;
      if (!cw || !ch) return;
      const s = coverScale(cw, ch);
      const dw = st.img.naturalWidth * s, dh = st.img.naturalHeight * s;
      imgEl.style.width = dw + "px";
      imgEl.style.height = dh + "px";
      imgEl.style.left = (cw - dw) * st.px + "px";
      imgEl.style.top = (ch - dh) * st.py + "px";
    }

    /* Arrastrar para acomodar la foto (dedo o mouse). */
    let drag = null;
    box.addEventListener("pointerdown", (e) => {
      if (!st.img) return;
      e.preventDefault();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: st.px, py: st.py };
      try { box.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
    });
    box.addEventListener("pointermove", (e) => {
      if (!drag || drag.id !== e.pointerId || !st.img) return;
      const cw = box.clientWidth, ch = box.clientHeight;
      const s = coverScale(cw, ch);
      const rx = st.img.naturalWidth * s - cw, ry = st.img.naturalHeight * s - ch;
      if (rx > 0) st.px = clamp(drag.px - (e.clientX - drag.x) / rx, 0, 1);
      if (ry > 0) st.py = clamp(drag.py - (e.clientY - drag.y) / ry, 0, 1);
      layout();
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) =>
      box.addEventListener(ev, () => { drag = null; })
    );

    /* El carnet usa container queries: su tamaño cambia sin que cambie la
       ventana (rotar el teléfono, barra de direcciones…). ResizeObserver
       recalcula el encuadre siempre que el recuadro cambia de tamaño. */
    if (typeof ResizeObserver === "function") new ResizeObserver(layout).observe(box);
    else window.addEventListener("resize", layout);

    function releaseUrl() {
      if (st.url) URL.revokeObjectURL(st.url);
      st.url = null;
    }

    return {
      st,
      layout,
      /** @param {{img: HTMLImageElement, url: string}} photo */
      setImage(photo) {
        releaseUrl();
        st.img = photo.img;
        st.url = photo.url;
        st.zoom = 1; st.px = 0.5; st.py = 0.5;
        imgEl.src = photo.url;
        layout();
      },
      clear() {
        releaseUrl();
        st.img = null;
        imgEl.removeAttribute("src");
        layout();
      },
      setZoom(z) { st.zoom = z; layout(); }
    };
  }

  Object.assign(FS, { createPhotoSlot });
})(window.FS = window.FS || {});
