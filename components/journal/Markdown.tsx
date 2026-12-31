import Image from "next/image";
import Link from "next/link";
import type { Block, Inline } from "@/lib/markdown/parse";

// Renders the tree from lib/markdown/parse.ts as React elements. Nothing here
// uses dangerouslySetInnerHTML, so article text can't inject markup.

function Inlines({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((node, index) => {
        switch (node.type) {
          case "text":
            return node.text;
          case "strong":
            return (
              <strong key={index} className="font-semibold text-foreground">
                <Inlines nodes={node.children} />
              </strong>
            );
          case "em":
            return (
              <em key={index}>
                <Inlines nodes={node.children} />
              </em>
            );
          case "code":
            return (
              <code
                key={index}
                className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.9em] text-gold-soft"
              >
                {node.text}
              </code>
            );
          case "link": {
            const className = "text-gold underline underline-offset-4 hover:text-gold-soft";
            const children = <Inlines nodes={node.children} />;
            // Site-internal links use the router; everything else is a plain link.
            return node.href.startsWith("/") ? (
              <Link key={index} href={node.href} className={className}>
                {children}
              </Link>
            ) : (
              <a key={index} href={node.href} className={className} rel="noopener noreferrer">
                {children}
              </a>
            );
          }
        }
      })}
    </>
  );
}

const headingClass = {
  2: "mt-12 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl",
  3: "mt-10 text-xl font-semibold tracking-tight text-foreground",
  4: "mt-8 text-lg font-semibold text-foreground",
} as const;

export function Markdown({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5 text-lg leading-8 text-foreground-secondary">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const Tag = `h${block.level}` as "h2" | "h3" | "h4";
            return (
              <Tag key={index} className={headingClass[block.level]}>
                <Inlines nodes={block.children} />
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p key={index}>
                <Inlines nodes={block.children} />
              </p>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={index}
                className={`space-y-2 pl-6 marker:text-gold ${block.ordered ? "list-decimal" : "list-disc"}`}
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <Inlines nodes={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={index} className="glass rounded-2xl px-6 py-4 text-base text-foreground-secondary">
                <Inlines nodes={block.children} />
              </blockquote>
            );
          case "code":
            return (
              <pre
                key={index}
                className="glass overflow-x-auto rounded-2xl p-5 font-mono text-sm leading-7 text-foreground"
              >
                <code>{block.text}</code>
              </pre>
            );
          case "image":
            return (
              <Image
                key={index}
                src={block.src}
                alt={block.alt}
                width={1600}
                height={900}
                className="h-auto w-full rounded-2xl"
              />
            );
          case "rule":
            return <hr key={index} className="border-[var(--glass-border)]" />;
        }
      })}
    </div>
  );
}
