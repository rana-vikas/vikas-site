import { getFeaturedPhotos, getLatestTrip } from "@/lib/content";
import { Hero } from "@/components/hero/Hero";
import { Ticker } from "@/components/hero/Ticker";
import { WorldsGrid } from "@/components/cards/WorldsGrid";
import { JournalPromptsTeaser } from "@/components/journal/JournalPromptsTeaser";
import { LatestTravelSection } from "@/components/travel/LatestTravelSection";
import { PhotographyTeaser } from "@/components/photography/PhotographyTeaser";
import { RecruiterPanel } from "@/components/career/RecruiterPanel";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { Grain } from "@/components/effects/Grain";
import { pageMetadata } from "@/lib/seo/metadata";

const HOME_TITLE = "Vikas Rana — Engineer, Creator, Cricketer & Fitness Enthusiast";

export const metadata = {
  ...pageMetadata({
    title: HOME_TITLE,
    description:
      "Career, fitness, cricket, photography, and travel — the different worlds of one person.",
    path: "/",
  }),
  // Bypass the root layout's `%s | Vikas Rana` template — this title is
  // already fully branded, so applying the template would stutter into
  // "...Fitness Enthusiast | Vikas Rana".
  title: { absolute: HOME_TITLE },
};

export default function Home() {
  const latestTrip = getLatestTrip();
  const featuredPhotos = getFeaturedPhotos(4);

  return (
    <>
      <ScrollProgress />
      <Grain />
      <Hero />
      <Ticker />
      <WorldsGrid />
      <JournalPromptsTeaser />
      <LatestTravelSection trip={latestTrip} />
      <PhotographyTeaser photos={featuredPhotos} />
      <RecruiterPanel />
    </>
  );
}
