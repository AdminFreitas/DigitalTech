import { Link } from "@tanstack/react-router";
import type { RadarUpdateSummary } from "@/types/radar";
import {
  formatarDataRadar,
  isoDateTimeRadar,
  rotuloClassificacao,
  urlImagemSegura,
} from "@/lib/radar-format";

export function RadarCard({ item }: { item: RadarUpdateSummary }) {
  const imagem = urlImagemSegura(item.imagem_url);

  return (
    <Link
      to="/radar-tech/$id"
      params={{ id: item.id }}
      className="group block overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:-translate-y-0.5 hover:border-[color:var(--primary-cyan)]/50"
    >
      {imagem && (
        <div className="aspect-video overflow-hidden bg-[var(--bg-card)]">
          <img
            src={imagem}
            alt={item.imagem_alt || item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
          {item.categoria && (
            <span className="rounded-full bg-[color:var(--primary-cyan)]/10 px-2.5 py-1 text-[color:var(--primary-cyan)]">
              {item.categoria}
            </span>
          )}
          <span className="text-[var(--text-muted)]">
            {rotuloClassificacao(item.classificacao)}
          </span>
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
        {imagem && (
          <span className="mt-2 block text-[11px] text-[var(--text-muted)]">
            Crédito e licença disponíveis na análise completa
          </span>
        )}
        <span className="mt-4 inline-flex text-sm font-medium text-[color:var(--primary-cyan)]">
          Ver análise →
        </span>
      </div>
    </Link>
  );
}
