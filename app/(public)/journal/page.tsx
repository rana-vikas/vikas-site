import { getJournal } from "@/lib/content";
import { formatDayMonthYear } from "@/lib/utils/date";
import { FadeIn } from "@/components/animations/FadeIn";
import { JournalList } from "@/components/journal/JournalList";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Journal",
  description: "Notes on technology, training and life.",
  path: "/journal",
});

export default function JournalPage() {
  const posts = getJournal().map((post) => ({
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    category: post.category,
    date: formatDayMonthYear(post.date),
    readingMinutes: post.readingMinutes,
  }));

  return (
    <section className="mx-auto max-w-5xl px-6 pb-24 pt-32">
      <FadeIn>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Journal</h1>
        <p className="mt-3 max-w-xl text-lg text-foreground-secondary">
          Notes on technology, training and life.
        </p>
      </FadeIn>
      <div className="mt-10">
        {posts.length > 0 ? (
          <JournalList posts={posts} />
        ) : (
          <p className="text-sm text-muted">No articles published yet.</p>
        )}
      </div>
    </section>
  );
}
