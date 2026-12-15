import { Link } from "@tanstack/react-router";
import type { RadarListResult } from "@/types/radar";
import { RadarCard } from "./RadarCard";

export function RadarHomeSection({ result }: { result: RadarListResult }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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
        <div className="grid gap-4 md:grid-cols-3">
          {result.items.map((item) => (
            <RadarCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
