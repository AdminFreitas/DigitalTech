import { Link } from "@tanstack/react-router";
import type { RadarListResult } from "@/types/radar";
import { EditorialHighlights } from "@/components/editorial/EditorialHighlights";
import { formatarDataRadar, rotuloClassificacao, urlImagemSegura } from "@/lib/radar-format";

export function RadarHomeSection({
  result,
  compactSpacing = false,
}: {
  result: RadarListResult;
  compactSpacing?: boolean;
}) {
  const [featured, ...others] = result.ok ? result.items : [];

  return (
    <section
      className={`mx-auto max-w-7xl px-5 md:px-8 ${compactSpacing ? "pt-0 pb-3" : "py-8 md:py-10"}`}
    >
      <div
        className={`${compactSpacing ? "mb-0" : "mb-2"} flex flex-wrap items-end justify-between gap-4`}
      >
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
        <EditorialHighlights
          label="Radar Tech em destaque"
          compactSpacing
          featured={{
            href: `/radar-tech/${featured.id}`,
            title: featured.title,
            category: featured.categoria || "Radar Tech",
            image: urlImagemSegura(featured.imagem_url),
            summary: featured.resumo,
            meta: `Atualizado em ${formatarDataRadar(featured.data_atualizacao)} · ${rotuloClassificacao(featured.classificacao)}`,
          }}
          secondary={others.slice(0, 2).map((item) => ({
            href: `/radar-tech/${item.id}`,
            title: item.title,
            category: item.categoria || "Radar Tech",
            image: urlImagemSegura(item.imagem_url),
            summary: item.resumo,
            meta: formatarDataRadar(item.data_atualizacao),
          }))}
        />
      )}
    </section>
  );
}
