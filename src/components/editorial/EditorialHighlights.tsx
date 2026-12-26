import { Link } from "@tanstack/react-router";

export type EditorialHighlightItem = {
  href: string;
  title: string;
  category: string;
  image?: string | null;
  imageAlt?: string | null;
  summary?: string | null;
  meta?: string | null;
  search?: Record<string, unknown>;
};

type EditorialHighlightsProps = {
  featured?: EditorialHighlightItem | null;
  secondary?: EditorialHighlightItem[];
  label?: string;
};

const fallbackImage =
  "bg-[radial-gradient(circle_at_25%_25%,rgba(0,212,255,.24),transparent_55%),#101a2c]";

export function EditorialHighlights({
  featured,
  secondary = [],
  label = "Conteúdos em destaque",
}: EditorialHighlightsProps) {
  if (!featured) return null;

  return (
    <section
      aria-label={label}
      className="mx-auto max-w-6xl px-4 pb-8 pt-[var(--header-clearance)] md:px-6"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Link
          to={featured.href as never}
          search={featured.search as never}
          className="group relative block min-h-[230px] overflow-hidden rounded-2xl border border-[var(--glass-border)] bg-[var(--bg-card)] lg:col-span-2 md:min-h-[270px]"
        >
          {featured.image ? (
            <img
              src={featured.image}
              alt={featured.imageAlt || featured.title}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]"
              loading="eager"
            />
          ) : (
            <div className={`absolute inset-0 ${fallbackImage}`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)]/95 via-[var(--bg-primary)]/35 via-35% to-transparent" />
          <div className="absolute inset-x-0 bottom-0 max-w-[92%] p-4 md:max-w-[82%] md:p-6">
            <span className="mb-2 inline-block rounded-full border border-[color:var(--primary-cyan)]/35 bg-[var(--bg-primary)]/45 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--primary-cyan)] backdrop-blur-sm">
              {featured.category}
            </span>
            <h2 className="line-clamp-2 font-display text-xl font-bold leading-snug text-white transition-colors group-hover:text-[var(--primary-cyan)] md:text-3xl">
              {featured.title}
            </h2>
            {featured.summary ? (
              <p className="mt-1 line-clamp-1 max-w-xl text-xs leading-5 text-white/85 md:text-sm">
                {featured.summary}
              </p>
            ) : null}
            {featured.meta ? (
              <p className="mt-2 text-[10px] text-white/70 md:text-xs">
                {featured.meta}
              </p>
            ) : null}
          </div>
        </Link>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
          {secondary.slice(0, 3).map((item, index) => (
            <Link
              key={item.href}
              to={item.href as never}
              search={item.search as never}
              className={`group relative block min-h-[140px] overflow-hidden rounded-xl border border-[var(--glass-border)] bg-[var(--bg-card)] lg:min-h-0 lg:flex-1 ${index === 2 ? "hidden lg:block" : ""}`}
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.imageAlt || item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <div className={`absolute inset-0 ${fallbackImage}`} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)]/90 via-[var(--bg-primary)]/25 via-40% to-transparent" />
              <div className="absolute inset-x-0 bottom-0 max-w-[94%] p-3">
                <span className="mb-1 inline-block rounded bg-[var(--bg-primary)]/45 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--secondary-jade)] backdrop-blur-sm">
                  {item.category}
                </span>
                <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-white transition-colors group-hover:text-[var(--primary-cyan)] md:text-sm">
                  {item.title}
                </h3>
                {item.meta ? (
                  <p className="mt-1 text-[9px] text-white/70">{item.meta}</p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
