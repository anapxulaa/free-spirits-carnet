/* Dibuja el carnet en un <canvas> de 1600 × 1000 px para guardarlo.
   Todas las coordenadas están en una tarjeta de 800 × 500 (escala ×2). */
(function (FS) {
  "use strict";
  const { getValues, folioText, barcodeBars, ingresoLines } = FS;
  const SANS = "Archivo, system-ui, sans-serif";
  const MONO = "\"IBM Plex Mono\", ui-monospace, monospace";

  const C = {
    bg: "#fffdfa", ink: "#2b2724", muted: "#97867c", line: "#e7e0d8",
    mauve: "#a08e8a", taupe: "#7e726c", taupeDeep: "#57504c", border: "#ddd5cc"
  };

  /* Monograma FS (mismas rutas que el SVG del encabezado). */
  const FS_PATHS = [
    "M23 156 V69 A46 46 0 0 1 69 23 H139",
    "M171 156 V69 A46 46 0 0 1 217 23 H299",
    "M139 183 H69 A46 46 0 0 0 23 229 V320",
    "M276 157 V251 A46 46 0 0 1 230 297 H149"
  ];

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function setLS(ctx, v) {
    if ("letterSpacing" in ctx) ctx.letterSpacing = v;
  }

  function fitFont(ctx, text, weight, base, family, maxW, min) {
    ctx.font = `${weight} ${base}px ${family}`;
    const w = ctx.measureText(text).width;
    const size = w > maxW ? Math.max(min, base * (maxW / w)) : base;
    ctx.font = `${weight} ${size}px ${family}`;
    return size;
  }

  function drawCover(ctx, st, x, y, w, h, r) {
    const { img } = st;
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * st.zoom;
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.save();
    rr(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) * st.px, y + (h - dh) * st.py, dw, dh);
    ctx.restore();
  }

  /** Espera a que las fuentes estén cargadas antes de dibujar. */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load("800 33px Archivo, system-ui, sans-serif"),
      document.fonts.load("700 20px Archivo, system-ui, sans-serif"),
      document.fonts.load("600 20px Archivo, system-ui, sans-serif"),
      document.fonts.load('500 16px "IBM Plex Mono", ui-monospace, monospace'),
      document.fonts.load('600 16px "IBM Plex Mono", ui-monospace, monospace')
    ]).catch(() => {});
  }

  /** @param {{st: object}} slot  el recuadro de foto */
  function drawCarnet(slot) {
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);

    const d = getValues();
    const name = d.name.toUpperCase();
    const hasVitals = !!(d.peso || d.estatura);

    rr(ctx, 0, 0, 800, 500, 26);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, 800, 500);

    /* Encabezado: cuadro oscuro con el monograma FS en blanco */
    rr(ctx, 36, 28, 54, 54, 12);
    ctx.fillStyle = C.taupeDeep;
    ctx.fill();
    if (typeof Path2D === "function") {
      ctx.save();
      ctx.translate(42.9, 33.2);
      ctx.scale(0.135, 0.135);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 46;
      ctx.lineCap = "butt";
      FS_PATHS.forEach((p) => ctx.stroke(new Path2D(p)));
      ctx.restore();
    }
    ctx.fillStyle = C.ink;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    setLS(ctx, "1px");
    ctx.font = "800 29px Archivo, system-ui, sans-serif";
    ctx.fillText("FREE SPIRITS", 104, 57);
    setLS(ctx, "5px");
    ctx.font = '500 12.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = C.muted;
    ctx.fillText("WELLNESS CENTER", 104, 77);
    ctx.textAlign = "right";
    setLS(ctx, "2px");
    ctx.font = '600 14.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = C.ink;
    ctx.fillText("CARNET DE PACIENTE", 764, 52);
    setLS(ctx, "0px");
    ctx.font = '500 14.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = C.muted;
    ctx.fillText(folioText(), 764, 75);
    ctx.textAlign = "left";
    ctx.fillStyle = C.line;
    ctx.fillRect(36, 104, 728, 1.5);

    /* Foto */
    rr(ctx, 36, 124, 236, 296, 12);
    ctx.fillStyle = C.mauve;
    ctx.fill();
    if (slot.st.img) {
      drawCover(ctx, slot.st, 36, 124, 236, 296, 12);
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "800 21px Archivo, system-ui, sans-serif";
      ctx.fillText("TU FOTO", 154, 268);
      setLS(ctx, "2px");
      ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
      ctx.globalAlpha = 0.88;
      ctx.fillText("SUBE UNA FOTO", 154, 292);
      ctx.globalAlpha = 1;
      setLS(ctx, "0px");
      ctx.textAlign = "left";
    }

    /* Campos. Con peso/estatura el bloque se comprime para que la fila
       extra quepa sin tocar la franja inferior. */
    const label = (x, y, t) => {
      setLS(ctx, "3px");
      ctx.font = '500 10.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = C.muted;
      ctx.fillText(t, x, y);
      setLS(ctx, "0px");
    };
    const L = hasVitals
      ? { pac: 134, name: 170, ageL: 208, ageV: 234, diagL: 260, diagV: 286, ingL: 368, ingV: 392, bar: 354, barH: 42 }
      : { pac: 140, name: 176, ageL: 222, ageV: 250, diagL: 296, diagV: 324, ingL: 368, ingV: 394, bar: 352, barH: 48 };

    label(300, L.pac, "PACIENTE");
    ctx.fillStyle = C.ink;
    fitFont(ctx, name, "800", 33, SANS, 440, 16);
    ctx.fillText(name, 300, L.name);

    label(300, L.ageL, "EDAD FÍSICA");
    label(536, L.ageL, "EDAD MENTAL");
    ctx.fillStyle = C.ink;
    ctx.font = "600 19.5px Archivo, system-ui, sans-serif";
    ctx.fillText(d.ageF, 300, L.ageV);
    fitFont(ctx, d.ageM, "600", 19.5, SANS, 205, 11.5);
    ctx.fillText(d.ageM, 536, L.ageV);

    label(300, L.diagL, "DIAGNÓSTICO");
    ctx.fillStyle = C.ink;
    fitFont(ctx, d.diag, "600", 19.5, SANS, 440, 12);
    ctx.fillText(d.diag, 300, L.diagV);

    if (hasVitals) {
      label(300, 314, "PESO");
      label(536, 314, "ESTATURA");
      ctx.font = "600 19.5px Archivo, system-ui, sans-serif";
      ctx.fillStyle = C.ink;
      ctx.fillText(d.peso || "—", 300, 340);
      ctx.fillText(d.estatura || "—", 536, 340);
    }

    label(300, L.ingL, "INGRESOS · TOUR");
    ctx.fillStyle = C.ink;
    const lines = ingresoLines();
    lines.forEach((ln, i) => {
      fitFont(ctx, ln, "500", 15.5, MONO, 215, 10);
      ctx.fillText(ln, 300, lines.length > 1 ? L.ingV - 6 + i * 22 : L.ingV);
    });

    ctx.fillStyle = C.ink;
    barcodeBars().forEach((b) => ctx.fillRect(536 + b.x, L.bar, b.w, L.barH));

    /* Franja inferior */
    ctx.fillStyle = C.taupe;
    ctx.fillRect(0, 440, 800, 60);
    ctx.fillStyle = "#ffffff";
    setLS(ctx, "2px");
    ctx.font = "700 16.5px Archivo, system-ui, sans-serif";
    ctx.fillText("LIBERACIÓN ESPIRITUAL 100%", 36, 478);
    ctx.textAlign = "right";
    setLS(ctx, "3px");
    ctx.font = '500 12.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText("CUERPO · ALMA · ESPÍRITU", 764, 478);
    ctx.textAlign = "left";
    setLS(ctx, "0px");
    ctx.restore();

    rr(ctx, 1, 1, 798, 498, 25);
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    return canvas;
  }

  Object.assign(FS, { fontsReady, drawCarnet });
})(window.FS = window.FS || {});
