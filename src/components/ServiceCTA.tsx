import { ArrowRight, MessageCircle } from "lucide-react";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { getServiceContactUrl, trackServiceWhatsAppClick } from "@/lib/contato";

type ServiceCTAProps = {
  context?: string;
};

export function ServiceCTA({ context = "um projeto de tecnologia" }: ServiceCTAProps) {
  const href = getServiceContactUrl(context);
  const isWhatsApp = href.startsWith("https://wa.me/");

  return (
    <aside
      aria-label="Solicitar avaliação de um serviço DigitalTech"
      className="mt-12 rounded-2xl border border-[rgba(0,212,255,0.25)] bg-[linear-gradient(120deg,rgba(0,212,255,0.08),rgba(22,31,48,0.62)_60%,rgba(61,220,151,0.05))] p-6 md:p-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--primary-cyan)]">
        Soluções DigitalTech
      </p>
      <h2 className="mt-3 font-display text-xl font-bold text-[var(--text-primary)] md:text-2xl">
        Precisa colocar uma ideia em prática?
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
        Conheça os serviços de tecnologia ou conte o que precisa desenvolver. A solicitação passa por uma avaliação de escopo e viabilidade.
      </p>
      {isWhatsApp ? (
        <GlassActionButton
          size="lg"
          material="tinted"
          className="mt-5 bg-[#25D366] text-[#075E54]"
          pendingLabel="Abrindo WhatsApp..."
          successLabel="WhatsApp aberto"
          errorLabel="Tentar novamente"
          icon={<MessageCircle className="h-4 w-4" />}
          onAction={() => {
            trackServiceWhatsAppClick(context);
            window.open(href, "_blank", "noopener,noreferrer");
            return Promise.resolve();
          }}
        >
          Conversar pelo WhatsApp
        </GlassActionButton>
      ) : (
        <a href={href} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--primary-cyan)] px-5 py-3 text-sm font-bold text-[var(--bg-primary)] transition-transform hover:-translate-y-0.5">
          Entrar em contato <ArrowRight className="h-4 w-4" />
        </a>
      )}
    </aside>
  );
}
