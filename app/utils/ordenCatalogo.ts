type GuiaResumen = { titulo: string; slug?: string };

function esGeneral(guia: GuiaResumen) {
  return /\b(?:general|completa)\b/i.test(guia.titulo) ||
    /(?:^|-)(?:general|completa)(?:-|$)/i.test(guia.slug ?? "");
}

export function generalesPrimero(a: GuiaResumen, b: GuiaResumen) {
  return Number(esGeneral(b)) - Number(esGeneral(a));
}

function prioridad(examen: string) {
  const nombre = examen.toLowerCase().replace(/[\s-]/g, "");
  if (nombre === "exaniiii") return 0;
  if (nombre === "acreditabach") return 1;
  return 2;
}

export function ordenarExamenes(a: string, b: string) {
  return prioridad(a) - prioridad(b) || a.localeCompare(b, "es");
}
