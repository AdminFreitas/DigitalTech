import { Link } from "@tanstack/react-router";
import { Github, Linkedin, Instagram, Youtube, ArrowUp } from "lucide-react";
import { CONSENT_OPEN_EVENT } from "@/lib/gtm";
import { NewsletterSection } from "@/components/NewsletterSection";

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

export function Footer({ showNewsletter = true }: { showNewsletter?: boolean }) {
  const scrollTopo = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <>
      {showNewsletter ? <NewsletterSection /> : null}
      <footer className="site-footer border-t border-[var(--glass-border)]">
        <div className="footer-inner mx-auto max-w-6xl px-6 py-10">
          <div className="mb-8">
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

          <div className="grid grid-cols-3 items-start gap-2 sm:gap-6">
            <div className="min-w-0">
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">Navegação</h3>
              <ul className="space-y-2 break-words text-[11px] text-[var(--text-secondary)] sm:text-sm">
                <li>
                  <Link to="/">Início</Link>
                </li>
                <li>
                  <Link to="/investigacao-digital" search={{ pagina: 1 }}>
                    Investigação Digital
                  </Link>
                </li>
                <li>
                  <Link to="/noticias">Notícias</Link>
                </li>
                <li>
                  <Link to="/servicos">Serviços DigitalTech</Link>
                </li>
              </ul>
            </div>

            <div className="min-w-0">
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">
                <Link to="/artigos">Artigos</Link>
              </h3>
              <ul className="space-y-2 break-words text-[11px] text-[var(--text-secondary)] sm:text-sm">
                <li>
                  <Link to="/radar-tech">Radar Tech</Link>
                </li>
                <li>
                  <Link to="/ferramentas">Ferramentas Digitais</Link>
                </li>
                <li>
                  <Link to="/contato">Contato</Link>
                </li>
              </ul>
            </div>

            <div className="min-w-0">
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">Comunidade</h3>
              <p className="break-words text-[11px] text-[var(--text-secondary)] sm:text-sm">
                Conteúdo da comunidade
              </p>
            </div>
          </div>

          <nav
            aria-label="Links institucionais"
            className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--glass-border)] pt-5 text-xs text-[var(--text-secondary)]"
          >
            <Link to="/sobre">Sobre o DigitalTech</Link>
            <Link to="/politica-de-privacidade">Política de Privacidade</Link>
            <Link to="/termos">Termos de Uso</Link>
            <Link to="/contato">Sugestões e correções</Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
              className="text-left"
            >
              Preferências de cookies
            </button>
          </nav>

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
