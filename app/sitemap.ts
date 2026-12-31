import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getChallenges, getJournal, getTrips } from "@/lib/content";

// Generated once at build time (required for the static export).
export const dynamic = "force-static";

const staticRoutes: { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number }[] = [
  { path: "", changeFrequency: "monthly", priority: 1 },
  { path: "/career", changeFrequency: "monthly", priority: 0.8 },
  { path: "/fitness", changeFrequency: "monthly", priority: 0.8 },
  { path: "/fitness/challenges", changeFrequency: "monthly", priority: 0.6 },
  { path: "/cricket", changeFrequency: "monthly", priority: 0.7 },
  { path: "/photography", changeFrequency: "monthly", priority: 0.7 },
  { path: "/travel", changeFrequency: "monthly", priority: 0.8 },
  { path: "/journal", changeFrequency: "weekly", priority: 0.7 },
  { path: "/prompts", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const trips = getTrips();
  const challenges = getChallenges();
  const posts = getJournal();
  // Content has no edit timestamps; the build time is when it last changed.
  const builtAt = new Date();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route.path}`,
    lastModified: builtAt,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const tripEntries: MetadataRoute.Sitemap = trips.map((trip) => ({
    url: `${siteConfig.url}/travel/${trip.slug}`,
    lastModified: builtAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const challengeEntries: MetadataRoute.Sitemap = challenges.map((challenge) => ({
    url: `${siteConfig.url}/fitness/challenges/${challenge.slug}`,
    lastModified: builtAt,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteConfig.url}/journal/${post.slug}`,
    lastModified: post.date,
    changeFrequency: "yearly",
    priority: 0.6,
  }));

  return [...staticEntries, ...tripEntries, ...challengeEntries, ...postEntries];
}
