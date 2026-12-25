import { Link } from "@tanstack/react-router";
import type { Noticia } from "./dados";
import { normalizarTempoLeitura } from "@/lib/reading-time";

const ACCENTS = [
  "var(--primary-cyan)",
  "var(--secondary-jade)",
  "var(--accent-amber)",
];

function corCategoria(categoria: string) {
  let hash = 0;
  for (let i = 0; i < categoria.length; i++) {
    hash = (hash * 31 + categoria.charCodeAt(i)) >>> 0;
  }
  return ACCENTS[hash % ACCENTS.length];
}

function NewsImage({
  src,
  compact = false,
}: {
  src: string;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-secondary)]"
          : "h-48 w-full overflow-hidden bg-[var(--bg-secondary)]"
      }
    >
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full bg-[radial-gradient(circle_at_30%_20%,rgba(61,220,151,.18),transparent_55%),linear-gradient(135deg,#14243a,#0b1020)]"
        />
      )}
    </div>
  );
}

export function NewsCardGrande({ n }: { n: Noticia }) {
  const cor = corCategoria(n.categoria);
  const tempoLeitura = normalizarTempoLeitura(n.tempoLeitura);

  return (
    <Link
      to="/noticias/$slug"
      params={{ slug: n.slug }}
      className="group block overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:-translate-y-1 hover:border-[var(--primary-cyan)]/40"
    >
      <NewsImage src={n.coverImage} />
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
            style={{
              color: cor,
              backgroundColor: `color-mix(in srgb, ${cor} 15%, transparent)`,
            }}
          >
            {n.categoriaLabel}
          </span>
          {n.fonte ? (
            <span className="text-xs text-[var(--text-muted)]">
              {n.fonte}
            </span>
          ) : null}
        </div>
        <h2 className="font-display text-lg font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--primary-cyan)]">
          {n.titulo}
        </h2>
        {n.resumo ? (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-[var(--text-secondary)]">
            {n.resumo}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <time dateTime={n.dataISO}>{n.data}</time>
          {tempoLeitura ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{tempoLeitura} de leitura</span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export function NewsCardPequeno({ n }: { n: Noticia }) {
  const cor = corCategoria(n.categoria);
  const tempoLeitura = normalizarTempoLeitura(n.tempoLeitura);

  return (
    <Link
      to="/noticias/$slug"
      params={{ slug: n.slug }}
      className="group flex gap-3 rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] p-3 transition hover:border-[var(--primary-cyan)]/40"
    >
      <NewsImage src={n.coverImage} compact />
      <div className="min-w-0 flex-1 py-1">
        <span
          className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
          style={{
            color: cor,
            backgroundColor: `color-mix(in srgb, ${cor} 15%, transparent)`,
          }}
        >
          {n.categoriaLabel}
        </span>
        <h3 className="mt-2 text-sm font-semibold leading-snug text-[var(--text-primary)] group-hover:text-[var(--primary-cyan)]">
          {n.titulo}
        </h3>
        {n.resumo ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {n.resumo}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-[var(--text-muted)]">
          <time dateTime={n.dataISO}>{n.data}</time>
          {tempoLeitura ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{tempoLeitura} de leitura</span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
