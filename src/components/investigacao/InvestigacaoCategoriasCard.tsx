import { Link } from "@tanstack/react-router";
import { SUBCATEGORIAS_INVESTIGACAO } from "@/lib/investigacoes";

export function InvestigacaoCategoriasCard() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
      <div className="group relative isolate flex min-h-[230px] items-center overflow-hidden rounded-3xl border border-[#991b1b]/75 bg-[#100609] shadow-[0_18px_60px_rgba(127,29,29,.18)] md:min-h-[270px]">
        <img
          src="/images/covers/investigacao-digital-cadeado-circuitos.webp"
          srcSet="/images/covers/investigacao-digital-cadeado-circuitos-mobile.webp 720w, /images/covers/investigacao-digital-cadeado-circuitos.webp 1672w"
          sizes="(max-width: 768px) 100vw, 1200px"
          alt="Cadeado vermelho sobre fundo de código binário"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.025]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,9,.96)_0%,rgba(12,5,9,.88)_58%,rgba(20,3,8,.38)_100%)]" />
        <div className="relative w-full p-6 md:p-10">
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-amber-300">
            Dossiês · Evidências · Análises
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-white md:text-3xl">
            Explore as editorias
          </h2>
          <nav
            aria-label="Editorias de Investigação Digital"
            className="mt-5 grid max-w-4xl grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3"
          >
            {SUBCATEGORIAS_INVESTIGACAO.map((category) => (
              <Link
                key={category.slug}
                to="/investigacao-digital/$slug"
                params={{ slug: category.slug }}
                search={{ pagina: 1 }}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-amber-200/45 bg-black/45 px-3 py-2 text-center text-xs font-bold text-amber-100 backdrop-blur-sm transition hover:border-amber-200 hover:bg-red-950/80 hover:text-white md:px-4 md:text-sm"
              >
                {category.nome}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
