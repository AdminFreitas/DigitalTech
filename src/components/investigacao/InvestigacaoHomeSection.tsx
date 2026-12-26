import { Link } from "@tanstack/react-router";

export function InvestigacaoHomeSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
      <Link
        to="/investigacao-digital"
        search={{ pagina: 1 }}
        className="group relative isolate block min-h-[230px] overflow-hidden rounded-3xl border border-[#991b1b]/75 bg-[#100609] shadow-[0_18px_60px_rgba(127,29,29,.18)] transition hover:border-[#ef4444] md:min-h-[270px]"
      >
        <img
          src="/images/covers/investigacao-digital-cadeado-circuitos.webp"
          srcSet="/images/covers/investigacao-digital-cadeado-circuitos-mobile.webp 720w, /images/covers/investigacao-digital-cadeado-circuitos.webp 1672w"
          sizes="(max-width: 768px) 100vw, 1200px"
          alt="Cadeado vermelho sobre fundo de código binário, imagem enviada pelo usuário para representar segurança e conteúdo oculto"
          className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,9,.68)_0%,rgba(12,5,9,.42)_45%,rgba(20,3,8,.06)_100%)]" />
        <div className="relative flex min-h-[230px] flex-col justify-center p-5 md:min-h-[270px] md:p-8">
          <div className="max-w-[min(100%,42rem)]">
            <span className="inline-flex w-fit items-center gap-2 rounded border border-red-500/55 bg-red-950/65 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.22em] text-red-200 backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              Investigação especial
            </span>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[.25em] text-amber-300">
              Dossiês · Evidências · Análises
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white md:text-4xl">
              Investigação Digital
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-white/85 md:mt-3 md:text-sm">
              Bastidores, descobertas e assuntos que exigem um olhar investigativo. Informação sob
              análise, sem conclusões precipitadas.
            </p>
            <span className="mt-4 inline-flex w-fit items-center gap-2 border-b border-amber-300/60 pb-1 text-xs font-bold text-amber-200 transition group-hover:text-white md:text-sm">
              Acessar investigações <span aria-hidden="true">→</span>
            </span>
          </div>
        </div>
      </Link>
    </section>
  );
}
