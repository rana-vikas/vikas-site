// Reads the small `---` header at the top of a journal article:
//
//   ---
//   title: How I structure prompts
//   date: 2026-03-14
//   category: Tech
//   tags: [ai, prompts]
//   published: true
//   cover.src: /images/journal/cover.webp
//   ---
//
// Values are strings, `true`/`false`, or `[a, b]` lists. A dotted key
// (`cover.src`) builds a nested object. Validation happens afterwards, with
// the schema in lib/content/schema.ts.

export type FrontmatterResult = { data: Record<string, unknown>; body: string };

function parseValue(raw: string): unknown {
  const value = raw.trim();
  if (value === "true") return true;
  if (value === "false") return false;
  if (value.startsWith("[") && value.endsWith("]")) {
    return value
      .slice(1, -1)
      .split(",")
      .map((item) => stripQuotes(item.trim()))
      .filter((item) => item.length > 0);
  }
  return stripQuotes(value);
}

function stripQuotes(value: string): string {
  const quoted =
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")));
  return quoted ? value.slice(1, -1) : value;
}

function assign(target: Record<string, unknown>, key: string, value: unknown) {
  const parts = key.split(".");
  let node = target;
  for (const part of parts.slice(0, -1)) {
    const next = node[part];
    node = typeof next === "object" && next !== null ? (next as Record<string, unknown>) : (node[part] = {});
  }
  node[parts[parts.length - 1]] = value;
}

export function parseFrontmatter(source: string): FrontmatterResult {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  if (!text.startsWith("---\n")) {
    throw new Error('Missing the "---" header at the top of the file.');
  }
  const end = text.indexOf("\n---", 4);
  if (end === -1) {
    throw new Error('The "---" header is never closed.');
  }

  const data: Record<string, unknown> = {};
  for (const line of text.slice(4, end).split("\n")) {
    if (line.trim() === "" || line.trim().startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) {
      throw new Error(`Header line has no "key: value": "${line}"`);
    }
    assign(data, line.slice(0, colon).trim(), parseValue(line.slice(colon + 1)));
  }

  const body = text.slice(end + 4).replace(/^\n+/, "");
  return { data, body };
}
