import { getCricket } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { TeamStory } from "@/components/cricket/TeamStory";
import { PlayersGrid } from "@/components/cricket/PlayersGrid";
import { MatchesTimeline } from "@/components/cricket/MatchesTimeline";
import { TournamentsList } from "@/components/cricket/TournamentsList";
import { MemoriesGallery } from "@/components/cricket/MemoriesGallery";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Cricket",
  description: "Indus Knights — players, matches, tournaments, and memories.",
  path: "/cricket",
});

export default function CricketPage() {
  const { team, players, matches, tournaments, memories } = getCricket();

  return (
    <>
      <TeamStory team={team} />

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Players
          </h2>
        </FadeIn>
        <div className="mt-8">
          <PlayersGrid players={players} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Matches
          </h2>
        </FadeIn>
        <div className="mt-8">
          <MatchesTimeline matches={matches} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Tournaments
          </h2>
        </FadeIn>
        <div className="mt-8">
          <TournamentsList tournaments={tournaments} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Memories
          </h2>
        </FadeIn>
        <div className="mt-8">
          <MemoriesGallery memories={memories} />
        </div>
      </section>
    </>
  );
}
