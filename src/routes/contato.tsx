import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { registrarLeadServico } from "@/lib/leads";
import { MessageCircle } from "lucide-react";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";

const whatsappUrl =
  "https://wa.me/5521983333376?text=" +
  encodeURIComponent("Olá! Acessei o DigitalTech e gostaria de conversar sobre um serviço.");

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato e Orçamentos | DigitalTech" },
      {
        name: "description",
        content: "Entre em contato com o DigitalTech para solicitar orçamento, apresentar um projeto ou enviar uma mensagem.",
      },
      { property: "og:title", content: "Contato e Orçamentos | DigitalTech" },
      { property: "og:description", content: "Fale com o DigitalTech sobre seu projeto." },
      { property: "og:url", content: "https://www.digitaltech.digital/contato" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/contato" }],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  const [enviando, setEnviando] = useState(false);
  const [sent, setSent] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    setEnviando(true);
    setErro("");

    try {
      const resultado = await registrarLeadServico({
        data: {
          nome: String(dados.get("nome") ?? ""),
          email: String(dados.get("email") ?? ""),
          telefone: String(dados.get("telefone") ?? ""),
          servico: String(dados.get("assunto") ?? ""),
          mensagem: String(dados.get("mensagem") ?? ""),
          consentimento: dados.get("consentimento") === "on",
          website: String(dados.get("website") ?? ""),
          requestId: crypto.randomUUID(),
        },
      });
      if (resultado.ok) {
        setSent(true);
        form.reset();
      }
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível enviar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-2xl px-6 pt-[var(--header-clearance)] pb-24">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
          Contato e orçamento
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Vamos conversar sobre seu projeto</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
          Descreva o que precisa. Sua solicitação será registrada no atendimento comercial do DigitalTech para avaliação.
        </p>

        {sent && (
          <div role="status" className="mt-8 rounded-xl border border-[color:var(--secondary-jade)]/40 bg-[color:var(--secondary-jade)]/10 p-4 text-[14px] text-[var(--text-primary)]">
            Solicitação registrada. Obrigado pelo contato! Retornaremos assim que possível.
          </div>
        )}
        {erro && (
          <div role="alert" className="mt-8 rounded-xl border border-red-400/40 bg-red-400/10 p-4 text-[14px] text-[var(--text-primary)]">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[10000px] h-px w-px opacity-0"
          />

          <Field label="Nome" name="nome" maxLength={100} required />
          <Field label="E-mail" name="email" type="email" maxLength={160} required />
          <Field label="WhatsApp (opcional)" name="telefone" type="tel" maxLength={20} />

          <div>
            <label className="mb-2 block text-[13px] text-[var(--text-secondary)]" htmlFor="assunto">
              Serviço ou assunto
            </label>
            <select
              id="assunto"
              name="assunto"
              required
              defaultValue=""
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.55)] px-4 py-3 text-[14px] text-[var(--text-primary)] outline-none focus:border-[color:var(--primary-cyan)]"
            >
              <option value="" disabled>Selecione uma opção</option>
              <option>Criação de sites e landing pages</option>
              <option>Automação de processos com Python</option>
              <option>Banco de dados e SQL</option>
              <option>Desenvolvimento de sistemas web</option>
              <option>Infraestrutura e suporte tecnológico</option>
              <option>Outro assunto, parceria ou pauta</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[13px] text-[var(--text-secondary)]" htmlFor="mensagem">
              Conte o que você precisa
            </label>
            <textarea
              id="mensagem"
              name="mensagem"
              maxLength={3000}
              minLength={10}
              required
              rows={6}
              className="w-full rounded-xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.55)] px-4 py-3 text-[14px] text-[var(--text-primary)] outline-none transition-colors focus:border-[color:var(--primary-cyan)]"
            />
          </div>

          <label className="flex items-start gap-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            <input name="consentimento" type="checkbox" required className="mt-0.5 accent-[var(--primary-cyan)]" />
            <span>Autorizo o uso dos dados informados para que o DigitalTech entre em contato e responda à minha solicitação. Consulte a <a className="underline hover:text-[var(--text-primary)]" href="/politica-de-privacidade">Política de Privacidade</a>.</span>
          </label>

          <button
            type="submit"
            disabled={enviando}
            className="inline-flex items-center justify-center rounded-full bg-[color:var(--primary-cyan)] px-6 py-3 text-[14px] font-semibold text-[var(--bg-primary)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? "Enviando..." : "Enviar solicitação"}
          </button>
        </form>

        <div className="mt-10 border-t border-[var(--glass-border)] pt-7">
          <p className="text-sm text-[var(--text-secondary)]">Prefere conversar diretamente?</p>
          <GlassActionButton
            size="lg"
            material="tinted"
            className="mt-3 bg-[#25D366] text-[#075E54]"
            pendingLabel="Abrindo WhatsApp..."
            successLabel="WhatsApp aberto"
            errorLabel="Tentar novamente"
            icon={<MessageCircle className="h-4 w-4" />}
            onAction={() => {
              window.open(whatsappUrl, "_blank", "noopener,noreferrer");
              return Promise.resolve();
            }}
          >
            Conversar pelo WhatsApp
          </GlassActionButton>
        </div>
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
