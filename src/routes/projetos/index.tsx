import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/projetos/")({
  head: () => ({
    meta: [
      { title: "Projetos em desenvolvimento — DigitalTech" },
      {
        name: "description",
        content:
          "Página institucional em construção. Projetos e aplicações do DigitalTech serão apresentados quando estiverem disponíveis.",
      },
      { name: "robots", content: "noindex,follow" },
      { property: "og:title", content: "Projetos em desenvolvimento — DigitalTech" },
      {
        property: "og:description",
        content: "Diretório de projetos do DigitalTech em construção.",
      },
      { property: "og:url", content: "https://www.digitaltech.digital/projetos" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/projetos" }],
  }),
  component: ProjetosPage,
});

function ProjetosPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 pt-28 pb-24">
      <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
        Projetos
      </div>

      <h1 className="mt-2 font-display text-4xl font-bold text-[var(--text-primary)]">
        Projetos
      </h1>

      <p className="mt-4 max-w-2xl text-[15px] text-[var(--text-secondary)]">
        Esta página está em construção. Projetos e aplicações serão apresentados
        aqui somente quando estiverem disponíveis para consulta ou utilização.
      </p>

      <div className="mt-12 rounded-2xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.55)] p-8 backdrop-blur-md">
        <h2 className="text-xl font-semibold text-[var(--text-primary)]">
          Em construção
        </h2>

        <p className="mt-3 text-[var(--text-secondary)]">
          Em breve esta página exibirá todos os projetos publicados.
        </p>
      </div>
    </main>
  );
}