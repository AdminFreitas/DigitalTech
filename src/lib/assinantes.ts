import { createServerFn } from "@tanstack/react-start";
import { sql } from "./db";

type CadastroAssinante = {
  nome: string;
  email?: string;
  telefone?: string;
  receberEmail: boolean;
  receberWhatsapp: boolean;
  origem?: string;
};

export const cadastrarAssinante = createServerFn({ method: "POST" })
  .validator((data: CadastroAssinante) => data)
  .handler(async ({ data }) => {
    const nome = (data.nome || "").trim();
    const email = data.email?.trim().toLowerCase() || null;
    const telefone = data.telefone?.replace(/\D/g, "") || null;
    const receberEmail = Boolean(data.receberEmail);
    const receberWhatsapp = Boolean(data.receberWhatsapp);

    if (!nome || (!email && !telefone) || (!receberEmail && !receberWhatsapp)) {
      return { ok: false, mensagem: "Informe nome, um contato e ao menos uma forma de recebimento." };
    }

    // A role do site não tem SELECT em assinantes. A unicidade é garantida
    // pelo PostgreSQL (e-mail e telefone); a resposta não revela dados existentes.
    const rows = await sql`
      INSERT INTO assinantes
        (nome, email, telefone, receber_email, receber_whatsapp, origem, confirmado)
      VALUES (
        ${nome},
        ${email},
        ${telefone},
        ${receberEmail},
        ${receberWhatsapp},
        ${data.origem ?? "footer"},
        true
      )
      ON CONFLICT DO NOTHING
      RETURNING id
    `;

    if (rows.length === 0) {
      return { ok: false, mensagem: "Este contato já está cadastrado." };
    }

    return { ok: true, mensagem: "Inscrição realizada com sucesso!" };
  });
