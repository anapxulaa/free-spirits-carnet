/* Folio aleatorio y su código de barras (determinista a partir del folio). */
(function (FS) {
  "use strict";
  const { $, $$ } = FS;
  let folioNum = randomFolio();

  function randomFolio() {
    return Math.floor(10000 + Math.random() * 90000); /* 10000–99999 */
  }

  function seededRand(seed) {
    let t = seed + 0x6d2b79f5;
    return () => {
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const BARCODE_WIDTH = 228;

  /** Barras del código: [{x, w}] en px de una tarjeta de 800 px. */
  function barcodeBars() {
    const rnd = seededRand(folioNum * 7919 + 13);
    const bars = [];
    let x = 0;
    for (;;) {
      const w = [2, 3, 5][Math.floor(rnd() * 3)];
      const g = [2, 3, 4][Math.floor(rnd() * 3)];
      if (x + w > BARCODE_WIDTH) break;
      bars.push({ x, w });
      x += w + g;
    }
    return bars;
  }

  function folioText() {
    return "N.º " + String(folioNum).padStart(5, "0");
  }

  function syncFolio() {
    $$(".pv-folio").forEach((el) => { el.textContent = folioText(); });
    $("#folioTxt").textContent = folioText();
    const bc = $("#pvBarcode");
    bc.replaceChildren(
      ...barcodeBars().map((b) => {
        const i = document.createElement("i");
        i.style.left = b.x / 8 + "cqw";
        i.style.width = b.w / 8 + "cqw";
        return i;
      })
    );
  }

  function initFolio() {
    $("#btnFolio").addEventListener("click", () => {
      folioNum = randomFolio();
      syncFolio();
    });
    syncFolio();
  }

  Object.assign(FS, { BARCODE_WIDTH, barcodeBars, folioText, initFolio });
})(window.FS = window.FS || {});
