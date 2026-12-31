"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/prompts/CopyButton";

export type PromptItem = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  prompt: string;
  tags: string[];
  model: string | null;
};

export function PromptLibrary({ prompts }: { prompts: PromptItem[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => ["All", ...new Set(prompts.map((p) => p.category))], [prompts]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return prompts.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!needle) return true;
      return [p.title, p.summary, p.prompt, p.tags.join(" ")].join(" ").toLowerCase().includes(needle);
    });
  }, [prompts, category, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={`glass min-h-11 cursor-pointer rounded-full px-4 text-sm transition-colors ${
                category === name ? "border-gold text-gold" : "text-foreground-secondary hover:text-foreground"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="block text-sm text-muted">
          Search prompts
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. review"
            className="glass mt-1 block min-h-11 w-full rounded-xl px-3 text-sm text-foreground outline-none focus:border-gold sm:w-64"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="mt-10 text-sm text-muted">No prompts match that search.</p>
      ) : (
        <ul className="mt-8 grid gap-5 lg:grid-cols-2">
          {visible.map((p) => (
            <li key={p.slug} id={p.slug} className="glass flex flex-col rounded-3xl p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{p.category}</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">{p.title}</h2>
              <p className="mt-1 text-sm text-foreground-secondary">{p.summary}</p>
              <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-2xl border border-[var(--glass-border)] bg-black/40 p-4 font-mono text-[13px] leading-6 text-foreground">
                {p.prompt}
              </pre>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <CopyButton text={p.prompt} />
                <p className="text-xs text-muted">
                  {[p.model, ...p.tags.map((tag) => `#${tag}`)].filter(Boolean).join(" · ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
