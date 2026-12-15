import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const pattern =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*(.+?)\*\*|\u0060(.+?)\u0060|\*(.+?)\*)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));

    if (match[2] && match[3]) {
      let safeUrl: string | null = null;
      try {
        const parsed = new URL(match[3]);
        if (parsed.protocol === "https:" || parsed.protocol === "http:")
          safeUrl = parsed.toString();
      } catch {
        safeUrl = null;
      }
      nodes.push(
        safeUrl ? (
          <a
            key={key++}
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[color:var(--primary-cyan)] underline"
          >
            {match[2]}
          </a>
        ) : (
          match[2]
        ),
      );
    } else if (match[4]) {
      nodes.push(
        <strong key={key++} className="text-[var(--text-primary)]">
          {match[4]}
        </strong>,
      );
    } else if (match[5]) {
      nodes.push(
        <code key={key++} className="rounded bg-[var(--bg-card)] px-1.5 py-0.5 text-[13px]">
          {match[5]}
        </code>,
      );
    } else if (match[6]) {
      nodes.push(<em key={key++}>{match[6]}</em>);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

/** Renderizador Markdown limitado: cria elementos React e nunca injeta HTML recebido do agente. */
export function MarkdownContent({ markdown }: { markdown: string }) {
  const lines = String(markdown ?? "")
    .replace(/\r/g, "")
    .split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }

    if (line.startsWith("\u0060\u0060\u0060")) {
      index += 1;
      const code: string[] = [];
      while (index < lines.length && !lines[index].trim().startsWith("\u0060\u0060\u0060")) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push(
        <pre
          key={blocks.length}
          className="overflow-x-auto rounded-xl bg-[var(--bg-card)] p-4 text-sm"
        >
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const Heading = heading[1].length === 1 ? "h2" : "h3";
      blocks.push(
        <Heading
          key={blocks.length}
          className="font-display text-xl font-semibold text-[var(--text-primary)]"
        >
          {renderInline(heading[2])}
        </Heading>,
      );
      index += 1;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) {
        quote.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push(
        <blockquote
          key={blocks.length}
          className="border-l-2 border-[var(--primary-cyan)]/50 pl-4 text-[var(--text-secondary)]"
        >
          {quote.map((part, i) => (
            <p key={i}>{renderInline(part)}</p>
          ))}
        </blockquote>,
      );
      continue;
    }

    const unordered = /^[-*]\s+/.test(line);
    const ordered = /^\d+\.\s+/.test(line);
    if (unordered || ordered) {
      const items: string[] = [];
      const matcher = unordered ? /^[-*]\s+/ : /^\d+\.\s+/;
      while (index < lines.length && matcher.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(matcher, ""));
        index += 1;
      }
      const List = unordered ? "ul" : "ol";
      blocks.push(
        <List
          key={blocks.length}
          className={unordered ? "list-disc space-y-1 pl-6" : "list-decimal space-y-1 pl-6"}
        >
          {items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </List>,
      );
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,3})\s+/.test(lines[index].trim()) &&
      !/^>\s?/.test(lines[index].trim()) &&
      !/^[-*]\s+/.test(lines[index].trim()) &&
      !/^\d+\.\s+/.test(lines[index].trim()) &&
      !lines[index].trim().startsWith("\u0060\u0060\u0060")
    ) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    blocks.push(<p key={blocks.length}>{renderInline(paragraph.join(" "))}</p>);
  }

  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)]">
      {blocks}
    </div>
  );
}
