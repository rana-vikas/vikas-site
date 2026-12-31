import Link from "next/link";
import { getJournal, getPrompts } from "@/lib/content";
import { formatDayMonthYear } from "@/lib/utils/date";
import { FadeIn } from "@/components/animations/FadeIn";
import { CopyButton } from "@/components/prompts/CopyButton";

// Homepage section: the three newest articles and one prompt to try.
export function JournalPromptsTeaser() {
  const posts = getJournal().slice(0, 3);
  const prompts = getPrompts();
  const featured = prompts.find((prompt) => prompt.featured) ?? prompts[0] ?? null;

  if (posts.length === 0 && !featured) return null;

  return (
    <section className="mx-auto max-w-[1200px] px-[18px] py-24 sm:px-8 lg:px-12 lg:py-32">
      <FadeIn>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gold">Journal &amp; Prompts</p>
        <h2 className="mt-4 font-condensed text-[clamp(44px,7vw,96px)] font-black uppercase leading-[0.92] text-foreground">
          Words &amp; <span className="text-gold">prompts.</span>
        </h2>
      </FadeIn>

      <div className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        {posts.length > 0 && (
          <FadeIn className="glass rounded-[28px] p-7">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">Latest from the Journal</h3>
            <ul className="mt-2">
              {posts.map((post) => (
                <li key={post.slug} className="border-t border-[var(--glass-border)] first:border-t-0">
                  <Link href={`/journal/${post.slug}`} className="group flex items-center justify-between gap-4 py-5">
                    <span>
                      <span className="block font-serif text-xl leading-snug text-foreground">{post.title}</span>
                      <span className="mt-1 block text-xs text-muted">
                        <span className="mr-2 rounded-full border border-[var(--glass-border)] px-2.5 py-0.5 uppercase tracking-[0.12em] text-gold">
                          {post.category}
                        </span>
                        {formatDayMonthYear(post.date)} · {post.readingMinutes} min read
                      </span>
                    </span>
                    <span aria-hidden className="text-xl text-gold transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/journal" className="inline-flex min-h-11 items-center text-sm font-semibold text-gold hover:underline">
              Read the Journal →
            </Link>
          </FadeIn>
        )}

        {featured && (
          <FadeIn delay={0.1} className="glass rounded-[28px] p-7">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">A prompt to try</h3>
            <p className="mt-2 font-serif text-2xl text-foreground">{featured.title}</p>
            <p className="mt-1 text-sm text-foreground-secondary">{featured.summary}</p>
            <pre className="mt-4 whitespace-pre-wrap rounded-2xl border border-[var(--glass-border)] bg-black/40 p-4 font-mono text-[13px] leading-6 text-foreground">
              {featured.prompt}
            </pre>
            <div className="mt-4">
              <CopyButton text={featured.prompt} />
            </div>
            <Link href="/prompts" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-gold hover:underline">
              Browse all prompts →
            </Link>
          </FadeIn>
        )}
      </div>
    </section>
  );
}
