import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu as MenuIcon, Search } from "lucide-react";
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuSeparator, GlassMenuTrigger } from "@/components/liquid-glass/glass-menu";
import { SearchModal } from "@/components/SearchModal";
import { sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";

const SWEEP_COLORS = ["#007BFF", "#00D4FF", "#7DEAFF", "#E3FBFF"];

function navigateWithSweep(href: string, source: Element) {
  const destination = new URL(href, window.location.href);

  // External links, same-page anchors and the current URL keep their native behavior.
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
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (!ref.current) return;
      ref.current.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // One delegated handler gives the same transition to internal links throughout the site:
  // cards, article links, category links, header navigation and footer navigation.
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span
            className="text-[1.05rem] font-bold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            digitaltech<span className="text-[#00D4FF]">.</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden xl:block">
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
          </ul>
        </nav>

        <div className="hidden xl:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Pesquisar"
            title="Pesquisar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--text-secondary)] transition-all duration-300 hover:border-[color:var(--primary-cyan)] hover:text-[var(--text-primary)]"
          >
            <Search className="h-5 w-5" />
          </button>
        </div>

        <div className="xl:hidden">
          <GlassMenu tempo="quick">
            <GlassMenuTrigger aria-label="Abrir menu" className="w-12 px-0">
              <MenuIcon className="h-5 w-5" />
            </GlassMenuTrigger>
            <GlassMenuContent align="end" className="max-h-[min(70vh,32rem)] min-w-64 overflow-y-auto">
              <GlassMenuItem onSelect={() => setSearchOpen(true)}>
                <Search className="h-4 w-4" />
                Pesquisar
              </GlassMenuItem>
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

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
