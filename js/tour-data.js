/* Free Spirits World Tour 2026 · todas las fechas.
   Lista oficial anunciada (OCESA / Live Nation, marzo 2026) + fechas
   agregadas después del anuncio: Buenos Aires 15 MAY (Movistar Arena),
   CDMX 7 AGO (Palacio de los Deportes), Japón 21–22 OCT (Osaka y Tokio)
   y Costa Rica 15 NOV (Parque Viva,
   La Guácima, Alajuela; anunciada en junio). Revisada contra prensa y
   boleteras en noviembre de 2026.

   Para agregar o corregir una fecha, edita sólo este archivo:
   TD(id, mes, día, ciudad, código, recinto). El prefijo del id
   (ar-, us-, mx-…) decide en qué país aparece. */
(function (FS) {
  "use strict";
  const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
  const DIAS = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];

  const TD = (id, m, day, city, code, venue) => ({ id, y: 2026, m, day, city, code, venue });

  const COUNTRY_NAMES = {
    ar: "Argentina", us: "Estados Unidos", ca: "Canadá", mx: "México",
    uk: "Reino Unido", be: "Bélgica", it: "Italia", es: "España",
    pt: "Portugal", de: "Alemania", ch: "Suiza", at: "Austria",
    dk: "Dinamarca", se: "Suecia", fr: "Francia", nl: "Países Bajos", jp: "Japón",
    pr: "Puerto Rico", cr: "Costa Rica", br: "Brasil", cl: "Chile", pe: "Perú"
  };

  const TOUR_DATES = [
    /* Latinoamérica · Apertura */
    TD("ar-bue", 5, 14, "Buenos Aires", "BUE", "Movistar Arena"),
    TD("ar-bue2", 5, 15, "Buenos Aires", "BUE", "Movistar Arena"),
    TD("ar-ros", 5, 17, "Rosario", "ROS", "Metropolitano Rosario"),
    TD("ar-cor", 5, 21, "Córdoba", "COR", "Plaza de la Música"),
    TD("ar-mdz", 5, 24, "Mendoza", "MDZ", "Arena Maipú"),

    /* Norteamérica */
    TD("us-mor", 5, 31, "Morrison, CO", "MOR", "Red Rocks Amphitheatre"),
    TD("us-irv", 6, 2, "Irving, TX", "IRV", "The Pavilion at Toyota Music Factory"),
    TD("us-atx", 6, 4, "Austin, TX", "ATX", "Moody Amphitheater"),
    TD("us-hou", 6, 7, "Houston, TX", "HOU", "713 Music Hall"),
    TD("us-nsh", 6, 9, "Nashville, TN", "NSH", "Ryman Auditorium"),
    TD("us-atl", 6, 10, "Atlanta, GA", "ATL", "Coca-Cola Roxy"),
    TD("us-mia", 6, 12, "Miami Beach, FL", "MIA", "Fillmore Miami Beach"),
    TD("us-orl", 6, 14, "Orlando, FL", "ORL", "House of Blues"),
    TD("us-phl", 6, 16, "Philadelphia, PA", "PHL", "The Met Philadelphia"),
    TD("us-was", 6, 17, "Washington, DC", "WAS", "The Anthem"),
    TD("us-nyc", 6, 19, "Nueva York, NY", "NYC", "Radio City Music Hall"),
    TD("ca-tor", 6, 23, "Toronto, ON", "TOR", "HISTORY"),
    TD("us-det", 6, 24, "Detroit, MI", "DET", "The Fillmore Detroit"),
    TD("ca-mtl", 6, 26, "Montreal, QC", "MTL", "MTELUS"),
    TD("us-bos", 6, 27, "Boston, MA", "BOS", "MGM Music Hall at Fenway"),
    TD("us-chi", 6, 30, "Chicago, IL", "CHI", "Aragon Ballroom"),
    TD("us-msp", 7, 3, "Minneapolis, MN", "MSP", "The Fillmore Minneapolis"),
    TD("us-sea", 7, 7, "Seattle, WA", "SEA", "Paramount Theatre"),
    TD("ca-van", 7, 8, "Vancouver, BC", "VAN", "Queen Elizabeth Theatre"),
    TD("us-sfo", 7, 11, "San Francisco, CA", "SFO", "The Masonic"),
    TD("us-ana", 7, 13, "Anaheim, CA", "ANA", "House of Blues"),
    TD("us-lax", 7, 16, "Los Ángeles, CA", "LAX", "Greek Theatre"),
    TD("us-las", 7, 18, "Las Vegas, NV", "LAS", "Fontainebleau Las Vegas"),
    TD("us-san", 7, 21, "San Diego, CA", "SAN", "Cal Coast Credit Union Open Air Theatre"),
    TD("us-phx", 7, 24, "Phoenix, AZ", "PHX", "Arizona Financial Theatre"),

    /* México */
    TD("mx-mty", 7, 31, "Monterrey", "MTY", "Auditorio Banamex"),
    TD("mx-gdl", 8, 2, "Guadalajara", "GDL", "Auditorio Telmex"),
    TD("mx-qro", 8, 4, "Querétaro", "QRO", "Auditorio Josefa Ortiz de Domínguez"),
    TD("mx-cdmx1", 8, 6, "CDMX", "CDMX", "Palacio de los Deportes"),
    TD("mx-cdmx2", 8, 7, "CDMX", "CDMX", "Palacio de los Deportes"),
    TD("mx-pue", 8, 9, "Puebla", "PUE", "Auditorio GNP Seguros"),
    TD("mx-mid", 8, 12, "Mérida", "MID", "Foro GNP Seguros"),

    /* Reino Unido y Europa */
    TD("uk-man", 8, 31, "Manchester", "MAN", "O2 Apollo Manchester"),
    TD("uk-lon", 9, 2, "Londres", "LON", "O2 Academy Brixton"),
    TD("be-bru", 9, 5, "Bruselas", "BRU", "Forest National"),
    TD("it-mil", 9, 7, "Milán", "MIL", "Unipol Forum"),
    TD("es-bcn", 9, 10, "Barcelona", "BCN", "Palau Sant Jordi"),
    TD("pt-lis", 9, 13, "Lisboa", "LIS", "Sala Tejo"),
    TD("es-mad", 9, 17, "Madrid", "MAD", "Movistar Arena"),
    TD("de-cgn", 9, 20, "Colonia", "CGN", "Palladium"),
    TD("ch-zrh", 9, 21, "Zúrich", "ZRH", "Halle 622"),
    TD("at-vie", 9, 23, "Viena", "VIE", "Gasometer"),
    TD("dk-cph", 9, 25, "Copenhague", "CPH", "KB Hallen"),
    TD("se-sto", 9, 26, "Estocolmo", "STO", "ANNEXET"),
    TD("fr-par", 9, 29, "París", "PAR", "Zénith Paris"),
    TD("nl-ams", 10, 1, "Ámsterdam", "AMS", "AFAS Live"),
    TD("de-ber", 10, 4, "Berlín", "BER", "Velodrom"),

    /* Japón · primeros shows como headliners */
    TD("jp-osa", 10, 21, "Osaka", "OSA", "Namba Hatch"),
    TD("jp-tyo", 10, 22, "Tokio", "TYO", "Toyosu PIT"),

    /* Latinoamérica · Cierre */
    TD("pr-sju", 11, 8, "San Juan", "SJU", "Coliseo de Puerto Rico"),
    TD("cr-sjo", 11, 15, "Alajuela", "SJO", "Parque Viva · Anfiteatro Imperial"),
    TD("br-sao", 11, 18, "São Paulo", "SAO", "Espaço Unimed"),
    TD("br-rio", 11, 20, "Río de Janeiro", "RIO", "Vivo Rio"),
    TD("cl-scl", 11, 23, "Santiago", "SCL", "Movistar Arena"),
    TD("pe-lim", 11, 27, "Lima", "LIM", "Costa 21")
  ];

  Object.assign(FS, { MESES, DIAS, COUNTRY_NAMES, TOUR_DATES });
})(window.FS = window.FS || {});
