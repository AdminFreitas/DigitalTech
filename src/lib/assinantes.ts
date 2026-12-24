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
    const nome = String(data.nome ?? "").trim();
    const emailInformado = String(data.email ?? "")
      .trim()
      .toLowerCase();
    const telefoneInformado = String(data.telefone ?? "").replace(/\D/g, "");
    const receberEmail = data.receberEmail === true;
    const receberWhatsapp = data.receberWhatsapp === true;

    if (!data.consentimento) {
      throw new Error("É necessário autorizar o uso dos dados para receber as comunicações.");
    }
    if (nome.length < 2 || nome.length > 100) {
      throw new Error("Informe um nome válido.");
    }
    if (!receberEmail && !receberWhatsapp) {
      throw new Error("Selecione ao menos um canal de recebimento.");
    }
    if (
      receberEmail &&
      (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInformado) || emailInformado.length > 254)
    ) {
      throw new Error("Informe um e-mail válido.");
    }
    if (receberWhatsapp && !/^\d{10,15}$/.test(telefoneInformado)) {
      throw new Error("Informe um número de WhatsApp válido.");
    }

    return {
      nome,
      email: receberEmail ? emailInformado : null,
      telefone: receberWhatsapp ? telefoneInformado : null,
      receberEmail,
      receberWhatsapp,
      origem:
        String(data.origem ?? "footer")
          .trim()
          .slice(0, 80) || "footer",
    };
  })
  .handler(async ({ data }) => {
    const rows = await sql`
      SELECT public.dt_register_subscriber(
        ${data.nome}, ${data.email}, ${data.telefone},
        ${data.receberEmail}, ${data.receberWhatsapp}, ${data.origem}
      ) AS inserted
    `;
    if (!rows[0]?.inserted) {
      return {
        ok: false,
        mensagem: "Este contato já está cadastrado ou os dados são inválidos.",
      };
    }
    return {
      ok: true,
      mensagem: "Inscrição recebida. A confirmação será necessária antes do envio de comunicações.",
    };
  });
