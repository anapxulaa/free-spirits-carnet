/* Selector de fechas del tour (agrupado por país) y texto de «Ingresos». */
(function (FS) {
  "use strict";
  const { $, pad2, fitScale, TOUR_DATES, COUNTRY_NAMES, MESES, DIAS } = FS;
  const MONO_FONT = '500 15.5px "IBM Plex Mono", monospace';

  const selected = new Set();
  const buttons = new Map();   /* id → función que repinta el botón */
  const countries = [];        /* [{badge, details, dates}] */

  const byDate = (a, b) => (a.m - b.m) || (a.day - b.day);

  function selectedDates() {
    return TOUR_DATES.filter((dt) => selected.has(dt.id)).sort(byDate);
  }

  /* Fechas seguidas en la misma ciudad y mes se juntan: «06 Y 07 AGO». */
  function tourGroups() {
    const groups = [];
    selectedDates().forEach((dt) => {
      const last = groups[groups.length - 1];
      if (last && last.city === dt.city && last.m === dt.m && last.y === dt.y) last.items.push(dt);
      else groups.push({ city: dt.city, code: dt.code, m: dt.m, y: dt.y, items: [dt] });
    });
    return groups;
  }

  function groupFull(g) {
    const days = g.items.map((dt) => pad2(dt.day));
    const dstr = days.length === 1 ? days[0] : days.slice(0, -1).join(", ") + " Y " + days[days.length - 1];
    return `${dstr} ${MESES[g.m - 1]} ${g.y} · ${g.city.toUpperCase()}`;
  }

  function groupShort(g) {
    const days = g.items.map((dt) => pad2(dt.day));
    const dstr = days.length === 1 ? days[0] : days[0] + "–" + days[days.length - 1];
    return `${dstr} ${MESES[g.m - 1]} ${g.code}`;
  }

  /** Hasta dos renglones para el campo «Ingresos · Tour» del carnet. */
  function ingresoLines() {
    const groups = tourGroups();
    if (!groups.length) return ["—"];
    if (groups.length <= 2) return groups.map(groupFull);
    const shorts = groups.map(groupShort);
    const line1 = shorts.slice(0, 2).join(" · ");
    const rest = shorts.slice(2);
    let line2 = rest.slice(0, 2).join(" · ");
    if (rest.length > 2) line2 += ` · +${rest.length - 2} MÁS`;
    return [line1, line2];
  }

  function makeDateBtn(dt) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "date-btn";
    const wd = DIAS[new Date(Date.UTC(dt.y, dt.m - 1, dt.day)).getUTCDay()];
    const top = document.createElement("b");
    top.textContent = `${wd} ${pad2(dt.day)} ${MESES[dt.m - 1]} ${dt.y}`;
    const sub = document.createElement("span");
    sub.textContent = `${dt.city} · ${dt.venue}`;
    b.append(top, sub);

    const paint = () => {
      const on = selected.has(dt.id);
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    };
    b.addEventListener("click", () => {
      if (selected.has(dt.id)) selected.delete(dt.id);
      else selected.add(dt.id);
      paint();
      syncTour();
    });
    buttons.set(dt.id, paint);
    paint();
    return b;
  }

  function buildPicker() {
    /* Países en el orden en que el tour los visita. */
    const order = [];
    const datesByCountry = {};
    TOUR_DATES.forEach((dt) => {
      const prefix = dt.id.split("-")[0];
      if (!datesByCountry[prefix]) { datesByCountry[prefix] = []; order.push(prefix); }
      datesByCountry[prefix].push(dt);
    });

    const root = $("#tourAll");
    order.forEach((prefix) => {
      const dates = datesByCountry[prefix].slice().sort(byDate);

      const det = document.createElement("details");
      det.className = "tour-country";
      det.dataset.country = prefix;

      const sum = document.createElement("summary");
      sum.className = "tour-country-summary";

      const name = document.createElement("span");
      name.className = "tour-country-name";
      name.textContent = COUNTRY_NAMES[prefix] || prefix.toUpperCase();

      const meta = document.createElement("span");
      meta.className = "tour-country-meta";
      const count = document.createElement("span");
      count.className = "tour-country-count";
      count.textContent = dates.length + (dates.length === 1 ? " fecha" : " fechas");
      const badge = document.createElement("span");
      badge.className = "tour-country-badge";
      badge.hidden = true;
      meta.append(count, badge);

      const chev = document.createElement("span");
      chev.className = "tour-country-chev";
      chev.setAttribute("aria-hidden", "true");
      chev.textContent = "▾";

      sum.append(name, meta, chev);

      const grid = document.createElement("div");
      grid.className = "date-grid";
      dates.forEach((dt) => grid.appendChild(makeDateBtn(dt)));

      det.append(sum, grid);
      root.appendChild(det);
      countries.push({ badge, details: det, dates });
    });

    $("#tourMainHint").textContent = `${order.length} PAÍSES · ${TOUR_DATES.length} FECHAS`;
  }

  function syncTour() {
    const lines = ingresoLines();

    const pv = $("#pvDate");
    let scale = 1;
    pv.replaceChildren(
      ...lines.map((ln) => {
        const s = document.createElement("span");
        s.textContent = ln;
        scale = Math.min(scale, fitScale(ln, MONO_FONT, 215));
        return s;
      })
    );
    pv.style.fontSize = (15.5 * scale) / 8 + "cqw";

    countries.forEach(({ badge, details, dates }) => {
      const c = dates.filter((dt) => selected.has(dt.id)).length;
      badge.hidden = !c;
      badge.textContent = c ? `${c} ✓` : "";
      details.classList.toggle("has-selected", !!c);
    });

    const n = selected.size;
    const sum = $("#tourSummary");
    if (!n) {
      sum.innerHTML = "Sin fechas marcadas: tu carnet saldrá sin ingreso. <strong>Marca al menos una.</strong>";
    } else {
      const strong = document.createElement("strong");
      strong.textContent = `${n} ${n === 1 ? "fecha" : "fechas"} en tu carnet:`;
      sum.replaceChildren(strong, " " + lines.join("  /  "));
    }
  }

  function initTour() {
    buildPicker();
    $("#btnTourClear").addEventListener("click", () => {
      selected.clear();
      buttons.forEach((paint) => paint());
      syncTour();
    });
    syncTour();
  }

  Object.assign(FS, { MONO_FONT, selectedDates, ingresoLines, syncTour, initTour });
})(window.FS = window.FS || {});
