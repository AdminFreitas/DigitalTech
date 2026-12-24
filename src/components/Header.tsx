import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { BookOpen, Compass, Menu as MenuIcon, Newspaper, Radar, Wrench } from "lucide-react";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { GlassSearch, type GlassSearchLayer } from "@/components/liquid-glass/glass-search";
import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";
import { pesquisar, pesquisarRadar } from "@/lib/pesquisa";
import { pesquisarInvestigacoes } from "@/lib/investigacoes";

const SWEEP_COLORS = ["#007BFF", "#00D4FF", "#7DEAFF", "#E3FBFF"];

function navigateWithSweep(href: string, source: Element) {
  const destination = new URL(href, window.location.href);

  if (
    destination.origin !== window.location.origin ||
    (destination.pathname === window.location.pathname &&
      destination.search === window.location.search)
  ) {
    if (destination.href !== window.location.href) window.location.assign(destination.href);
    return;
  }

  const played = sweepPage({
    ...sweepFrom(source, "top"),
    colors: SWEEP_COLORS,
    work: new Promise((resolve) => window.setTimeout(resolve, 300)),
    change: () => window.location.assign(destination.href),
  });

  if (!played) window.location.assign(destination.href);
}

export function Header() {
  const ref = useRef<HTMLElement>(null);

  const searchLayers = useMemo<GlassSearchLayer[]>(
    () => [
      {
        value: "articles",
        label: "Artigos",
        icon: <BookOpen />,
        search: async (query) =>
          pesquisar(query, 100)
            .filter((item) => item.tipo === "Artigo")
            .map((item) => ({
              value: item.url,
              label: item.titulo,
              description: item.resumo,
            })),
      },
      {
        value: "news",
        label: "Notícias",
        icon: <Newspaper />,
        search: async (query) =>
          pesquisar(query, 100)
            .filter((item) => item.tipo === "Notícia")
            .map((item) => ({
              value: item.url,
              label: item.titulo,
              description: item.resumo,
            })),
      },
      {
        value: "radar",
        label: "Radar Tech",
        icon: <Radar />,
        search: async (query) => {
          if (query.trim().length < 2) return [];
          const results = await pesquisarRadar({ data: query });
          return results.map((item) => ({
            value: item.url,
            label: item.titulo,
            description: item.resumo,
          }));
        },
      },
      {
        value: "investigacoes",
        label: "Investigação Digital",
        icon: <Compass />,
        search: async (query) => {
          const results = await pesquisarInvestigacoes({ data: query });
          return results.map((item) => ({ value: item.url, label: item.titulo, description: item.resumo }));
        },
      },
      {
        value: "tools",
        label: "Ferramentas",
        icon: <Wrench />,
        search: async (query) =>
          pesquisar(query, 100)
            .filter((item) => item.tipo === "Ferramenta")
            .map((item) => ({
              value: item.url,
              label: item.titulo,
              description: item.resumo,
            })),
      },
      {
        value: "pages",
        label: "Páginas",
        icon: <Compass />,
        items: [
          { value: "/servicos", label: "Serviços", keywords: ["consultoria", "soluções"] },
          { value: "/contato", label: "Contato", keywords: ["fale conosco", "suporte"] },
          { value: "/artigos", label: "Todos os artigos" },
          { value: "/noticias", label: "Todas as notícias" },
          { value: "/radar-tech", label: "Radar Tech" },
          { value: "/ferramentas", label: "Todas as ferramentas" },
          { value: "/", label: "Página inicial", keywords: ["home", "início"] },
        ],
      },
    ],
    [],
  );

  const searchField = (className: string) => (
    <GlassSearch
      label="Pesquisar no DigitalTech"
      placeholder="Buscar artigos, notícias, investigações, Radar Tech..."
      layers={searchLayers}
      limit={8}
      layersAfter={1200}
      tempo="quick"
      empty="Nenhum resultado encontrado"
      className={className}
      onAction={(item) => {
        navigateWithSweep(item.value, ref.current ?? document.body);
      }}
    />
  );

  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      ref.current.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // One delegated handler gives the same transition to internal navigation throughout the site.
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      ) {
        return;
      }

      const destination = new URL(anchor.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        (destination.pathname === window.location.pathname &&
          destination.search === window.location.search)
      ) {
        return;
      }

      event.preventDefault();
      navigateWithSweep(destination.href, anchor);
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, []);

  const links = [
    { href: "/noticias", label: "Notícias" },
    { href: "/radar-tech", label: "Radar Tech" },
    { href: "/investigacao-digital", label: "Investigação Digital" },
    { href: "/artigos", label: "Artigos" },
    { href: "/servicos", label: "Serviços" },
    { href: "/ferramentas", label: "Ferramentas" },
    { href: "/#categorias", label: "Categorias" },
    { href: "/#faq", label: "FAQ" },
    { href: "/contato", label: "Contato" },
  ];

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="fixed inset-x-0 top-0 z-50 transition-colors duration-500 data-[scrolled=true]:bg-[rgba(11,16,32,0.78)] data-[scrolled=true]:backdrop-blur-xl data-[scrolled=true]:border-b data-[scrolled=true]:border-[var(--glass-border)]"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span
            className="text-[1.05rem] font-bold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            digitaltech<span className="text-[#00D4FF]">.</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-6 text-[13px] text-[var(--text-secondary)]">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="transition-colors duration-300 hover:text-[var(--text-primary)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden min-w-0 flex-1 justify-end xl:flex">
          {searchField("w-[19rem] max-w-full")}
        </div>

        <div className="xl:hidden">
          <GlassMenu tempo="quick">
            <GlassMenuTrigger aria-label="Abrir menu" className="w-12 px-0">
              <MenuIcon className="h-5 w-5" />
            </GlassMenuTrigger>
            <GlassMenuContent
              align="end"
              className="max-h-[min(75vh,36rem)] min-w-[min(20rem,calc(100vw-2rem))] overflow-y-auto"
            >
              <div className="p-2">{searchField("w-full")}</div>
              <GlassMenuSeparator />
              {links.map((link) => (
                <GlassMenuItem
                  key={link.label}
                  onSelect={() => navigateWithSweep(link.href, ref.current ?? document.body)}
                >
                  {link.label}
                </GlassMenuItem>
              ))}
            </GlassMenuContent>
          </GlassMenu>
        </div>
      </div>
    </header>
  );
}
