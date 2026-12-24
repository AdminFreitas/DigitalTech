import { createServerFn } from "@tanstack/react-start";

type LeadServico = {
  nome: string;
  email: string;
  telefone?: string;
  servico: string;
  mensagem: string;
  consentimento: boolean;
  website?: string;
};

export const registrarLeadServico = createServerFn({ method: "POST" })
  .validator((data: LeadServico) => {
    const nome = String(data.nome ?? "")
      .trim();
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    const telefone = String(data.telefone ?? "")
      .replace(/\D/g, "")
      .slice(0, 15);
    const servico = String(data.servico ?? "").trim();
    const mensagem = String(data.mensagem ?? "").trim();
    const website = String(data.website ?? "").trim();

    if (website) {
      return {
        nome,
        email,
        telefone,
        servico,
        mensagem,
        consentimento: true,
        website,
      };
    }
    if (nome.length < 2 || nome.length > 80) {
      throw new Error("Informe um nome válido.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw new Error("Informe um e-mail válido.");
    }
    if (telefone && !/^\d{10,15}$/.test(telefone)) {
      throw new Error("Informe um WhatsApp válido.");
    }
    if (servico.length < 2 || servico.length > 120) {
      throw new Error("Selecione o serviço de interesse.");
    }
    if (mensagem.length < 10 || mensagem.length > 3000) {
      throw new Error("A mensagem deve ter entre 10 e 3.000 caracteres.");
    }
    if (!data.consentimento) {
      throw new Error("É necessário autorizar o uso dos dados para responder à solicitação.");
    }
    return {
      nome,
      email,
      telefone,
      servico,
      mensagem,
      consentimento: true,
      website: "",
    };
  })
  .handler(async ({ data }) => {
    if (data.website) return { ok: true };
    const apiBase = process.env.DIGITALTECH_CENTRAL_API_URL?.trim().replace(/\/+$/, "");
    const apiKey = process.env.LEADS_WEBHOOK_API_KEY?.trim();
    if (!apiBase || !apiKey) {
      throw new Error(
        "O formulário está temporariamente indisponível. Tente novamente mais tarde.",
      );
    }

    const requestId = crypto.randomUUID();
    let response: Response;
    try {
      response = await fetch(`${apiBase}/api/central/webhooks/site/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
        body: JSON.stringify({
          nome: data.nome,
          email: data.email,
          telefone: data.telefone || null,
          assunto: data.servico,
          mensagem: data.mensagem,
          consentimento_contato: true,
          idempotency_key: requestId,
          origem: "site_servicos",
        }),
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw new Error("Não foi possível enviar sua solicitação. Tente novamente.");
    }
    if (!response.ok) {
      throw new Error("Não foi possível registrar sua solicitação. Tente novamente.");
    }
    return { ok: true };
  });
