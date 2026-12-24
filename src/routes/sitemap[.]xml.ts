import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { sql } from "@/lib/db";

const BASE_URL = "https://www.digitaltech.digital";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function dateOnly(value: unknown): string | undefined {
  if (!value) return undefined;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/artigos", changefreq: "daily", priority: "0.8" },
          { path: "/noticias", changefreq: "daily", priority: "0.8" },
          { path: "/ferramentas", changefreq: "monthly", priority: "0.7" },
          { path: "/contato", changefreq: "yearly", priority: "0.5" },
          { path: "/servicos", changefreq: "monthly", priority: "0.8" },
          { path: "/sobre", changefreq: "yearly", priority: "0.5" },
          { path: "/termos", changefreq: "yearly", priority: "0.3" },
          { path: "/politica-de-privacidade", changefreq: "yearly", priority: "0.3" },
          { path: "/radar-tech", changefreq: "daily", priority: "0.8" },
          { path: "/investigacao-digital", changefreq: "daily", priority: "0.8" },
        ];

        try {
          const [artigos, noticias, radar, investigacoes, subcategorias, categorias] = await Promise.all([
            sql`SELECT a.slug, a.data_publicacao FROM artigos a JOIN categorias c ON c.id=a.categoria_id WHERE a.status='publicado' AND a.slug IS NOT NULL AND NOT EXISTS (SELECT 1 FROM categorias p WHERE p.id=c.parent_id AND p.slug='investigacao-digital')`,
            sql`SELECT slug, data_publicacao FROM noticias WHERE status = 'publicado' AND slug IS NOT NULL`,
            sql`SELECT id::text AS id, data_atualizacao FROM radar_updates WHERE status = 'aprovado'`,
            sql`SELECT a.slug, a.data_publicacao FROM artigos a JOIN categorias c ON c.id=a.categoria_id JOIN categorias p ON p.id=c.parent_id WHERE a.status='publicado' AND p.slug='investigacao-digital' AND a.slug IS NOT NULL`,
            sql`SELECT c.slug FROM categorias c JOIN categorias p ON p.id=c.parent_id WHERE p.slug='investigacao-digital' AND c.ativo=true`,
            sql`SELECT slug FROM categorias WHERE ativo=true`,
          ]);

          for (const row of categorias) {
            entries.push({ path: "/categorias/" + encodeURIComponent(String(row.slug)), changefreq: "weekly", priority: "0.6" });
          }

          for (const row of artigos) {
            entries.push({
              path: "/artigos/" + encodeURIComponent(String(row.slug)),
              lastmod: dateOnly(row.data_publicacao),
              changefreq: "monthly",
              priority: "0.7",
            });
          }

          for (const row of noticias) {
            entries.push({
              path: "/noticias/" + encodeURIComponent(String(row.slug)),
              lastmod: dateOnly(row.data_publicacao),
              changefreq: "weekly",
              priority: "0.6",
            });
          }

          for (const row of investigacoes) {
            entries.push({
              path: "/investigacao-digital/" + encodeURIComponent(String(row.slug)),
              lastmod: dateOnly(row.data_publicacao),
              changefreq: "monthly",
              priority: "0.7",
            });
          }

          for (const row of subcategorias) {
            entries.push({
              path: "/investigacao-digital/" + encodeURIComponent(String(row.slug)),
              changefreq: "weekly",
              priority: "0.6",
            });
          }

          for (const row of radar) {
            entries.push({
              path: "/radar-tech/" + encodeURIComponent(String(row.id)),
              lastmod: dateOnly(row.data_atualizacao),
              changefreq: "daily",
              priority: "0.7",
            });
          }
        } catch (error) {
          console.error("Falha ao montar URLs dinâmicas do sitemap:", error);
        }

        const urls = entries.map((entry) =>
          [
            "  <url>",
            "    <loc>" + xmlEscape(new URL(entry.path, BASE_URL).toString()) + "</loc>",
            entry.lastmod ? "    <lastmod>" + xmlEscape(entry.lastmod) + "</lastmod>" : null,
            entry.changefreq ? "    <changefreq>" + entry.changefreq + "</changefreq>" : null,
            entry.priority ? "    <priority>" + entry.priority + "</priority>" : null,
            "  </url>",
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...urls,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          },
        });
      },
    },
  },
});
