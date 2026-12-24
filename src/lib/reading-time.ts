export function normalizarTempoLeitura(valor: unknown): string | null {
  let entrada: string;

  if (typeof valor === "number") {
    if (!Number.isFinite(valor) || valor <= 0) return null;
    entrada = String(valor);
  } else if (typeof valor === "string") {
    entrada = valor.trim();
  } else {
    return null;
  }

  const correspondencia = entrada.match(
    /^(\d+(?:[.,]\d+)?)\s*(?:min(?:uto)?s?)?(?:\s+de\s+leitura)?$/i,
  );
  if (!correspondencia) return null;

  const minutos = Number(correspondencia[1].replace(",", "."));
  if (!Number.isFinite(minutos) || minutos <= 0) return null;

  return String(Math.max(1, Math.round(minutos))) + " min";
}
