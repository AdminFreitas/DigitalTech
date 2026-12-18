const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export function getServiceContactUrl(context: string): string {
  if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) return "/contato";

  const message =
    "Olá! Tenho interesse em " +
    context +
    ". Encontrei o DigitalTech pelo site e gostaria de solicitar uma avaliação.";
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
}

export function trackServiceWhatsAppClick(context: string): void {
  if (typeof window === "undefined" || !getServiceContactUrl(context).startsWith("https://wa.me/")) return;

  type DataLayerWindow = Window & { dataLayer?: Array<Record<string, unknown>> };
  const target = window as DataLayerWindow;
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({
    event: "clique_whatsapp_servico",
    servico: context,
  });
}
