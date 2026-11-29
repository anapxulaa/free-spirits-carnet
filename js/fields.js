/* Datos del paciente: campos de texto, chips de ideas y vista previa. */
(function (FS) {
  "use strict";
  const { $, $$, fitScale } = FS;
  const NAME_FONT = "800 33px Archivo, system-ui, sans-serif";
  const VAL_FONT = "600 19.5px Archivo, system-ui, sans-serif";

  const AGE_IDEAS = [
    "12 años con deudas de adulto",
    "5 años, pero con juntas",
    "87 años, alma de abuela",
    "16 con tarjeta de crédito",
    "En pausa desde 2019",
    "Depende del café",
    "Espíritu libre, edad indefinida",
    "Se quedó en la era Papota"
  ];

  const DIAG_IDEAS = [
    "Ca7oholic",
    "Pacoholic",
    "Adicto al 6-7",
    "Ca7oholic & Pacoholic",
    "Ca7oholic, sin remedio",
    "Pacoholic en rehabilitación (no quiere)",
    "Espíritu libre crónico",
    "Liberación espiritual en proceso",
    "Paciente permanente del Wellness Center",
    "Recae en cada fecha del tour",
    "No supera el Free Spirits Tour",
    "Sobredosis de música en vivo",
    "Fiebre de concierto crónica",
    "No supera la era Papota",
    "Corazón roto por el encore",
    "Adicción al confeti",
    "El mismo álbum en loop desde 2025"
  ];

  const inputs = {};

  /** Valores actuales, ya con sus textos por defecto. */
  function getValues() {
    const v = (el) => el.value.trim();
    return {
      rawName: v(inputs.name),
      name: v(inputs.name) || "Tu nombre",
      ageF: v(inputs.ageF) || "—",
      ageM: v(inputs.ageM) || "—",
      diag: v(inputs.diag) || "—",
      peso: v(inputs.peso),
      estatura: v(inputs.estatura)
    };
  }

  /* Las medidas se calculan sobre una tarjeta de 800 px de ancho; dividir
     entre 8 las convierte a cqw (1cqw = 1 % del ancho del carnet). */
  const toCqw = (px) => px / 8 + "cqw";

  function syncFields() {
    const d = getValues();
    const pvName = $("#pvName");
    pvName.textContent = d.name;
    pvName.style.fontSize = toCqw(33 * fitScale(d.name.toUpperCase(), NAME_FONT, 440));

    $("#pvAgeF").textContent = d.ageF;

    const pvAgeM = $("#pvAgeM");
    pvAgeM.textContent = d.ageM;
    pvAgeM.style.fontSize = toCqw(19.5 * fitScale(d.ageM, VAL_FONT, 205));

    const pvDiag = $("#pvDiag");
    pvDiag.textContent = d.diag;
    pvDiag.style.fontSize = toCqw(19.5 * fitScale(d.diag, VAL_FONT, 440));

    const hasVitals = !!(d.peso || d.estatura);
    $("#pvVitals").classList.toggle("is-hidden", !hasVitals);
    $("#pvPeso").textContent = d.peso || "—";
    $("#pvEstatura").textContent = d.estatura || "—";
  }

  function buildChips(container, input, options) {
    const paint = () =>
      $$("button", container).forEach((b) => b.classList.toggle("active", b.textContent === input.value));
    options.forEach((opt) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = opt;
      b.addEventListener("click", () => {
        input.value = opt;
        paint();
        syncFields();
      });
      container.appendChild(b);
    });
    input.addEventListener("input", paint);
    paint();
  }

  function initFields() {
    inputs.name = $("#inName");
    inputs.ageF = $("#inAgeF");
    inputs.ageM = $("#inAgeM");
    inputs.diag = $("#inDiag");
    inputs.peso = $("#inPeso");
    inputs.estatura = $("#inEstatura");

    /* Edad física: sólo números. */
    inputs.ageF.addEventListener("input", () => {
      const clean = inputs.ageF.value.replace(/\D+/g, "");
      if (clean !== inputs.ageF.value) inputs.ageF.value = clean;
    });

    Object.values(inputs).forEach((el) => el.addEventListener("input", syncFields));
    buildChips($("#chipsAgeM"), inputs.ageM, AGE_IDEAS);
    buildChips($("#chipsDiag"), inputs.diag, DIAG_IDEAS);
    syncFields();
  }

  Object.assign(FS, { NAME_FONT, VAL_FONT, getValues, syncFields, initFields });
})(window.FS = window.FS || {});
