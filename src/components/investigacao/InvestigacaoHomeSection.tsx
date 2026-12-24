import { Link } from "@tanstack/react-router";

export function InvestigacaoHomeSection() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
      <Link
        to="/investigacao-digital"
        search={{ pagina: 1 }}
        className="group relative isolate block min-h-[230px] overflow-hidden rounded-3xl border border-[#991b1b]/75 bg-[#100609] shadow-[0_18px_60px_rgba(127,29,29,.18)] transition hover:border-[#ef4444] md:min-h-[270px]"
      >
        <img src="/images/covers/investigacao-digital-cadeado-circuitos.webp" srcSet="/images/covers/investigacao-digital-cadeado-circuitos-mobile.webp 720w, /images/covers/investigacao-digital-cadeado-circuitos.webp 1672w" sizes="(max-width: 768px) 100vw, 1200px" alt="Cadeado vermelho sobre fundo de código binário, imagem enviada pelo usuário para representar segurança e conteúdo oculto" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.025]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(5,5,9,.96)_0%,rgba(12,5,9,.84)_48%,rgba(20,3,8,.2)_100%)]" />
        <div className="relative flex min-h-[230px] flex-col justify-center p-7 md:min-h-[270px] md:p-10">
          <span className="inline-flex w-fit items-center gap-2 rounded border border-red-500/55 bg-red-950/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.22em] text-red-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> Investigação especial
          </span>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[.25em] text-amber-300">Dossiês · Evidências · Análises</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-white md:text-4xl">Investigação Digital</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 md:text-base">Bastidores, descobertas e assuntos que exigem um olhar investigativo. Informação sob análise, sem conclusões precipitadas.</p>
          <span className="mt-5 inline-flex w-fit items-center gap-2 border-b border-amber-300/60 pb-1 text-sm font-bold text-amber-200 transition group-hover:text-white">Acessar investigações <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    </section>
  );
}
