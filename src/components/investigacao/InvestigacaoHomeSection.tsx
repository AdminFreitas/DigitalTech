import { Link } from "@tanstack/react-router";

type Item = {
  id: number;
  titulo: string;
  slug: string;
  resumo: string;
  subcategoria: string;
  data_publicacao: string | Date;
  imagem_url: string | null;
  imagem_alt: string | null;
  editoria_destaque: boolean;
};

export function InvestigacaoHomeSection({ items }: { items: Item[] }) {
  if (!items.length) return null;

  const featured = items.find((item) => item.editoria_destaque);
  const cards = items.filter((item) => item.id !== featured?.id);

  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[.24em] text-[#a99cff]">
            Dossiês e análises
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">
            Investigação Digital
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
            Investigações, descobertas e análises aprofundadas sobre os bastidores da tecnologia e
            do mundo digital.
          </p>
        </div>
        <Link
          to="/investigacao-digital"
          search={{ pagina: 1 }}
          className="text-sm font-semibold text-[#a99cff] hover:underline"
        >
          Ver todas as investigações →
        </Link>
      </div>

      {featured && (
        <Link
          to="/investigacao-digital/$slug"
          params={{ slug: featured.slug }}
          search={{ pagina: 1 }}
          className="mb-5 grid overflow-hidden rounded-2xl border border-[#8b7cff]/35 bg-[var(--bg-card)] md:grid-cols-2"
        >
          {featured.imagem_url && (
            <img
              src={featured.imagem_url}
              alt={featured.imagem_alt || featured.titulo}
              className="h-full min-h-52 w-full object-cover"
            />
          )}
          <div className="p-6">
            <p className="text-xs font-bold uppercase text-[#a99cff]">
              Destaque editorial · {featured.subcategoria}
            </p>
            <h3 className="mt-3 font-display text-xl font-bold">{featured.titulo}</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{featured.resumo}</p>
            <time className="mt-4 block text-xs text-[var(--text-muted)]">
              {new Date(featured.data_publicacao).toLocaleDateString("pt-BR")}
            </time>
          </div>
        </Link>
      )}

      {cards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.slice(0, 3).map((item) => (
            <Link
              key={item.id}
              to="/investigacao-digital/$slug"
              params={{ slug: item.slug }}
              search={{ pagina: 1 }}
              className="overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] transition hover:-translate-y-0.5 hover:border-[#8b7cff]/50"
            >
              {item.imagem_url && (
                <img
                  src={item.imagem_url}
                  alt={item.imagem_alt || item.titulo}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-5">
                <p className="text-[10px] font-bold uppercase text-[#a99cff]">
                  {item.subcategoria}
                </p>
                <h3 className="mt-2 font-semibold">{item.titulo}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {item.resumo}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
