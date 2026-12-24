import { createServerFn } from "@tanstack/react-start";

type ContatoInput = {
  nome: string;
  email: string;
  assunto: string;
  mensagem: string;
  consentimentoContato: boolean;
  honeypot?: string;
  requestId: string;
};

function validarContato(input: ContatoInput): ContatoInput {
  const nome = String(input.nome ?? "").trim();
  const email = String(input.email ?? "").trim().toLowerCase();
  const assunto = String(input.assunto ?? "").trim();
  const mensagem = String(input.mensagem ?? "").trim();

  if (nome.length < 2 || nome.length > 80) throw new Error("Informe um nome válido.");
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Informe um e-mail válido.");
  }
  if (assunto.length < 2 || assunto.length > 120) throw new Error("Informe um assunto válido.");
  if (mensagem.length < 5 || mensagem.length > 2000) throw new Error("A mensagem deve ter entre 5 e 2.000 caracteres.");
  if (input.consentimentoContato !== true) throw new Error("O consentimento para responder ao contato é obrigatório.");
  const requestId = String(input.requestId ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) throw new Error("Identificador de envio inválido.");

  return { nome, email, assunto, mensagem, consentimentoContato: true, honeypot: String(input.honeypot ?? ""), requestId };
}

export const enviarContato = createServerFn({ method: "POST" })
  .validator((input: ContatoInput) => validarContato(input))
  .handler(async ({ data }) => {
    // Honeypot: responde sem registrar o contato para não revelar o mecanismo antispam.
    if (data.honeypot) return { ok: true };

    const apiBase = process.env.DIGITALTECH_CENTRAL_API_URL?.trim().replace(/\/+$/, "");
    const apiKey = process.env.LEADS_WEBHOOK_API_KEY?.trim();
    if (!apiBase || !apiKey) {
      throw new Error("O formulário está temporariamente indisponível. Tente novamente mais tarde.");
    }

    let response: Response;
    try {
      response = await fetch(`${apiBase}/api/central/webhooks/site/lead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-Key": apiKey,
        },
        body: JSON.stringify({
          nome: data.nome,
          email: data.email,
          assunto: data.assunto,
          mensagem: data.mensagem,
          consentimento_contato: true,
          idempotency_key: data.requestId,
        }),
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw new Error("Não foi possível enviar sua mensagem. Tente novamente.");
    }

    if (!response.ok) {
      // Não repassa detalhes internos da API ou do banco ao navegador.
      throw new Error("Não foi possível registrar sua mensagem. Tente novamente.");
    }

    return { ok: true };
  });
