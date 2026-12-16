export function formatarDataRadar(value: string | Date | null | undefined): string {
  if (!value) return "Data não informada";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "Data não informada";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}

const CLASSIFICACOES: Record<string, string> = {
  sinal_emergente: "Sinal emergente",
  tendencia_identificada: "Tendência identificada",
  tendencia_em_crescimento: "Tendência em crescimento",
  tendencia_consolidada: "Tendência consolidada",
  hipotese_em_observacao: "Hipótese em observação",
  evidencia_insuficiente: "Evidência insuficiente",
};

export function rotuloClassificacao(value: string | null | undefined): string {
  if (!value) return "Classificação não informada";
  return CLASSIFICACOES[value] ?? value.replaceAll("_", " ");
}

export function urlFonteSegura(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function isoDateTimeRadar(value: string | Date): string | undefined {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function urlImagemSegura(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}
