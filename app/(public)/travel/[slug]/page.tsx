import Image from "next/image";
import { notFound } from "next/navigation";
import { getTrip, getTrips } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { Itinerary } from "@/components/travel/Itinerary";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";
import type { GalleryImage } from "@/components/gallery/Lightbox";
import { pageMetadata } from "@/lib/seo/metadata";

// One static page per file in content/travel/; any other slug 404s.
export const dynamicParams = false;

// A static export refuses a dynamic route with zero pages, so while there are
// no trips we emit one placeholder that renders the 404 page. It can't clash
// with a real trip: content file names must be slugs, which can't contain "_".
const NO_TRIPS_PLACEHOLDER = "__no-trips";

export function generateStaticParams() {
  const trips = getTrips();
  if (trips.length === 0) return [{ slug: NO_TRIPS_PLACEHOLDER }];
  return trips.map((trip) => ({ slug: trip.slug }));
}

export async function generateMetadata(props: PageProps<"/travel/[slug]">) {
  const { slug } = await props.params;
  const trip = getTrip(slug);
  if (!trip) return {};

  return pageMetadata({
    title: trip.title,
    description: trip.summary?.split("\n\n")[0] ?? `${trip.location} — travel trip`,
    path: `/travel/${trip.slug}`,
    image: trip.cover?.src,
  });
}

export default async function TripPage(props: PageProps<"/travel/[slug]">) {
  const { slug } = await props.params;
  const trip = getTrip(slug);

  if (!trip) {
    notFound();
  }

  const galleryPhotos: GalleryImage[] = trip.memories.flatMap((memory) =>
    memory.image ? [{ id: memory.id, image: memory.image, caption: memory.caption }] : [],
  );

  return (
    <>
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-32">
        <FadeIn>
          {trip.cover && (
            <div className="relative mb-8 aspect-video overflow-hidden rounded-2xl">
              <Image
                src={trip.cover.src}
                alt={trip.cover.alt ?? trip.title}
                fill
                className="object-cover"
              />
            </div>
          )}
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {trip.title}
          </h1>
          <p className="mt-2 text-muted">{trip.location}</p>
          {trip.summary && (
            <div className="mt-6 max-w-2xl space-y-4 text-lg text-muted">
              {trip.summary.split("\n\n").map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
        </FadeIn>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Itinerary
          </h2>
        </FadeIn>
        <div className="mt-8">
          <Itinerary locations={trip.locations} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Gallery
          </h2>
        </FadeIn>
        <div className="mt-8">
          <PhotoGallery photos={galleryPhotos} />
        </div>
      </section>
    </>
  );
}
