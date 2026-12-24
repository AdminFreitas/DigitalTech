import type { ReactNode } from "react";
import { marked } from "marked";

type MdCell = {
  text?: string;
  tokens?: MdToken[];
};

type MdToken = {
  type: string;
  text?: string;
  raw?: string;
  depth?: number;
  ordered?: boolean;
  start?: number;
  items?: MdToken[];
  tokens?: MdToken[];
  href?: string;
  title?: string | null;
  lang?: string | null;
  code?: string;
  header?: MdCell[];
  rows?: MdCell[][];
  task?: boolean;
  checked?: boolean;
};

function tokenList(value: unknown): MdToken[] {
  return Array.isArray(value) ? (value as MdToken[]) : [];
}

function safeHref(value: string | undefined, image = false): string | null {
  if (!value) return null;
  const href = value.trim();
  if (href.startsWith("/") || href.startsWith("#")) return href;

  try {
    const url = new URL(href);
    if (
      url.protocol === "https:" ||
      (!image && (url.protocol === "http:" || url.protocol === "mailto:"))
    ) {
      return href;
    }
  } catch {
    return null;
  }

  return null;
}

function renderInline(tokens: MdToken[]): ReactNode[] {
  return tokens.map((token, index) => {
    const children = renderInline(tokenList(token.tokens));
    const key = `inline-${index}`;

    switch (token.type) {
      case "strong":
        return <strong key={key}>{children}</strong>;
      case "em":
        return <em key={key}>{children}</em>;
      case "del":
        return <del key={key}>{children}</del>;
      case "codespan":
        return (
          <code
            key={key}
            className="rounded bg-white/10 px-1.5 py-0.5 text-sm text-[var(--text-primary)]"
          >
            {token.text}
          </code>
        );
      case "br":
        return <br key={key} />;
      case "link": {
        const href = safeHref(token.href);
        return href ? (
          <a
            key={key}
            href={href}
            title={token.title || undefined}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-[var(--primary-cyan)] underline underline-offset-4"
          >
            {children}
          </a>
        ) : (
          <span key={key}>{children}</span>
        );
      }
      case "image": {
        const src = safeHref(token.href, true);
        return src ? (
          <img
            key={key}
            src={src}
            alt={token.text || ""}
            title={token.title || undefined}
            loading="lazy"
            className="my-5 max-h-[34rem] rounded-xl object-contain"
          />
        ) : null;
      }
      case "text":
        return (
          <span key={key}>
            {token.tokens?.length ? children : token.text || ""}
          </span>
        );
      case "html":
      case "escape":
        return <span key={key}>{token.text || token.raw || ""}</span>;
      default:
        return <span key={key}>{token.text || token.raw || ""}</span>;
    }
  });
}

function renderBlocks(tokens: MdToken[]): ReactNode[] {
  return tokens.map((token, index) => {
    const children = renderInline(tokenList(token.tokens));
    const key = `block-${index}`;

    switch (token.type) {
      case "heading": {
        const Heading = token.depth === 1 ? "h2" : token.depth === 2 ? "h2" : "h3";
        return (
          <Heading
            key={key}
            className="pt-6 font-display text-2xl font-bold text-[var(--text-primary)]"
          >
            {children}
          </Heading>
        );
      }
      case "paragraph":
        return <p key={key}>{children}</p>;
      case "blockquote":
        return (
          <blockquote
            key={key}
            className="border-l-2 border-[#8b7cff] pl-4 italic text-[var(--text-secondary)]"
          >
            {renderBlocks(tokenList(token.tokens))}
          </blockquote>
        );
      case "list": {
        const List = token.ordered ? "ol" : "ul";
        return (
          <List
            key={key}
            start={token.ordered ? token.start : undefined}
            className={
              token.ordered
                ? "list-decimal space-y-2 pl-6"
                : "list-disc space-y-2 pl-6"
            }
          >
            {(token.items || []).map((item, itemIndex) => (
              <li key={itemIndex}>
                {item.task && (
                  <input
                    type="checkbox"
                    checked={Boolean(item.checked)}
                    readOnly
                    className="mr-2"
                  />
                )}
                {renderBlocks(tokenList(item.tokens))}
              </li>
            ))}
          </List>
        );
      }
      case "code":
        return (
          <pre
            key={key}
            className="overflow-x-auto rounded-xl border border-[var(--glass-border)] bg-black/30 p-4 text-sm"
          >
            <code>{token.text || ""}</code>
          </pre>
        );
      case "hr":
        return <hr key={key} className="border-[var(--glass-border)]" />;
      case "table":
        return (
          <div key={key} className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              {token.header && (
                <thead>
                  <tr>
                    {token.header.map((cell, cellIndex) => (
                      <th
                        key={cellIndex}
                        className="border border-[var(--glass-border)] px-3 py-2 text-left text-[var(--text-primary)]"
                      >
                        {renderInline(tokenList(cell.tokens))}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {(token.rows || []).map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className="border border-[var(--glass-border)] px-3 py-2"
                      >
                        {renderInline(tokenList(cell.tokens))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "space":
        return null;
      case "html":
        return <p key={key}>{token.text || token.raw || ""}</p>;
      default:
        return token.text ? <p key={key}>{token.text}</p> : null;
    }
  });
}

export function MarkdownContent({ content }: { content: string }) {
  const parsed = marked.lexer(content || "", {
    gfm: true,
    breaks: false,
  }) as unknown as MdToken[];

  return <div className="space-y-4">{renderBlocks(parsed)}</div>;
}
