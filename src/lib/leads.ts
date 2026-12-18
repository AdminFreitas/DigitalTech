import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";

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
    const nome = String(data.nome ?? "").trim();
    const email = String(data.email ?? "").trim().toLowerCase();
    const telefone = String(data.telefone ?? "").replace(/[^0-9+]/g, "").slice(0, 20);
    const servico = String(data.servico ?? "").trim();
    const mensagem = String(data.mensagem ?? "").trim();
    const website = String(data.website ?? "").trim();

    if (website) return { nome: "Spam", email: "spam@invalid.local", telefone: "", servico: "Spam", mensagem: "Spam", consentimento: true, website };
    if (nome.length < 2 || nome.length > 100) throw new Error("Informe um nome válido.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) throw new Error("Informe um e-mail válido.");
    if (servico.length < 3 || servico.length > 120) throw new Error("Selecione o serviço de interesse.");
    if (mensagem.length < 10 || mensagem.length > 3000) throw new Error("A mensagem deve ter entre 10 e 3.000 caracteres.");
    if (!data.consentimento) throw new Error("É necessário autorizar o uso dos dados para responder à solicitação.");

    return { nome, email, telefone, servico, mensagem, consentimento: true, website: "" };
  })
  .handler(async ({ data }) => {
    if (data.website) return { ok: true };

    const rows = await sql`
      WITH novo_contato AS (
        INSERT INTO public.crm_contacts
          (display_name, email, phone, source, lifecycle_stage, notes, privacy_consent, privacy_consent_at, privacy_consent_source)
        VALUES
          (${data.nome}, ${data.email}, ${data.telefone || null}, 'site_servicos', 'lead',
           'Solicitação enviada pelo formulário de serviços do DigitalTech.',
           ${data.consentimento}, NOW(), 'site_contato')
        RETURNING id
      )
      INSERT INTO public.crm_opportunities
        (title, contact_id, stage_id, amount, probability, status, owner, source, description)
      SELECT
        ${"Orçamento: " + data.servico}, id, 1, 0, 0, 'open', 'DigitalTech',
        'site_servicos', ${data.mensagem}
      FROM novo_contato
      RETURNING id
    `;

    if (!rows.length) throw new Error("Não foi possível registrar sua solicitação.");
    return { ok: true };
  });
