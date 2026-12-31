"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type JournalItem = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string; // already formatted, e.g. "20 Dec 2026"
  readingMinutes: number;
};

export function JournalList({ posts }: { posts: JournalItem[] }) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(posts.map((post) => post.category))], [posts]);
  const visible = category === "All" ? posts : posts.filter((post) => post.category === category);

  return (
    <div>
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

      <ul className="mt-8 grid gap-5 sm:grid-cols-2">
        {visible.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/journal/${post.slug}`}
              className="glass group flex h-full flex-col rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{post.category}</p>
              <h2 className="mt-3 font-serif text-2xl leading-snug text-foreground">{post.title}</h2>
              <p className="mt-3 flex-1 text-sm text-foreground-secondary">{post.summary}</p>
              <p className="mt-5 text-xs text-muted">
                {post.date} · {post.readingMinutes} min read
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
