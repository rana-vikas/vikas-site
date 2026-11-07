import { notFound } from "next/navigation";
import { getChallenge, getChallenges } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { EntryList } from "@/components/fitness/EntryList";
import { pageMetadata } from "@/lib/seo/metadata";

// One static page per file in content/fitness-challenges/; any other slug 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return getChallenges().map((challenge) => ({ challengeSlug: challenge.slug }));
}

export async function generateMetadata(
  props: PageProps<"/fitness/challenges/[challengeSlug]">,
) {
  const { challengeSlug } = await props.params;
  const challenge = getChallenge(challengeSlug);
  if (!challenge) return {};

  return pageMetadata({
    title: challenge.title,
    description: challenge.summary ?? undefined,
    path: `/fitness/challenges/${challenge.slug}`,
  });
}

export default async function ChallengePage(
  props: PageProps<"/fitness/challenges/[challengeSlug]">,
) {
  const { challengeSlug } = await props.params;
  const challenge = getChallenge(challengeSlug);

  if (!challenge) {
    notFound();
  }

  // All logged days on one page — at most a few hundred short entries, and
  // static pages can't read ?page= query strings.
  return (
    <section className="mx-auto max-w-5xl px-6 pb-24 pt-32">
      <FadeIn>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {challenge.title}
        </h1>
        <p className="mt-4 text-muted">
          {challenge.entryCount} of {challenge.lengthDays} days logged
        </p>
        {challenge.summary && (
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {challenge.summary}
          </p>
        )}
      </FadeIn>
      <div className="mt-10">
        <EntryList entries={challenge.entries} />
      </div>
    </section>
  );
}
