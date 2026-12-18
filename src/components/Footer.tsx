import { useState } from "react";
import { cadastrarAssinante } from "@/lib/assinantes";
import { Link } from "@tanstack/react-router";
import {
  Github,
  Linkedin,
  Instagram,
  Youtube,
  MessageCircle,
  Mail,
  ArrowUp,
} from "lucide-react";
import { CONSENT_OPEN_EVENT } from "@/lib/gtm";

type Canal = "email" | "whatsapp";

const socialLinks = [
  {
    href: "https://github.com/michelfreitasdev",
    label: "GitHub",
    icon: <Github className="h-4 w-4" />,
  },
  {
    href: "https://linkedin.com/in/michelfreitas-ads",
    label: "LinkedIn",
    icon: <Linkedin className="h-4 w-4" />,
  },
  {
    href: "https://instagram.com/digitaltech00",
    label: "Instagram",
    icon: <Instagram className="h-4 w-4" />,
  },
  {
    href: "https://youtube.com/@digitaltech00",
    label: "YouTube",
    icon: <Youtube className="h-4 w-4" />,
  },
];

export function Footer() {
  const [canal, setCanal] = useState<Canal>("email");
  const [valor, setValor] = useState("");
  const [nome, setNome] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!valor.trim()) {
      setErro("Preencha o campo obrigatório.");
      return;
    }
    if (canal === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      setErro("E-mail inválido.");
      return;
    }
    if (!consentimento) {
      setErro("Autorize o uso dos dados para receber as comunicações.");
      return;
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
      } else {
        setErro(resultado.mensagem);
      }
    } catch {
      setErro("Não foi possível concluir a inscrição. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  const scrollTopo = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      <section
        id="newsletter"
        aria-labelledby="newsletter-title"
        className="border-b border-[var(--glass-border)]"
      >
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 id="newsletter-title" className="text-2xl font-bold text-[var(--text-primary)]">
                Fique por dentro das novidades
              </h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Receba as principais notícias do DigitalTech por e-mail ou WhatsApp.
              </p>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              <div className="flex w-fit overflow-hidden rounded-lg border border-[var(--glass-border)]">
                <button
                  type="button"
                  aria-pressed={canal === "email"}
                  onClick={() => {
                    setCanal("email");
                    setValor("");
                    setErro("");
                  }}
                  className={
                    canal === "email" ? "px-4 py-2 text-sm font-bold" : "px-4 py-2 text-sm"
                  }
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

              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="footer-nome">
                  Nome (opcional)
                </label>
                <input
                  id="footer-nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome (opcional)"
                  maxLength={100}
                  className="flex-1 rounded-lg border border-[var(--glass-border)] bg-transparent px-4 py-3 text-sm"
                />
                <label className="sr-only" htmlFor="footer-contato">
                  {canal === "email" ? "Seu e-mail" : "Seu WhatsApp"}
                </label>
                <input
                  id="footer-contato"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  type={canal === "email" ? "email" : "tel"}
                  placeholder={canal === "email" ? "Seu e-mail" : "Seu WhatsApp"}
                  required
                  maxLength={160}
                  className="flex-1 rounded-lg border border-[var(--glass-border)] bg-transparent px-4 py-3 text-sm"
                />
                <button
                  type="submit"
                  disabled={enviando}
                  className="rounded-lg border border-[var(--glass-border)] px-6 py-3 font-semibold disabled:opacity-60"
                >
                  {enviando ? "Enviando..." : "Inscrever"}
                </button>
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
                  </Link>.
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

      <footer className="site-footer border-t border-[var(--glass-border)]">
        <div className="footer-inner mx-auto max-w-6xl px-6 py-10">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="font-display text-[15px] font-bold tracking-[0.18em] text-[var(--text-primary)]">
                DIGITALTECH
              </span>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">Tecnologia em um Minuto</p>

              <div className="mt-5 flex gap-3">
                {socialLinks.map(({ href, label, icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--glass-border)] hover:text-[var(--text-primary)]"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">Navegação</h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link to="/">Início</Link>
                </li>
                <li>
                  <Link to="/noticias">Notícias</Link>
                </li>
                <li>
                  <Link to="/radar-tech">Radar Tech</Link>
                </li>
                <li>
                  <Link to="/artigos">Artigos</Link>
                </li>
                <li>
                  <Link to="/servicos">Serviços</Link>
                </li>
                <li>
                  <Link to="/ferramentas">Ferramentas</Link>
                </li>
                <li>
                  <Link to="/contato">Contato</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">Comunidade</h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <a href="#newsletter">Newsletter</a>
                </li>
                <li>
                  <Link to="/contato">Sugestões e correções</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">Institucional</h3>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <Link to="/sobre">Sobre o DigitalTech</Link>
                </li>
                <li>
                  <Link to="/contato">Contato</Link>
                </li>
                <li>
                  <Link to="/politica-de-privacidade">Política de Privacidade</Link>
                </li>
                <li>
                  <Link to="/termos">Termos de Uso</Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
                    className="text-left"
                  >
                    Preferências de cookies
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-[var(--glass-border)] pt-6">
            <p className="text-[13px] text-[var(--text-secondary)]">
              © {new Date().getFullYear()} DigitalTech. Todos os direitos reservados.
            </p>

            <button
              type="button"
              onClick={scrollTopo}
              aria-label="Voltar ao topo"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--glass-border)]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
