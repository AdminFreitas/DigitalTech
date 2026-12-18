import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";

type CadastroAssinante = {
  nome: string;
  email?: string;
  telefone?: string;
  receberEmail: boolean;
  receberWhatsapp: boolean;
  consentimento: boolean;
  origem?: string;
};

export const cadastrarAssinante = createServerFn({ method: "POST" })
  .validator((data: CadastroAssinante) => {
    const nome = String(data.nome ?? "")
      .trim()
      .slice(0, 100);
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    const telefone = String(data.telefone ?? "")
      .replace(/[^0-9+]/g, "")
      .slice(0, 20);

    if (!data.consentimento) {
      throw new Error("É necessário autorizar o uso dos dados para receber as comunicações.");
    }
    if (!nome) throw new Error("Informe seu nome.");
    if (data.receberEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)) {
      throw new Error("Informe um e-mail válido.");
    }
    if (data.receberWhatsapp && telefone.replace(/\D/g, "").length < 10) {
      throw new Error("Informe um número de WhatsApp válido.");
    }
    if (!data.receberEmail && !data.receberWhatsapp) {
      throw new Error("Selecione um canal de recebimento.");
    }

    return {
      nome,
      email: data.receberEmail ? email : undefined,
      telefone: data.receberWhatsapp ? telefone : undefined,
      receberEmail: data.receberEmail,
      receberWhatsapp: data.receberWhatsapp,
      consentimento: true,
      origem: String(data.origem ?? "footer").slice(0, 60),
    };
  })
  .handler(async ({ data }) => {
    if (data.email) {
      const existe = await sql`
        SELECT id FROM assinantes WHERE email = ${data.email} LIMIT 1
      `;
      if (existe.length > 0) {
        return { ok: false, mensagem: "Este e-mail já está cadastrado." };
      }
    }

    if (data.telefone) {
      const existe = await sql`
        SELECT id FROM assinantes WHERE telefone = ${data.telefone} LIMIT 1
      `;
      if (existe.length > 0) {
        return { ok: false, mensagem: "Este número já está cadastrado." };
      }
    }

    await sql`
      INSERT INTO assinantes (nome, email, telefone, receber_email, receber_whatsapp, origem, confirmado, consentimento, consentimento_em, consentimento_origem)
      VALUES (
        ${data.nome},
        ${data.email ?? null},
        ${data.telefone ?? null},
        ${data.receberEmail},
        ${data.receberWhatsapp},
        ${data.origem},
        true,
        ${data.consentimento},
        NOW(),
        ${data.origem}
      )
    `;

    return { ok: true, mensagem: "Inscrição realizada com sucesso!" };
  });
