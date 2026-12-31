import { getPrompts } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { PromptLibrary } from "@/components/prompts/PromptLibrary";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Prompts",
  description: "A library of AI prompts to copy and use.",
  path: "/prompts",
});

export default function PromptsPage() {
  const prompts = getPrompts().map((prompt) => ({
    slug: prompt.slug,
    title: prompt.title,
    category: prompt.category,
    summary: prompt.summary,
    prompt: prompt.prompt,
    tags: prompt.tags,
    model: prompt.model,
  }));

  return (
    <section className="mx-auto max-w-5xl px-6 pb-24 pt-32">
      <FadeIn>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Prompts</h1>
        <p className="mt-3 max-w-xl text-lg text-foreground-secondary">
          Prompts I use and like. Copy one, adjust the bracketed parts, and make it your own.
        </p>
      </FadeIn>
      <div className="mt-10">
        {prompts.length > 0 ? (
          <PromptLibrary prompts={prompts} />
        ) : (
          <p className="text-sm text-muted">No prompts published yet.</p>
        )}
      </div>
    </section>
  );
}
