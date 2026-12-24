import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import logo from "@/assets/logo-robot.webp";
import planet from "@/assets/planet.webp";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { ArrowRight, Code2, Database, Globe2, Workflow } from "lucide-react";
import { formatarData } from "@/lib/content";
import { normalizarTempoLeitura } from "@/lib/reading-time";
import { getArtigos } from "@/lib/artigos";
import { getNoticias } from "@/lib/noticias";
import { getRadarUpdates } from "@/lib/radar";
import { pesquisar, pesquisarRadar, type ResultadoBusca } from "@/lib/pesquisa";
import { RadarHomeSection } from "@/components/radar/RadarHomeSection";
import { InvestigacaoHomeSection } from "@/components/investigacao/InvestigacaoHomeSection";
import { getInvestigacoes } from "@/lib/investigacoes";
import type { Noticia } from "@/components/noticias/dados";
import { NewsCardPequeno } from "@/components/noticias/NewsCard";
import Shuffle from "@/components/Shuffle";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DIGITALTECH — Tecnologia em um Minuto" },
      {
        name: "description",
        content:
          "Portal brasileiro de tecnologia. IA, programação, banco de dados, cibersegurança e as notícias que realmente importam.",
      },
      { property: "og:title", content: "DIGITALTECH — Tecnologia em um Minuto" },
      {
        property: "og:description",
        content:
          "IA, programação, banco de dados, cibersegurança e ferramentas — conteúdo em primeiro lugar.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.digitaltech.digital/" },
    ],
    links: [{ rel: "canonical", href: "https://www.digitaltech.digital/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "DIGITALTECH",
          url: "https://www.digitaltech.digital/",
          inLanguage: "pt-BR",
          author: {
            "@type": "Person",
            name: "Michel Freitas",
            url: "https://www.digitaltech.digital/",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "O que é o DIGITALTECH?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Um portal independente brasileiro sobre tecnologia: IA, engenharia de software, dados e cibersegurança.",
              },
            },
            {
              "@type": "Question",
              name: "Quem escreve o conteúdo?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Michel Freitas, com colaborações pontuais de profissionais convidados da indústria.",
              },
            },
            {
              "@type": "Question",
              name: "O conteúdo é gratuito?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Sim. Todo o conteúdo do blog é gratuito. A newsletter também é gratuita.",
              },
            },
            {
              "@type": "Question",
              name: "Como sugerir uma pauta?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Pela página de contato, com o assunto 'Pauta' e um resumo da ideia.",
              },
            },
          ],
        }),
      },
    ],
  }),
  loader: async () => {
    const [artigosRows, noticiasRows, radar, investigacoes] = await Promise.all([
      getArtigos(),
      getNoticias(),
      getRadarUpdates({ data: { limit: 3, offset: 0 } }),
      getInvestigacoes({ data: { limit: 4, offset: 0 } }),
    ]);

    const artigos = artigosRows.map((a) => {
      const dataISO =
        a.data_publicacao instanceof Date
          ? a.data_publicacao.toISOString().slice(0, 10)
          : String(a.data_publicacao).slice(0, 10);
      const tempo = a.tempo_leitura;
      return {
        category: a.categoria,
        title: a.titulo,
        excerpt: a.resumo,
        readTime: normalizarTempoLeitura(tempo) ?? "",
        author: a.autor_nome ?? "Redação DigitalTech",
        date: formatarData(dataISO),
        slug: a.slug,
        imageUrl: a.imagem_url ?? null,
      };
    });

    const noticias: Noticia[] = noticiasRows.slice(0, 4).map(paraNoticia);

    return { artigos, noticias, radar, investigacoes };
  },
  component: Home,
});

type NoticiaRow = Awaited<ReturnType<typeof getNoticias>>[number];

function paraNoticia(n: NoticiaRow): Noticia {
  const dataISO =
    n.data_publicacao instanceof Date
      ? n.data_publicacao.toISOString().slice(0, 10)
      : String(n.data_publicacao).slice(0, 10);
  return {
    slug: n.slug,
    titulo: n.titulo,
    resumo: n.resumo,
    categoria: n.categoria_slug ?? "",
    categoriaLabel: n.categoria_nome ?? "",
    fonte: n.fonte ?? "",
    data: formatarData(dataISO),
    dataISO,
    destaque: Boolean(n.destaque),
    coverImage: n.cover_image ?? "",
    tempoLeitura: n.tempo_leitura ?? 5,
  };
}

/* ------------------------------------------------------------ DATA */

type Article = {
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  author: string;
  date: string;
  cover: string;
  imageUrl?: string | null;
  slug?: string;
};

const COVER_GRADIENTS = [
  "radial-gradient(120% 80% at 20% 10%, #00D4FF55 0%, #0B1020 60%), linear-gradient(135deg, #0B1020, #121826)",
  "radial-gradient(120% 80% at 80% 20%, #3DDC9755 0%, #0B1020 55%), linear-gradient(135deg, #0B1020, #121826)",
  "radial-gradient(120% 80% at 50% 100%, #E8B86D55 0%, #0B1020 60%), linear-gradient(180deg, #0B1020, #121826)",
  "linear-gradient(135deg, #121826 0%, #0B1020 100%)",
  "linear-gradient(135deg, #161F30 0%, #0B1020 100%)",
  "linear-gradient(135deg, #102046 0%, #0B1020 100%)",
];

const tools = [
  {
    name: "Compressor de Imagens",
    desc: "Reduza JPG, PNG e WebP no navegador.",
    href: "/ferramentas/conversor-imagens",
  },
  {
    name: "Conversor Markdown → HTML",
    desc: "Cole o texto e copie o HTML pronto.",
    href: "/ferramentas/markdown-html",
  },
  {
    name: "Gerador de UUID / Hash",
    desc: "UUID v4, MD5, SHA-256 instantâneos.",
    href: "/ferramentas/uuid",
  },
  {
    name: "Formatador JSON",
    desc: "Indentação, minificação e validação.",
    href: "/ferramentas/formatador-json",
  },
  {
    name: "Testador de Regex",
    desc: "Padrões PCRE com explicação visual.",
    href: "/ferramentas/testador-regex",
  },
  {
    name: "Checador de Senha",
    desc: "Entropia, força e vazamentos conhecidos.",
    href: "/ferramentas/checador-senha",
  },
];

const categories = [
  {
    name: "Inteligência Artificial",
    sub: ["LLMs", "RAG", "Agentes", "Visão Computacional", "Áudio & TTS", "Ética em IA"],
  },
  {
    name: "Engenharia de Software",
    sub: ["Python", "TypeScript", "Go", "Rust", "Arquitetura", "Testes"],
  },
  {
    name: "Dados",
    sub: ["PostgreSQL", "Data Warehouse", "Streaming", "ETL/ELT", "DuckDB", "Observabilidade"],
  },
  {
    name: "Cibersegurança",
    sub: ["AppSec", "Cloud Security", "Pentest", "OWASP", "Resposta a Incidentes"],
  },
  { name: "Cloud & DevOps", sub: ["AWS", "Cloudflare", "Kubernetes", "CI/CD", "IaC", "Edge"] },
  { name: "Carreira", sub: ["Entrevistas", "Liderança", "Freelance", "Estudos"] },
];

const projects = [
  {
    name: "Radar Tech",
    desc: "Acompanhe tendências e sinais relevantes do universo da tecnologia.",
    href: "/radar-tech",
  },
  { name: "DT Decks", desc: "Slides técnicos gratuitos para apresentações." },
  { name: "DT Snippets", desc: "Biblioteca de trechos de código testados em produção." },
];

const faq = [
  {
    q: "O que é o DIGITALTECH?",
    a: "Um portal independente brasileiro sobre tecnologia: IA, engenharia de software, dados e cibersegurança.",
  },
  {
    q: "Quem escreve o conteúdo?",
    a: "Michel Freitas, com colaborações pontuais de profissionais convidados da indústria.",
  },
  {
    q: "O conteúdo é gratuito?",
    a: "Sim. Todo o conteúdo do blog é gratuito. A newsletter também é gratuita.",
  },
  {
    q: "Como sugerir uma pauta?",
    a: "Pela página de contato, com o assunto 'Pauta' e um resumo da ideia.",
  },
];

/* ------------------------------------------------------------ HOOKS */

function useSpotlight() {
  return (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("visible");
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ------------------------------------------------------------ HEADER */

function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      ref.current.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "#artigos", label: "Artigos" },
    { href: "#noticias", label: "Notícias" },
    { href: "#ferramentas", label: "Ferramentas" },
    { href: "#categorias", label: "Categorias" },
    { href: "#projetos", label: "Projetos" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="fixed inset-x-0 top-0 z-50 transition-colors duration-500 data-[scrolled=true]:bg-[rgba(11,16,32,0.78)] data-[scrolled=true]:backdrop-blur-xl data-[scrolled=true]:border-b data-[scrolled=true]:border-[var(--glass-border)]"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span
            className="text-[1.05rem] font-bold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            digitaltech<span className="text-[#00D4FF]">.</span>
          </span>
        </Link>
        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8 text-[13px] text-[var(--text-secondary)]">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="transition-colors duration-300 hover:text-[var(--text-primary)]"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                to="/contato"
                className="transition-colors duration-300 hover:text-[var(--text-primary)]"
              >
                Contato
              </Link>
            </li>
          </ul>
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <a
            href="#artigos"
            className="inline-flex items-center rounded-full border border-[var(--glass-border)] px-4 py-1.5 text-[12px] text-[var(--text-secondary)] transition-colors duration-300 hover:border-[color:var(--primary-cyan)] hover:text-[var(--text-primary)]"
          >
            Newsletter
          </a>
        </div>
        <button
          aria-label="Abrir menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--glass-border)] text-[var(--text-secondary)]"
        >
          <span className="sr-only">Menu</span>
          <div className="space-y-1">
            <span className="block h-px w-5 bg-current" />
            <span className="block h-px w-5 bg-current" />
            <span className="block h-px w-5 bg-current" />
          </div>
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-[var(--glass-border)] bg-[rgba(11,16,32,0.95)] backdrop-blur-xl">
          <ul className="mx-auto max-w-6xl px-6 py-4 space-y-3 text-[15px]">
            {links.map((l) => (
              <li key={l.label}>
                <a
                  onClick={() => setOpen(false)}
                  href={l.href}
                  className="block text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link
                onClick={() => setOpen(false)}
                to="/contato"
                className="block text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Contato
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------ HERO */

function Hero({ totalArtigos }: { totalArtigos: number }) {
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = window.setTimeout(() => {
      stageRef.current?.classList.add("animation-done");
    }, 6000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section className="hero relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
        style={{
          background: "radial-gradient(closest-side, rgba(0,212,255,0.28), transparent 70%)",
        }}
      />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-[1.2fr_1fr]">
        <div className="fade-up">
          <Shuffle
            tag="h1"
            text="DIGITALTECH"
            textAlign="left"
            className="font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[var(--text-primary)]"
            fontSpec='700 1em "Plus Jakarta Sans"'
            effect="slide"
            shuffleDirection="right"
            duration={0.35}
            animationMode="evenodd"
            shuffleTimes={1}
            ease="power3.out"
            stagger={0.03}
            threshold={0.1}
            triggerOnce
            triggerOnHover
            hoverRadius={0}
            motionBlur={false}
            respectReducedMotion
            maxDelay={0}
            scrambleCharset=""
            loop={false}
            loopDelay={0}
          />
          <h2 className="mt-2 font-display text-[clamp(1.1rem,2.5vw,1.6rem)] font-semibold text-[#3DDC97]">
            Tecnologia em um Minuto
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--text-secondary)]">
            IA, programação, inovação, ferramentas e as notícias que realmente importam.
          </p>
          <SafeSearch />
          <div className="mt-7 flex flex-wrap items-center gap-5 text-[13px] text-[var(--text-secondary)]">
            <a href="#artigos" className="story-link text-[var(--text-primary)]">
              Ler edição atual →
            </a>
            <span className="h-px w-10 bg-[var(--glass-border)]" />
            <span>
              {totalArtigos} artigo{totalArtigos !== 1 ? "s" : ""} publicado
              {totalArtigos !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <div ref={stageRef} className="relative hidden md:block planet-stage">
          <div
            aria-hidden
            className="absolute inset-0 rounded-full opacity-60 blur-2xl"
            style={{
              background: "radial-gradient(closest-side, rgba(0,212,255,0.22), transparent 70%)",
            }}
          />
          <img
            id="planet"
            src={planet}
            alt="Planeta Terra representando tecnologia global"
            width={420}
            height={420}
            className="planet-img relative mx-auto opacity-95"
          />
        </div>
      </div>
    </section>
  );
}

function SafeSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const [radarResults, setRadarResults] = useState<ResultadoBusca[]>([]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setRadarResults([]);
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      pesquisarRadar({ data: term })
        .then((items) => {
          if (active) setRadarResults(items);
        })
        .catch(() => {
          if (active) setRadarResults([]);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [q]);

  const results = useMemo(
    () => [...pesquisar(q).slice(0, 6), ...radarResults].slice(0, 8),
    [q, radarResults],
  );

  const CORES_TIPO: Record<string, string> = {
    Artigo: "text-[color:var(--primary-cyan)] bg-[color:var(--primary-cyan)]/10",
    Notícia: "text-[color:var(--secondary-jade)] bg-[color:var(--secondary-jade)]/10",
    Ferramenta: "text-[color:var(--accent-amber)] bg-[color:var(--accent-amber)]/10",
    "Radar Tech": "text-cyan-300 bg-cyan-400/10",
  };

  const irPara = (url: string) => {
    setQ("");
    setOpen(false);
    navigate({ to: url });
  };

  return (
    <div className="relative mt-6 max-w-md">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results.length > 0) irPara(results[0].url);
        }}
        className="flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[rgba(22,31,48,0.5)] px-4 py-2 backdrop-blur-md"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-[var(--text-secondary)]"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          type="search"
          name="busca"
          maxLength={120}
          placeholder="Buscar conteúdo..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="flex-1 bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        <button
          type="submit"
          className="text-[12px] uppercase tracking-wider text-[var(--primary-cyan)] hover:text-white transition-colors"
        >
          Buscar
        </button>
      </form>

      {open && q.trim() && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[rgba(22,31,48,0.95)] p-2 shadow-xl backdrop-blur-md">
          {results.length === 0 ? (
            <p className="px-3 py-2 text-[13px] text-[var(--text-secondary)]">
              Nenhum resultado para "{q}".
            </p>
          ) : (
            <ul className="max-h-72 space-y-1 overflow-y-auto">
              {results.map((r) => (
                <li key={r.url}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => irPara(r.url)}
                    className="flex w-full items-start gap-3 rounded-lg p-2.5 text-left transition hover:bg-white/5"
                  >
                    <span
                      className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${CORES_TIPO[r.tipo]}`}
                    >
                      {r.tipo}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {r.titulo}
                      </span>
                      <span className="block truncate text-[12px] text-[var(--text-secondary)]">
                        {r.resumo}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ TOOLS */

function Tools() {
  const onMove = useSpotlight();
  const ref = useReveal<HTMLDivElement>();

  return (
    <section id="ferramentas" className="mx-auto max-w-6xl px-6 pb-20">
      <SectionHeader
        eyebrow="Ferramentas"
        title="Pequenos utilitários, grandes economias de tempo"
      />

      <div ref={ref} className="fade-in grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) =>
          t.href ? (
            <Link
              key={t.name}
              to={t.href}
              onMouseMove={onMove}
              className="hover-spot card-border rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md cursor-pointer block transition-all hover:scale-[1.02]"
            >
              <h3 className="font-display text-[16px] font-semibold text-[var(--text-primary)]">
                {t.name}
              </h3>

              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {t.desc}
              </p>
            </Link>
          ) : (
            <div
              key={t.name}
              onMouseMove={onMove}
              className="hover-spot card-border rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md cursor-default"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[16px] font-semibold text-[var(--text-primary)]">
                  {t.name}
                </h3>

                <span className="rounded-full border border-[color:var(--accent-amber)]/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[color:var(--accent-amber)]">
                  Em breve
                </span>
              </div>

              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {t.desc}
              </p>
            </div>
          ),
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ ARTICLES */

function SectionHeader({
  eyebrow,
  title,
  right,
}: {
  eyebrow: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex items-end justify-between gap-4">
      <div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
          {eyebrow}
        </div>
        <h2 className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)] md:text-2xl">
          {title}
        </h2>
      </div>
      {right}
    </div>
  );
}

function ArticleCard({ a, large = false }: { a: Article; large?: boolean }) {
  const onMove = useSpotlight();
  const cardClass = "block overflow-hidden rounded-2xl";
  const cardContent = (
    <>
      <div
        className={`relative w-full overflow-hidden rounded-t-2xl ${large ? "aspect-[16/10]" : "aspect-[16/9]"}`}
        style={a.imageUrl ? undefined : { background: a.cover }}
      >
        {a.imageUrl && (
          <img
            src={a.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_120%,rgba(0,0,0,0.55),transparent_60%)]" />
        <div className="absolute left-4 top-4 inline-flex items-center rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-white/85 backdrop-blur">
          {a.category}
        </div>
      </div>
      <div className="p-5 md:p-6">
        <h3
          className={`font-display font-semibold text-[var(--text-primary)] transition-colors duration-300 group-hover:text-[color:var(--primary-cyan)] ${large ? "text-xl md:text-2xl leading-snug" : "text-[17px] leading-snug"}`}
        >
          {a.title}
        </h3>
        {a.excerpt && (
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] line-clamp-3">
            {a.excerpt}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--text-secondary)]">
          <span>{a.author}</span>
          <span aria-hidden="true">·</span>
          <time>{a.date}</time>
          {a.readTime && (
            <>
              <span aria-hidden="true">·</span>
              <span>{a.readTime} de leitura</span>
            </>
          )}
        </div>
      </div>
    </>
  );

  return (
    <article
      onMouseMove={onMove}
      className="hover-spot card-border group rounded-2xl bg-[rgba(22,31,48,0.55)] backdrop-blur-md transition-transform duration-500 hover:-translate-y-0.5"
    >
      {a.slug ? (
        <Link to="/artigos/$slug" params={{ slug: a.slug }} className={cardClass}>
          {cardContent}
        </Link>
      ) : (
        <div className={cardClass}>{cardContent}</div>
      )}
    </article>
  );
}

function ArticlesFeatured({ featured }: { featured: Article[] }) {
  const ref1 = useReveal<HTMLDivElement>();
  return (
    <section id="artigos" className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHeader
        eyebrow="Em destaque"
        title="O que ler primeiro nesta semana"
        right={
          <Link
            to="/artigos"
            className="hidden text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] md:inline story-link"
          >
            Ver todos →
          </Link>
        }
      />
      <div ref={ref1} className="fade-in grid grid-cols-1 gap-6 md:grid-cols-3">
        {featured.map((a) => (
          <ArticleCard key={a.title} a={a} large />
        ))}
      </div>
    </section>
  );
}

function ArticlesRecent({ recent }: { recent: Article[] }) {
  const ref2 = useReveal<HTMLDivElement>();
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHeader eyebrow="Recentes" title="Atualizações da semana" />
      <div ref={ref2} className="fade-in grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recent.map((a) => (
          <ArticleCard key={a.title} a={a} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ NEWS */

function LatestNews({ noticias }: { noticias: Noticia[] }) {
  const ref = useReveal<HTMLDivElement>();
  if (noticias.length === 0) return null;

  return (
    <section id="noticias" className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHeader
        eyebrow="Notícias"
        title="O que aconteceu agora em tecnologia"
        right={
          <Link
            to="/noticias"
            className="hidden text-[13px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] md:inline story-link"
          >
            Ver todas →
          </Link>
        }
      />
      <div ref={ref} className="fade-in grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {noticias.map((n) => (
          <NewsCardPequeno key={n.slug} n={n} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ CATEGORIES */

function Categories() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="categorias" className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHeader eyebrow="Categorias" title="Navegue por tema" />
      <div ref={ref} className="fade-in grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <CategoryCard key={c.name} cat={c} />
        ))}
      </div>
    </section>
  );
}

function CategoryCard({ cat }: { cat: { name: string; sub: string[] } }) {
  const onMove = useSpotlight();
  const categorySlugs: Record<string, string> = {
    "Inteligência Artificial": "inteligencia-artificial",
    "Engenharia de Software": "engenharia-de-software",
    Dados: "banco-de-dados",
    Cibersegurança: "ciberseguranca",
    "Cloud & DevOps": "cloud-devops",
    Carreira: "carreira",
  };

  return (
    <Link
      to="/categorias/$categoria"
      params={{
        categoria:
          categorySlugs[cat.name] ??
          cat.name
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\\u0300-\\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
      }}
      onMouseMove={onMove}
      aria-label={"Explorar o tema " + cat.name}
      className="hover-spot card-border group block rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--primary-cyan)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-[16px] font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[color:var(--primary-cyan)]">
          {cat.name}
        </h3>
        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--primary-cyan)] transition-transform group-hover:translate-x-1" />
      </div>
      <ul className="mt-3 space-y-1.5 text-[13.5px] text-[var(--text-secondary)]">
        {cat.sub.map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-[color:var(--secondary-jade)]" />
            <span>{s}</span>
          </li>
        ))}
      </ul>
      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--primary-cyan)]">
        Explorar tema <ArrowRight className="h-3 w-3" />
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------ PROJECTS */

function Projects() {
  const onMove = useSpotlight();
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="projetos" className="mx-auto max-w-6xl px-6 pb-24">
      <SectionHeader eyebrow="Projetos" title="Coisas que estamos construindo" />
      <div ref={ref} className="fade-in grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => {
          const card = (
            <>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-[16px] font-semibold text-[var(--text-primary)]">
                  {p.name}
                </h3>
                {"href" in p ? (
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--primary-cyan)]" />
                ) : (
                  <span className="rounded-full border border-[color:var(--accent-amber)]/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[color:var(--accent-amber)]">
                    Em breve
                  </span>
                )}
              </div>
              <p className="mt-2 text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                {p.desc}
              </p>
            </>
          );

          return "href" in p && p.href ? (
            <Link
              key={p.name}
              to={p.href}
              onMouseMove={onMove}
              className="hover-spot card-border group block rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--primary-cyan)]"
              aria-label="Acessar Radar Tech"
            >
              {card}
            </Link>
          ) : (
            <div
              key={p.name}
              onMouseMove={onMove}
              className="hover-spot card-border rounded-2xl bg-[rgba(22,31,48,0.55)] p-5 backdrop-blur-md cursor-default"
            >
              {card}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ FAQ */

function FAQ() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 pb-24">
      <SectionHeader eyebrow="FAQ" title="Perguntas frequentes" />
      <div ref={ref} className="fade-in space-y-3">
        {faq.map((f) => (
          <details key={f.q} className="faq-item">
            <summary>{f.q}</summary>
            <div>{f.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ COOKIE */

function CookieBanner() {
  // LGPD banner — inativo por padrão conforme spec (não armazena nada agora).
  return null;
}

/* ------------------------------------------------------------ FOOTER */

function Footer() {
  return (
    <footer className="site-footer border-t border-[var(--glass-border)]">
      <div className="footer-inner mx-auto flex max-w-6xl flex-col gap-7 px-6 py-10">
        <div className="footer-brand">
          <div className="footer-logo flex flex-col">
            <span className="logo-mark font-display text-[15px] font-bold tracking-[0.18em] text-[var(--text-primary)]">
              DIGITALTECH
            </span>
            <span className="logo-tagline mt-1 text-[13px] text-[color:var(--secondary-jade)]">
              Tecnologia em um Minuto
            </span>
          </div>
        </div>
        <div className="footer-links">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[var(--text-secondary)]">
            <li>
              <Link to="/sobre" className="transition-colors hover:text-[var(--text-primary)]">
                Sobre
              </Link>
            </li>
            <li>
              <Link to="/contato" className="transition-colors hover:text-[var(--text-primary)]">
                Contato
              </Link>
            </li>
            <li>
              <Link
                to="/politica-de-privacidade"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link to="/termos" className="transition-colors hover:text-[var(--text-primary)]">
                Termos de Uso
              </Link>
            </li>
          </ul>
        </div>
        <div className="footer-social">
          <ul className="flex flex-col gap-2 text-[13px] text-[var(--text-secondary)]">
            <li>
              <a
                href="https://github.com/michel-freitas"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                GitHub — Michel Freitas Dev
              </a>
            </li>
            <li>
              <a
                href="https://linkedin.com/in/michel-freitas-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                LinkedIn — Michel Freitas Dev
              </a>
            </li>
            <li>
              <a
                href="https://tiktok.com/@digitaltech00"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                TikTok — DigitalTech
              </a>
            </li>
          </ul>
        </div>
        <p className="footer-copy text-[13px] text-[var(--text-secondary)]">
          © 2026 Michel Freitas. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}

function ServicesHomeSection() {
  const cards = [
    {
      titulo: "Sites e landing pages",
      descricao: "Presença digital profissional para seu negócio.",
      icone: Globe2,
    },
    {
      titulo: "Automação Python",
      descricao: "Menos tarefas repetitivas nos seus processos.",
      icone: Workflow,
    },
    {
      titulo: "Banco de dados",
      descricao: "Informações organizadas e consultas SQL.",
      icone: Database,
    },
    {
      titulo: "Sistemas web",
      descricao: "Aplicações avaliadas conforme sua necessidade.",
      icone: Code2,
    },
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div className="overflow-hidden rounded-3xl border border-[rgba(0,212,255,0.24)] bg-[linear-gradient(120deg,rgba(0,212,255,0.09),rgba(22,31,48,0.62)_58%,rgba(61,220,151,0.05))] p-6 md:p-9">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary-cyan)]">
              Soluções DigitalTech
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-[var(--text-primary)] md:text-3xl">
              Precisa de uma solução tecnológica?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Conheça os serviços e encontre um caminho para tirar seu projeto do papel.
            </p>
          </div>
          <Link
            to="/servicos"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[var(--primary-cyan)] hover:text-white"
          >
            Conhecer todos os serviços <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ titulo, descricao, icone: Icone }) => (
            <Link
              key={titulo}
              to="/servicos"
              className="group rounded-xl border border-[var(--glass-border)] bg-[rgba(11,16,32,0.42)] p-4 transition-colors hover:border-[rgba(0,212,255,0.4)]"
            >
              <Icone className="h-5 w-5 text-[var(--primary-cyan)]" />
              <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">{titulo}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {descricao}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Home() {
  const { artigos: artigosDB, noticias, radar, investigacoes } = Route.useLoaderData();
  const artigosPublicados: Article[] = artigosDB.map((a, i) => ({
    ...a,
    cover: COVER_GRADIENTS[i % COVER_GRADIENTS.length],
  }));
  const featured: Article[] = artigosPublicados.slice(0, 3);
  const recent: Article[] = artigosPublicados.slice(3, 9);

  return (
    <div className="min-h-screen">
      <main>
        <Hero totalArtigos={artigosPublicados.length} />
        <ArticlesFeatured featured={featured} />
        <LatestNews noticias={noticias} />
        <RadarHomeSection result={radar} />
        <InvestigacaoHomeSection items={investigacoes} />
        <ServicesHomeSection />
        <Tools />
        <ArticlesRecent recent={recent} />
        <Categories />
        <Projects />
        <FAQ />

        <section className="mx-auto max-w-3xl px-6 pb-24">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)] md:text-2xl mb-6">
            Sobre
          </h2>
          <div className="space-y-5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
            <p>
              Seja bem-vindo. Se você estava esperando mais um blog genérico feito em WordPress,
              errou de endereço.
            </p>
            <p>
              Este projeto foi construído na unha, codificado linha por linha, com doses generosas
              de Inteligência Artificial, quantidades preocupantes de café e pouca inteligência
              humana.
            </p>
            <div>
              <p className="font-semibold text-[var(--text-primary)] mb-1">O Propósito</p>
              <p>
                O DigitalTech é um projeto acadêmico do curso de Análise e Desenvolvimento de
                Sistemas (ADS). Nasceu da necessidade de colocar a teoria em prática e virou um
                laboratório vivo de desenvolvimento de software, engenharia de prompt e testes de
                paciência.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[var(--text-primary)] mb-3">
                O que você encontra aqui
              </p>
              <ul className="space-y-2">
                <li>
                  <span className="text-[var(--text-primary)] font-medium">
                    Ferramentas Práticas
                  </span>{" "}
                  — Utilitários desenvolvidos para resolver problemas reais. Sem frescura, sem
                  cadastro obrigatório.
                </li>
                <li>
                  <span className="text-[var(--text-primary)] font-medium">Notícias & Artigos</span>{" "}
                  — O que está acontecendo de relevante no mundo da tecnologia, novas linguagens,
                  ferramentas e o que o mercado está exigindo.
                </li>
                <li>
                  <span className="text-[var(--text-primary)] font-medium">Dev aos 40</span> —
                  Histórias reais dos bastidores de quem decidiu entrar na área de tecnologia depois
                  dos 40. Com direito a dores nas costas, código que não compila e a certeza de que
                  sempre tem mais uma coisa para aprender.
                </li>
              </ul>
            </div>
            <p className="border-t border-[var(--glass-border)] pt-5 text-[13px]">
              <span className="text-[var(--text-primary)] font-medium">Status do servidor:</span>{" "}
              rodando na base da gambiarra premium, IA e muita determinação. Sinta-se em casa para
              explorar, usar as ferramentas e olhar o código. Ele está no GitHub, sem vergonha
              nenhuma.
            </p>
          </div>
        </section>
      </main>
      <CookieBanner />
    </div>
  );
}
