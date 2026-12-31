import Link from "next/link";
import { notFound } from "next/navigation";
import { getJournal, getJournalPost } from "@/lib/content";
import { formatDayMonthYear } from "@/lib/utils/date";
import { FadeIn } from "@/components/animations/FadeIn";
import { Markdown } from "@/components/journal/Markdown";
import { pageMetadata } from "@/lib/seo/metadata";

// One static page per file in content/journal/; any other slug 404s.
export const dynamicParams = false;

// A static export refuses a dynamic route with zero pages, so while there are
// no articles we emit one placeholder that renders the 404 page. It can't
// clash with a real article: file names must be slugs, which can't contain "_".
const NO_POSTS_PLACEHOLDER = "__no-posts";

export function generateStaticParams() {
  const posts = getJournal();
  if (posts.length === 0) return [{ slug: NO_POSTS_PLACEHOLDER }];
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<"/journal/[slug]">) {
  const { slug } = await props.params;
  const post = getJournalPost(slug);
  if (!post) return {};

  return pageMetadata({
    title: post.title,
    description: post.summary,
    path: `/journal/${post.slug}`,
    image: post.cover?.src,
  });
}

export default async function JournalPostPage(props: PageProps<"/journal/[slug]">) {
  const { slug } = await props.params;
  const post = getJournalPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-6 pb-24 pt-32">
      <FadeIn>
        <Link
          href="/journal"
          className="inline-flex min-h-11 items-center text-sm text-foreground-secondary hover:text-gold"
        >
          ← Journal
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">{post.category}</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-foreground sm:text-5xl">{post.title}</h1>
        <p className="mt-4 text-sm text-muted">
          {formatDayMonthYear(post.date)} · {post.readingMinutes} min read
        </p>
      </FadeIn>
      <div className="mt-10">
        <Markdown blocks={post.blocks} />
      </div>
      {post.tags.length > 0 && (
        <p className="mt-12 text-sm text-muted">{post.tags.map((tag) => `#${tag}`).join("  ")}</p>
      )}
    </article>
  );
}
