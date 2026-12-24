import { Link } from "@tanstack/react-router";
import type { RadarUpdateSummary } from "@/types/radar";
import { formatarDataRadar, isoDateTimeRadar, rotuloClassificacao, urlImagemSegura } from "@/lib/radar-format";

export function RadarCard({ item }: { item: RadarUpdateSummary }) {
  const imagemUrl = item.imagem_url ? urlImagemSegura(item.imagem_url) : null;

  return (
    <Link
      to="/radar-tech/$id"
      params={{ id: item.id }}
      className="group block rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-5 transition hover:-translate-y-0.5 hover:border-[color:var(--primary-cyan)]/50"
    >
      {imagemUrl && (
        <img
          src={imagemUrl}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="mb-4 aspect-[16/9] w-full rounded-xl object-cover"
        />
      )}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
        {item.categoria && (
          <span className="rounded-full bg-[color:var(--primary-cyan)]/10 px-2.5 py-1 text-[color:var(--primary-cyan)]">
            {item.categoria}
          </span>
        )}
        <span className="text-[var(--text-muted)]">{rotuloClassificacao(item.classificacao)}</span>
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)] transition group-hover:text-[color:var(--primary-cyan)]">
        {item.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        {item.resumo}
      </p>
      <time
        dateTime={isoDateTimeRadar(item.data_atualizacao)}
        className="mt-4 block text-xs text-[var(--text-muted)]"
      >
        Atualizado em {formatarDataRadar(item.data_atualizacao)}
      </time>
      {imagemUrl && <span className="mt-2 block text-[11px] text-[var(--text-muted)]">Créditos e licença na análise completa</span>}
      <span className="mt-4 inline-flex text-sm font-medium text-[color:var(--primary-cyan)]">
        Ver análise →
      </span>
    </Link>
  );
}
