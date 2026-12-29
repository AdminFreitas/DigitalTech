import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { getArtigoPorSlug } from "@/lib/artigos";
import { getNoticiaPorSlug } from "@/lib/noticias";

const BASE_URL = "https://www.digitaltech.digital";
type Linha = Record<string, unknown>;

function dataISO(valor: unknown): string | undefined {
  if (!valor) return undefined;
  const data = new Date(String(valor));
  return Number.isNaN(data.getTime()) ? undefined : data.toISOString().slice(0, 10);
}

function frontMatter(meta: Array<[string, unknown]>): string {
  return meta
    .filter(([, valor]) => valor !== undefined && valor !== null && valor !== "")
    .map(([chave, valor]) => `${chave}: ${JSON.stringify(String(valor))}`)
    .join("\n");
}

export const Route = createFileRoute("/md/$tipo/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { tipo } = params;
        if (tipo !== "artigos" && tipo !== "noticias") {
          return new Response("Tipo não encontrado", { status: 404 });
        }
        const slug = params.slug.replace(/\.md$/, "");
        const row = (tipo === "artigos"
          ? await getArtigoPorSlug({ data: slug })
          : await getNoticiaPorSlug({ data: slug })) as Linha | null;

        if (!row?.conteudo_md) return new Response("Não encontrado", { status: 404 });

        const secao =
          tipo === "artigos" && row.categoria_pai_slug === "investigacao-digital"
            ? "investigacao-digital"
            : tipo;
        const canonical = `${BASE_URL}/${secao}/${encodeURIComponent(slug)}`;
        const meta = frontMatter([
          ["title", row.titulo],
          ["description", row.meta_description || row.resumo],
          ["author", "DigitalTech"],
          ["date", dataISO(row.data_publicacao)],
          ["updated", dataISO(row.atualizado_em)],
          ["category", row.categoria || row.categoria_nome],
          ["sourceName", row.fonte],
          ["sourceUrl", row.url_fonte],
          ["canonical", canonical],
          ["language", "pt-BR"],
        ]);
        const body = String(row.conteudo_md).trim();
        const title = /^#\s/.test(body) ? "" : `# ${String(row.titulo)}\n\n`;

        return new Response(`---\n${meta}\n---\n\n${title}${body}\n`, {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
            Link: `<${canonical}>; rel="canonical"`,
          },
        });
      },
    },
  },
});
