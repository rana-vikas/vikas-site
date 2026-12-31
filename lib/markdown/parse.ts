// A small, safe Markdown reader for journal articles. It turns text into a
// plain data tree (no HTML strings), which components/journal/Markdown.tsx
// renders as React elements — so nothing in an article can inject markup.
//
// Supported: ## / ### / #### headings, paragraphs, **bold**, *italic*,
// `code`, [links](url), - and 1. lists, > quotes, ``` code blocks, ---, and
// an image on its own line: ![alt](/images/…).

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3 | 4; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "quote"; children: Inline[] }
  | { type: "code"; language: string | null; text: string }
  | { type: "image"; src: string; alt: string }
  | { type: "rule" };

// Only these link targets are kept; anything else (e.g. javascript:) becomes plain text.
const SAFE_URL = /^(https?:\/\/|mailto:|\/|#)/i;

const INLINE =
  /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(_[^_\s][^_]*_)|(\[[^\]]+\]\([^)\s]+\))/;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  while (rest.length > 0) {
    const match = INLINE.exec(rest);
    if (!match) {
      out.push({ type: "text", text: rest });
      break;
    }
    if (match.index > 0) out.push({ type: "text", text: rest.slice(0, match.index) });
    const token = match[0];
    if (token.startsWith("`")) {
      out.push({ type: "code", text: token.slice(1, -1) });
    } else if (token.startsWith("**")) {
      out.push({ type: "strong", children: parseInline(token.slice(2, -2)) });
    } else if (token.startsWith("*") || token.startsWith("_")) {
      out.push({ type: "em", children: parseInline(token.slice(1, -1)) });
    } else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token)!;
      const children = parseInline(link[1]);
      out.push(SAFE_URL.test(link[2]) ? { type: "link", href: link[2], children } : { type: "text", text: link[1] });
    }
    rest = rest.slice(match.index + token.length);
  }
  return out;
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i++;
      continue;
    }

    const fence = /^```\s*([\w-]*)\s*$/.exec(line);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++; // closing fence
      blocks.push({ type: "code", language: fence[1] || null, text: code.join("\n") });
      continue;
    }

    const heading = /^(#{1,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const level = Math.max(2, heading[1].length) as 2 | 3 | 4;
      blocks.push({ type: "heading", level, children: parseInline(heading[2]) });
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push({ type: "rule" });
      i++;
      continue;
    }

    const image = /^!\[([^\]]*)\]\((\S+?)\)\s*$/.exec(line);
    if (image) {
      blocks.push({ type: "image", alt: image[1], src: image[2] });
      i++;
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push({ type: "quote", children: parseInline(quote.join(" ")) });
      continue;
    }

    const listMatch = /^(?:([-*])|(\d+)\.)\s+/.exec(line);
    if (listMatch) {
      const ordered = Boolean(listMatch[2]);
      const marker = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items: Inline[][] = [];
      while (i < lines.length && marker.test(lines[i])) {
        items.push(parseInline(lines[i++].replace(marker, "")));
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    // Paragraph: runs until a blank line or the start of another block.
    const para: string[] = [lines[i++].trim()];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s|```|>\s?|[-*]\s|\d+\.\s|(-{3,}|\*{3,})\s*$)/.test(lines[i])
    ) {
      para.push(lines[i++].trim());
    }
    blocks.push({ type: "paragraph", children: parseInline(para.join(" ")) });
  }

  return blocks;
}

// Every `![alt](src)` image in an article, so the build can check the files exist.
export function imageSources(blocks: Block[]): string[] {
  return blocks.flatMap((block) => (block.type === "image" ? [block.src] : []));
}

export function countWords(source: string): number {
  return source.split(/\s+/).filter(Boolean).length;
}
