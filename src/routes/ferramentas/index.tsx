/* eslint-disable prettier/prettier, @typescript-eslint/no-explicit-any */

import { createFileRoute, Link } from "@tanstack/react-router";
import { ResponsiveSectionImage } from "@/components/ResponsiveSectionImage";

export const Route = createFileRoute("/ferramentas/")({
  head: () => ({
    meta: [
      { title: "Ferramentas gratuitas para desenvolvedores — DigitalTech" },
      {
        name: "description",
        content:
          "Utilize ferramentas gratuitas de texto, SEO, desenvolvimento, geração de dados e segurança diretamente no navegador.",
      },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Ferramentas gratuitas — DigitalTech" },
      {
        property: "og:description",
        content: "Ferramentas online para desenvolvedores e tarefas do dia a dia.",
      },
      { property: "og:url", content: "https://www.digitaltech.digital/ferramentas" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/ferramentas" }],
  }),
  component: FerramentasPage,
});

const grupos = [
  {
    cat: "Texto e Conteudo",
    cor: "text-[color:var(--primary-cyan)]",
    itens: [
      { name: "Markdown para HTML", desc: "Converta Markdown em HTML.", href: "/ferramentas/markdown-html" },
      { name: "Formatador JSON", desc: "Indentacao, minificacao e validacao.", href: "/ferramentas/formatador-json" },
      { name: "Testador de Regex", desc: "Teste expressoes regulares.", href: "/ferramentas/testador-regex" },
      { name: "Resumidor de Texto", desc: "Resuma textos longos com IA.", href: "/ferramentas/summarizer" },
      { name: "Reescritor de Texto", desc: "Reescreva textos com IA.", href: "/ferramentas/rewriter" },
      { name: "Tradutor", desc: "Traduza textos rapidamente.", href: "/ferramentas/translator" },
    ],
  },
  {
    cat: "SEO e Marketing",
    cor: "text-[color:var(--secondary-jade)]",
    itens: [
      { name: "Gerador de Meta Tags", desc: "SEO e Open Graph em segundos.", href: "/ferramentas/meta-tags" },
      { name: "Open Graph", desc: "Visualize e gere tags Open Graph.", href: "/ferramentas/open-graph" },
      { name: "Gerador de Sitemap", desc: "XML Sitemap para SEO.", href: "/ferramentas/sitemap" },
      { name: "Gerador de robots.txt", desc: "Configure o crawling do seu site.", href: "/ferramentas/robots" },
      { name: "URL Canonica", desc: "Gere tags de URL canonica.", href: "/ferramentas/canonical" },
      { name: "Densidade de Keywords", desc: "Analise densidade de palavras-chave.", href: "/ferramentas/keyword-density" },
      { name: "Schema Markup", desc: "Gere Schema.org JSON-LD.", href: "/ferramentas/schema" },
      { name: "UTM Builder", desc: "Crie links com parametros UTM.", href: "/ferramentas/utm-builder" },
    ],
  },
  {
    cat: "Geradores",
    cor: "text-[color:var(--accent-amber)]",
    itens: [
      { name: "Gerador UUID / Hash", desc: "UUID v4, MD5, SHA-256.", href: "/ferramentas/uuid" },
      { name: "Hash Generator", desc: "MD5, SHA1, SHA256 e mais.", href: "/ferramentas/hash" },
      { name: "Gerador de QR Code", desc: "Crie QR Codes instantaneamente.", href: "/ferramentas/qr-code-generator" },
      { name: "Conversor Base64", desc: "Codifique e decodifique Base64.", href: "/ferramentas/base64" },
      { name: "Gerador de Prompts", desc: "Gere prompts para IA.", href: "/ferramentas/prompt-generator" },
      { name: "Gerador de Cartão", desc: "Cartão de teste, formato válido", href: "/ferramentas/gerador-cartao" },
      { name: "Gerador de CPF / CNPJ", desc: "Gere CPFs e CNPJs com formatos brasileiros.", href: "/ferramentas/gerador-cpf-cnpj" },
      { name: "Gerador de CEP", desc: "Gere CEPs com formatos brasileiros.", href: "/ferramentas/gerador-cep" },
    ],
  },
  {
    cat: "Design e Visual",
    cor: "text-purple-400",
    itens: [
      { name: "Conversor de Imagens", desc: "Converta JPG, PNG e WebP no navegador.", href: "/ferramentas/conversor-imagens" },
      { name: "Color Picker", desc: "Selecione e converta cores.", href: "/ferramentas/color-picker" },
      { name: "Pixel Helper", desc: "Analise pixels e resolucoes.", href: "/ferramentas/pixel-helper" },
    ],
  },
  {
    cat: "Seguranca",
    cor: "text-pink-400",
    itens: [
      { name: "Checador de Senha", desc: "Analise a forca da sua senha.", href: "/ferramentas/checador-senha" },
      { name: "Meu IP", desc: "Descubra aqui qual é o seu ip", href: "/ferramentas/meu-ip" },
      { name: "Validador CPF/CNPJ", desc: "Consulte informações públicas de CPF e CNPJ.", href: "/ferramentas/validador-cpf-cnpj" },
    ],
  },
];

function FerramentasPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 pt-28 pb-24">
      <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">Utilitarios</div>
      <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] md:text-4xl">Ferramentas</h1>
      <p className="mt-3 text-[15px] text-[var(--text-secondary)]">
        {grupos.reduce((acc, g) => acc + g.itens.length, 0)} ferramentas gratuitas para desenvolvedores e o dia a dia.
      </p>
      <div className="mt-8 grid overflow-hidden rounded-3xl border border-[var(--glass-border)] bg-[linear-gradient(120deg,rgba(0,212,255,.09),rgba(22,31,48,.72))] md:grid-cols-[1.05fr_.95fr] md:items-stretch">
        <div className="flex flex-col justify-center p-7 md:p-9">
          <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[var(--primary-cyan)]">Dados e produtividade</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">Tecnologia para transformar informação em decisão.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">Explore ferramentas para desenvolver, analisar, publicar e organizar seu trabalho diretamente no navegador.</p>
        </div>
        <div className="relative min-h-[190px] overflow-hidden md:min-h-[250px]">
          <ResponsiveSectionImage alt="Análise de dados em telas de um notebook" desktopSrc="/images/sections/ferramentas-digitais-original.webp" mobileSrc="/images/sections/ferramentas-digitais-original.webp" width={720} height={404} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101a2c] via-[#101a2c]/20 to-transparent md:bg-gradient-to-l md:from-transparent md:via-[#101a2c]/10 md:to-[#101a2c]/25" />
        </div>
      </div>
      {grupos.map((g) => (
        <section key={g.cat} className="mt-14">
          <h2 className={`font-display text-[13px] font-semibold uppercase tracking-[0.18em] ${g.cor}`}>{g.cat}</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.itens.map((f) => (
              <Link
                key={f.href}
                to={f.href as any}
                className="card-border group rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 block"
              >
                <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[color:var(--primary-cyan)] transition-colors">
                  {f.name}
                </h3>
                <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
