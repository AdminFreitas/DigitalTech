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

    // A role do site não consulta nem grava diretamente a tabela de assinantes.
    // A função SQL SECURITY DEFINER valida os dados e executa INSERT controlado.
    const rows = await sql`
      SELECT public.dt_register_subscriber(
        ${nome},
        ${email},
        ${telefone},
        ${receberEmail},
        ${receberWhatsapp},
        ${data.origem ?? "footer"}
      ) AS inserted
    `;

    if (!rows[0]?.inserted) {
      return { ok: false, mensagem: "Este contato já está cadastrado ou os dados são inválidos." };
    }

    return { ok: true, mensagem: "Inscrição realizada com sucesso!" };
  });
