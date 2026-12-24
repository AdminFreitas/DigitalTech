import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { enviarContato } from "@/lib/leads";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — DIGITALTECH" },
      {
        name: "description",
        content: "Fale com a equipe do DIGITALTECH: pautas, parcerias, correções e dúvidas.",
      },
      { property: "og:title", content: "Contato — DIGITALTECH" },
      { property: "og:description", content: "Fale com a equipe do DIGITALTECH." },
      { property: "og:url", content: "/contato" },
    ],
    links: [{ rel: "canonical", href: "/contato" }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    setEnviando(true);
    setErro("");
    setEnviado(false);

    try {
      await enviarContato({
        data: {
          nome: String(dados.get("nome") ?? ""),
          email: String(dados.get("email") ?? ""),
          assunto: String(dados.get("assunto") ?? ""),
          mensagem: String(dados.get("mensagem") ?? ""),
          consentimentoContato: dados.get("consentimento_contato") === "on",
          honeypot: String(dados.get("_gotcha") ?? ""),
          requestId: crypto.randomUUID(),
        },
      });
      form.reset();
      setEnviado(true);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível enviar sua mensagem.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-2xl px-6 pt-[var(--header-clearance)] pb-24">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
          Contato
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Vamos conversar</h1>
        <p className="mt-3 text-[15px] text-[var(--text-secondary)] leading-relaxed">
          Pautas, parcerias, correções ou só um oi — escolha o assunto certo e a gente responde em
          até 3 dias úteis.
        </p>

        {enviado && (
          <div role="status" className="mt-8 rounded-xl border border-[color:var(--secondary-jade)]/40 bg-[color:var(--secondary-jade)]/10 p-4 text-[14px] text-[var(--text-primary)]">
            Mensagem enviada. Obrigado pelo contato — vamos responder em breve.
          </div>
        )}
        {erro && (
          <div role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-[14px] text-[var(--text-primary)]">
            {erro}
          </div>
        )}

        <form onSubmit={enviarFormulario} className="mt-10 space-y-5">
          <input
            type="text"
            name="_gotcha"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px opacity-0"
          />

          <Field label="Nome" name="nome" maxLength={80} required />
          <Field label="E-mail" name="email" type="email" maxLength={120} required />
          <Field label="Assunto" name="assunto" maxLength={120} required />
          <div>
            <label
              className="mb-2 block text-[13px] text-[var(--text-secondary)]"
              htmlFor="mensagem"
            >
              Mensagem
            </label>
            <textarea
              id="mensagem"
              name="mensagem"
              maxLength={2000}
              minLength={5}
              required
              rows={6}
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.55)] px-4 py-3 text-[14px] text-[var(--text-primary)] outline-none transition-colors focus:border-[color:var(--primary-cyan)]"
            />
          </div>

          <label className="flex items-start gap-3 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            <input
              type="checkbox"
              name="consentimento_contato"
              required
              className="mt-1"
            />
            <span>Autorizo o DigitalTech a utilizar meus dados para responder a esta mensagem.</span>
          </label>

          <button
            type="submit"
            disabled={enviando}
            className="inline-flex items-center justify-center rounded-full bg-[color:var(--primary-cyan)] px-6 py-2.5 text-[14px] font-semibold text-[var(--bg-primary)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar mensagem"}
          </button>
        </form>
      </main>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  maxLength,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  maxLength?: number;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-[13px] text-[var(--text-secondary)]">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        maxLength={maxLength}
        required={required}
        className="w-full rounded-xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.55)] px-4 py-3 text-[14px] text-[var(--text-primary)] outline-none transition-colors focus:border-[color:var(--primary-cyan)]"
      />
    </div>
  );
}
