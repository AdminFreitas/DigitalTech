import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { sql } from "@/lib/db";
import { listarArtigos } from "@/lib/content";
import {
  getSnapshotArticles,
  getSnapshotCategories,
  getSnapshotNews,
  getSnapshotRadar,
  hasContentSnapshot,
} from "@/lib/content-snapshot";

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

function addSnapshotEntries(entries: SitemapEntry[]) {
  for (const category of getSnapshotCategories()) {
    entries.push({
      path: "/categorias/" + encodeURIComponent(category.slug),
      changefreq: "weekly",
      priority: "0.6",
    });
  }

  for (const article of getSnapshotArticles()) {
    const isInvestigation = article.categoria_pai_slug === "investigacao-digital";
    entries.push({
      path:
        (isInvestigation ? "/investigacao-digital/" : "/artigos/") +
        encodeURIComponent(article.slug),
      lastmod: dateOnly(article.atualizado_em ?? article.data_publicacao),
      changefreq: "monthly",
      priority: "0.7",
    });
  }

  for (const news of getSnapshotNews()) {
    entries.push({
      path: "/noticias/" + encodeURIComponent(news.slug),
      lastmod: dateOnly(news.data_publicacao),
      changefreq: "weekly",
      priority: "0.6",
    });
  }

  for (const radar of getSnapshotRadar()) {
    entries.push({
      path: "/radar-tech/" + encodeURIComponent(radar.id),
      lastmod: dateOnly(radar.data_atualizacao),
      changefreq: "daily",
      priority: "0.7",
    });
  }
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

        if (hasContentSnapshot()) {
          addSnapshotEntries(entries);
        } else {
          try {
            const [artigos, noticias, radar, investigacoes, categorias] = await Promise.all([
              sql`SELECT a.slug, a.data_publicacao FROM artigos a JOIN categorias c ON c.id=a.categoria_id WHERE a.status='publicado' AND a.slug IS NOT NULL AND NOT EXISTS (SELECT 1 FROM categorias p WHERE p.id=c.parent_id AND p.slug='investigacao-digital')`,
              sql`SELECT slug, data_publicacao FROM noticias WHERE status = 'publicado' AND slug IS NOT NULL`,
              sql`SELECT id::text AS id, data_atualizacao FROM radar_updates WHERE status = 'aprovado'`,
              sql`SELECT a.slug, a.data_publicacao FROM artigos a JOIN categorias c ON c.id=a.categoria_id JOIN categorias p ON p.id=c.parent_id WHERE a.status='publicado' AND p.slug='investigacao-digital' AND a.slug IS NOT NULL`,
              sql`SELECT slug FROM categorias WHERE ativo=true AND slug <> 'teorias-sob-investigacao'`,
            ]);

            for (const row of categorias) {
              entries.push({
                path: "/categorias/" + encodeURIComponent(String(row.slug)),
                changefreq: "weekly",
                priority: "0.6",
              });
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
            for (const article of listarArtigos()) {
              entries.push({
                path: "/artigos/" + encodeURIComponent(article.slug),
                lastmod: dateOnly(article.date),
                changefreq: "monthly",
                priority: "0.7",
              });
            }
          }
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
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
