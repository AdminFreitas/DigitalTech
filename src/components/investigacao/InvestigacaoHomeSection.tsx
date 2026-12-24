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
      <div className="relative isolate mb-7 overflow-hidden rounded-3xl border border-[#7f1d1d]/70 bg-[#10090c]">
        <img
          src="/images/investigacao-digital-cover.svg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,8,12,.98)_0%,rgba(12,8,12,.88)_55%,rgba(15,7,10,.35)_100%)]" />
        <div className="relative flex flex-wrap items-end justify-between gap-5 p-6 md:p-9">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded border border-[#ef4444]/45 bg-[#450a0a]/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-[.2em] text-[#fca5a5]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
              Arquivos sob investigação
            </p>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[.24em] text-[#fbbf24]">
              Dossiês · Evidências · Análises
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white md:text-3xl">
              Investigação Digital
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Bastidores, descobertas e assuntos que exigem um olhar investigativo.
            </p>
          </div>
          <Link
            to="/investigacao-digital"
            search={{ pagina: 1 }}
            className="rounded-md border border-[#fbbf24]/50 bg-black/50 px-4 py-2.5 text-sm font-bold text-[#fde68a] transition hover:bg-[#7f1d1d]/70 hover:text-white"
          >
            Acessar investigações →
          </Link>
        </div>
      </div>

      {featured && (
        <Link
          to="/investigacao-digital/$slug"
          params={{ slug: featured.slug }}
          search={{ pagina: 1 }}
          className="mb-5 grid overflow-hidden rounded-2xl border border-[#7f1d1d]/55 bg-[#120d11] transition hover:border-[#ef4444]/65 md:grid-cols-2"
        >
          {featured.imagem_url ? (
            <img
              src={featured.imagem_url}
              alt={featured.imagem_alt || featured.titulo}
              className="h-full min-h-52 w-full object-cover"
            />
          ) : (
            <img
              src="/images/investigacao-digital-cover.svg"
              alt=""
              aria-hidden="true"
              className="h-full min-h-52 w-full object-cover"
            />
          )}
          <div className="p-6">
            <p className="text-xs font-bold uppercase text-[#fbbf24]">
              Destaque editorial · {featured.subcategoria}
            </p>
            <h3 className="mt-3 font-display text-xl font-bold text-white">{featured.titulo}</h3>
            <p className="mt-2 text-sm text-white/65">{featured.resumo}</p>
            <time className="mt-4 block text-xs text-white/40">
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
              className="overflow-hidden rounded-2xl border border-[#6b202b]/45 bg-[#120d11] transition hover:-translate-y-0.5 hover:border-[#ef4444]/60"
            >
              {item.imagem_url ? (
                <img
                  src={item.imagem_url}
                  alt={item.imagem_alt || item.titulo}
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <img
                  src="/images/investigacao-digital-cover.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                />
              )}
              <div className="p-5">
                <p className="text-[10px] font-bold uppercase text-[#fbbf24]">{item.subcategoria}</p>
                <h3 className="mt-2 font-semibold text-white">{item.titulo}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-white/60">{item.resumo}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
