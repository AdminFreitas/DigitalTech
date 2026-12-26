import { Link } from "@tanstack/react-router";
import type { RadarListResult } from "@/types/radar";
import { RadarCard } from "./RadarCard";

export function RadarHomeSection({ result }: { result: RadarListResult }) {
  const [featured, ...others] = result.ok ? result.items : [];

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[color:var(--primary-cyan)]">
            Tendências e sinais
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">
            Radar Tech
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Acompanhe assuntos de tecnologia identificados e analisados a partir de fontes públicas.
          </p>
        </div>
        <Link
          to="/radar-tech"
          className="text-sm font-semibold text-[color:var(--primary-cyan)] hover:underline"
        >
          Acessar Radar Tech →
        </Link>
      </div>

      {!result.ok ? (
        <p className="rounded-xl border border-[var(--glass-border)] p-5 text-sm text-[var(--text-secondary)]">
          Não foi possível carregar as atualizações do Radar neste momento.
        </p>
      ) : result.items.length === 0 ? (
        <p className="rounded-xl border border-[var(--glass-border)] p-5 text-sm text-[var(--text-secondary)]">
          Ainda não há atualizações aprovadas para exibição.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <RadarCard item={featured} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {others.slice(0, 2).map((item) => (
              <Link
                key={item.id}
                to="/radar-tech/$id"
                params={{ id: item.id }}
                className="group flex min-h-[132px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:border-[color:var(--primary-cyan)]/50"
              >
                {item.imagem_url ? (
                  <img
                    src={item.imagem_url}
                    alt={item.imagem_alt || item.title}
                    loading="lazy"
                    className="w-[34%] min-w-[110px] object-cover"
                  />
                ) : (
                  <div className="w-[34%] min-w-[110px] bg-[linear-gradient(135deg,#13243c,#0b1020)]" />
                )}
                <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--primary-cyan)]">
                    {item.categoria || "Radar Tech"}
                  </p>
                  <h3 className="mt-2 line-clamp-3 text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary-cyan)]">
                    {item.title}
                  </h3>
                  <span className="mt-2 text-[10px] text-[var(--text-muted)]">Ver análise →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
