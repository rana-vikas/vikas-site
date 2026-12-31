import { describe, expect, it } from "vitest";
import { parseFrontmatter } from "./frontmatter";
import { countWords, imageSources, parseInline, parseMarkdown } from "./parse";

describe("parseFrontmatter", () => {
  it("reads strings, booleans, lists and dotted keys", () => {
    const { data, body } = parseFrontmatter(
      [
        "---",
        "title: Hello: world",
        'summary: "Quoted text"',
        "tags: [ai, 'prompts', ]",
        "published: false",
        "cover.src: /images/a.webp",
        "cover.alt: A picture",
        "---",
        "",
        "Body text",
      ].join("\n"),
    );
    expect(data).toEqual({
      title: "Hello: world",
      summary: "Quoted text",
      tags: ["ai", "prompts"],
      published: false,
      cover: { src: "/images/a.webp", alt: "A picture" },
    });
    expect(body).toBe("Body text");
  });

  it("handles Windows line endings", () => {
    const { data, body } = parseFrontmatter("---\r\ntitle: A\r\n---\r\n\r\nHi");
    expect(data).toEqual({ title: "A" });
    expect(body).toBe("Hi");
  });

  it("rejects a missing or unclosed header and malformed lines", () => {
    expect(() => parseFrontmatter("no header")).toThrow(/header/);
    expect(() => parseFrontmatter("---\ntitle: A\nbody")).toThrow(/never closed/);
    expect(() => parseFrontmatter("---\njust text\n---\n")).toThrow(/key: value/);
  });
});

describe("parseMarkdown", () => {
  it("parses headings, paragraphs and lists", () => {
    const blocks = parseMarkdown("# Top\n\nHello\nworld\n\n- a\n- b\n\n1. one\n2. two");
    expect(blocks.map((b) => b.type)).toEqual(["heading", "paragraph", "list", "list"]);
    // "#" is mapped to an h2: the article title is already the page's h1.
    expect(blocks[0]).toMatchObject({ type: "heading", level: 2 });
    expect(blocks[1]).toMatchObject({ type: "paragraph", children: [{ type: "text", text: "Hello world" }] });
    expect(blocks[2]).toMatchObject({ ordered: false });
    expect(blocks[3]).toMatchObject({ ordered: true });
  });

  it("keeps code blocks verbatim", () => {
    const [block] = parseMarkdown("```ts\nconst a = **1**;\n\nx\n```");
    expect(block).toEqual({ type: "code", language: "ts", text: "const a = **1**;\n\nx" });
  });

  it("parses quotes, rules and images", () => {
    const blocks = parseMarkdown("> quoted\n> more\n\n---\n\n![A cat](/images/cat.webp)");
    expect(blocks.map((b) => b.type)).toEqual(["quote", "rule", "image"]);
    expect(imageSources(blocks)).toEqual(["/images/cat.webp"]);
  });

  it("does not loop on a bare marker line", () => {
    expect(() => parseMarkdown("# \n\ntext")).not.toThrow();
  });
});

describe("parseInline", () => {
  it("parses bold, italic, code and links", () => {
    const nodes = parseInline("a **b** *c* `d` [e](/f)");
    expect(nodes.map((n) => n.type)).toEqual(["text", "strong", "text", "em", "text", "code", "text", "link"]);
  });

  it("drops unsafe link targets but keeps the text", () => {
    const unsafe = parseInline("[x](javascript:alert)");
    expect(unsafe).toEqual([{ type: "text", text: "x" }]);
    expect(parseInline("[x](javascript:alert(1))").some((node) => node.type === "link")).toBe(false);
    expect(parseInline("[x](https://example.com)")[0]).toMatchObject({ type: "link", href: "https://example.com" });
  });

  it("never produces HTML from angle brackets", () => {
    expect(parseInline("<script>alert(1)</script>")).toEqual([
      { type: "text", text: "<script>alert(1)</script>" },
    ]);
  });
});

it("counts words", () => {
  expect(countWords("one two  three\nfour")).toBe(4);
});
