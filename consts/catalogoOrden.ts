export const EXACER_GENERALES = ["exacer-diagnostico", "exacer-simulador-1", "exacer-simulador-2"];
export const EXACER_AREAS = [
  "exacer-matematicas",
  "exacer-humanidades",
  "exacer-ciencias-experimentales",
  "exacer-comunicacion",
  "exacer-ciencias-sociales",
  "exacer-introduccion-al-trabajo",
  "exacer-recursos-humanos",
  "exacer-informatica",
  "exacer-turismo",
];
export const EXACER_PAQUETES = ["paquete-exacer-por-areas", "paquete-integral-exacer"];

export const ORDEN_EXAMENES = [
  "Acredita-Bach",
  "EXANI III",
  "EXACER",
  "CSCA",
];

export const ORDEN_CATALOGO: Record<string, string[]> = {
  EXACER: [...EXACER_GENERALES, ...EXACER_AREAS, ...EXACER_PAQUETES],
  "Acredita-Bach": [
    // Diagnóstico
    "acredita-bach-nem-diagnostico",

    // Simuladores generales
    "acredita-bach-nem-simulador-1-parte-1",
    "acredita-bach-nem-simulador-1-parte-2",
    "acredita-bach-nem-simulador-2-parte-1",
    "acredita-bach-nem-simulador-2-parte-2",
    "acredita-bach-nem-simulador-3-parte-1",
    "acredita-bach-nem-simulador-3-parte-2",

    // Paquete de simuladores generales
    "paquete-3-simuladores-acredita-bach-nem",

    // Simuladores por área
    "acredita-bach-nem-pensamiento-matematico",
    "acredita-bach-nem-cultura-digital",
    "acredita-bach-nem-conciencia-historica",
    "acredita-bach-nem-humanidades",
    "acredita-bach-nem-ciencias-naturales-experimentales-y-tecnologia",
    "acredita-bach-nem-lengua-y-comunicacion",
    "acredita-bach-nem-ciencias-sociales",

    // Paquete de todos los simuladores
    "paquete-10-simuladores-acredita-bach-nem",
  ],

  "EXANI III": [
    // Diagnóstico
    "exani-iii-diagnostico",

    // Simuladores generales
    "simulador-exani-iii-1",
    "simulador-exani-iii-2",
    "simulador-exani-iii-3",

    // Paquete de simuladores generales
    "paquete-3-simuladores-exani-iii",

    // Simuladores por área
    "exani-iii-metodologia-de-la-investigacion",
    "exani-iii-comprension-lectora",
    "exani-iii-redaccion-indirecta",
    "exani-iii-pensamiento-matematico",

    // Paquete de todos los simuladores
    "paquete-7-simuladores-exani-iii",
  ],
};