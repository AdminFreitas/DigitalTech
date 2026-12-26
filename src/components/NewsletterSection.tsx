import { useLayoutEffect, useRef, useState } from "react";
import { cadastrarAssinante } from "@/lib/assinantes";
import { Link } from "@tanstack/react-router";
import { MessageCircle, Mail } from "lucide-react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { GlassInput, GlassInputError } from "@/components/liquid-glass/glass-input";
import { followGlass } from "@/components/liquid-glass/glass-layer";

type Canal = "email" | "whatsapp";

export function NewsletterSection() {
  const [canal, setCanal] = useState<Canal>("email");
  const [valor, setValor] = useState("");
  const [nome, setNome] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const [missing, setMissing] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const room = missing || mismatch;
  const slot = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (slot.current) followGlass(slot.current);
  }, [room]);

  const submitInscricao = async (): Promise<boolean> => {
    if (!valor.trim()) {
      setErro("Preencha o campo obrigatório.");
      return false;
    }
    if (canal === "email" && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(valor)) {
      setErro("E-mail inválido.");
      return false;
    }
    if (!consentimento) {
      setErro("Autorize o uso dos dados para receber as comunicações.");
      return false;
    }

    setErro("");
    setEnviado(false);
    setEnviando(true);
    try {
      const resultado = await cadastrarAssinante({
        data: {
          nome: nome.trim() || "Assinante",
          email: canal === "email" ? valor.trim() : undefined,
          telefone: canal === "whatsapp" ? valor.trim() : undefined,
          receberEmail: canal === "email",
          receberWhatsapp: canal === "whatsapp",
          consentimento,
          origem: "footer",
        },
      });
      if (resultado.ok) {
        setEnviado(true);
        setValor("");
        setNome("");
        setConsentimento(false);
        return true;
      }
      setErro(resultado.mensagem);
      return false;
    } catch {
      setErro("Não foi possível concluir a inscrição. Tente novamente.");
      return false;
    } finally {
      setEnviando(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitInscricao();
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-title"
      className="border-b border-[var(--glass-border)]"
    >
      <div className="mx-auto max-w-6xl px-6 pt-0 pb-3">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 id="newsletter-title" className="text-2xl font-bold text-[var(--text-primary)]">
              Fique por dentro das novidades
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Receba as principais notícias do DigitalTech por e-mail ou WhatsApp.
            </p>
          </div>

          <form className="space-y-3 @container" onSubmit={handleSubmit}>
            <div className="flex w-fit overflow-hidden rounded-lg border border-[var(--glass-border)]">
              <button
                type="button"
                aria-pressed={canal === "email"}
                onClick={() => {
                  setCanal("email");
                  setValor("");
                  setErro("");
                }}
                className={canal === "email" ? "px-4 py-2 text-sm font-bold" : "px-4 py-2 text-sm"}
              >
                <Mail className="mr-2 inline h-4 w-4" />
                E-mail
              </button>
              <button
                type="button"
                aria-pressed={canal === "whatsapp"}
                onClick={() => {
                  setCanal("whatsapp");
                  setValor("");
                  setErro("");
                }}
                className={
                  canal === "whatsapp" ? "px-4 py-2 text-sm font-bold" : "px-4 py-2 text-sm"
                }
              >
                <MessageCircle className="mr-2 inline h-4 w-4" />
                WhatsApp
              </button>
            </div>

            <div className="flex flex-col gap-3 @md:flex-row @md:items-start">
              <label className="sr-only" htmlFor="footer-nome">
                Nome (opcional)
              </label>
              <input
                id="footer-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome (opcional)"
                maxLength={100}
                className="h-12 min-w-0 flex-1 rounded-xl border border-[var(--glass-border)] bg-transparent px-4 text-sm"
              />
              <Field name="contato" className="relative min-w-0 @md:flex-1">
                <FieldLabel className="sr-only">
                  {canal === "email" ? "Seu e-mail" : "Seu WhatsApp"}
                </FieldLabel>
                <GlassInput
                  id="footer-contato"
                  name="contato"
                  value={valor}
                  onValueChange={(next) => setValor(next)}
                  type={canal === "email" ? "email" : "tel"}
                  placeholder={canal === "email" ? "Seu e-mail" : "Seu WhatsApp"}
                  required
                  maxLength={160}
                  size="lg"
                  clearLabel={canal === "email" ? "Limpar e-mail" : "Limpar WhatsApp"}
                  start={
                    canal === "email" ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MessageCircle className="h-4 w-4" />
                    )
                  }
                  className="w-full"
                />
                <div className="absolute inset-x-0 top-full mt-2">
                  <GlassInputError match="valueMissing" onShownChange={setMissing}>
                    Preencha o campo obrigatório.
                  </GlassInputError>
                  {canal === "email" && (
                    <GlassInputError match="typeMismatch" onShownChange={setMismatch}>
                      Informe um endereço de e-mail válido.
                    </GlassInputError>
                  )}
                </div>
              </Field>
              <div
                ref={slot}
                className={`@max-md:self-center transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${room ? "@max-md:translate-y-11" : ""}`}
              >
                <GlassActionButton
                  type="button"
                  size="lg"
                  material="tinted"
                  className={
                    canal === "whatsapp"
                      ? "bg-[#25D366] text-[#075E54]"
                      : "bg-[var(--primary-cyan)] text-[var(--bg-primary)]"
                  }
                  pendingLabel="Inscrevendo..."
                  successLabel="Inscrição registrada"
                  errorLabel="Falha ao inscrever — tente novamente"
                  disabled={enviando}
                  icon={
                    canal === "whatsapp" ? (
                      <MessageCircle className="h-4 w-4" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )
                  }
                  onAction={async () => {
                    const form = slot.current?.closest("form");
                    if (form && !form.reportValidity()) {
                      throw new Error("Verifique os campos obrigatórios.");
                    }
                    const ok = await submitInscricao();
                    if (!ok) throw new Error("Inscrição não concluída");
                  }}
                >
                  Inscrever
                </GlassActionButton>
              </div>
            </div>

            <label className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={consentimento}
                onChange={(e) => setConsentimento(e.target.checked)}
                required
                className="mt-0.5"
              />
              <span>
                Autorizo o armazenamento dos meus dados para receber comunicações pelo canal
                escolhido. Posso solicitar o cancelamento a qualquer momento. Consulte a{" "}
                <Link to="/politica-de-privacidade" className="underline">
                  Política de Privacidade
                </Link>
              </span>
            </label>

            {erro && (
              <p role="alert" className="text-xs text-red-400">
                {erro}
              </p>
            )}
            {enviado && (
              <p role="status" className="text-xs text-[var(--secondary-jade)]">
                Inscrição registrada com sucesso.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
