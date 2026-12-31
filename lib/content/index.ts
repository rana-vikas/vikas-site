import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parseFrontmatter } from "@/lib/markdown/frontmatter";
import { countWords, imageSources, parseMarkdown } from "@/lib/markdown/parse";
import { z } from "zod";
import {
  careerFileSchema,
  challengeFileSchema,
  cricketFileSchema,
  fitnessFileSchema,
  journalFrontmatterSchema,
  photographyFileSchema,
  profileSchema,
  promptsFileSchema,
  slug as slugSchema,
  tripFileSchema,
} from "./schema";

// Reads and validates everything under content/. Each getter below returns
// what its page needs, already filtered to published items and sorted.
//
// Files are read when a page renders (once per page at build time for a
// static export), so edits show up on the next build — or immediately in
// `next dev`. An invalid file fails loudly with the file name and the field.

export const DEFAULT_CONTENT_DIR = path.join(process.cwd(), "content");

export class ContentError extends Error {
  constructor(file: string, detail: string) {
    super(`Invalid content in ${file}:\n${detail}`);
    this.name = "ContentError";
  }
}

function readJson<T extends z.ZodType>(dir: string, rel: string, schema: T): z.output<T> {
  const file = path.join(dir, rel);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new ContentError(rel, error instanceof Error ? error.message : String(error));
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new ContentError(rel, z.prettifyError(parsed.error));
  }
  return parsed.data;
}

// Every *.json file in a folder, keyed by slug (the file name). Missing folder = none.
function readCollection<T extends z.ZodType<object>>(
  dir: string,
  folder: string,
  schema: T,
): Array<z.output<T> & { slug: string }> {
  const full = path.join(dir, folder);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => {
      const slug = name.slice(0, -".json".length);
      const rel = `${folder}/${name}`;
      if (!slugSchema.safeParse(slug).success) {
        throw new ContentError(rel, "File name must be a slug: lowercase letters, numbers, and hyphens.");
      }
      return Object.assign(readJson(dir, rel, schema), { slug });
    });
}

// Every *.md article in a folder: validated `---` header + the Markdown body.
function readJournal(dir: string) {
  const folder = "journal";
  const full = path.join(dir, folder);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => {
      const slug = name.slice(0, -".md".length);
      const rel = `${folder}/${name}`;
      if (!slugSchema.safeParse(slug).success) {
        throw new ContentError(rel, "File name must be a slug: lowercase letters, numbers, and hyphens.");
      }
      let parsed: ReturnType<typeof parseFrontmatter>;
      try {
        parsed = parseFrontmatter(fs.readFileSync(path.join(full, name), "utf8"));
      } catch (error) {
        throw new ContentError(rel, error instanceof Error ? error.message : String(error));
      }
      const meta = journalFrontmatterSchema.safeParse(parsed.data);
      if (!meta.success) throw new ContentError(rel, z.prettifyError(meta.error));
      const blocks = parseMarkdown(parsed.body);
      return {
        ...meta.data,
        slug,
        id: slug,
        blocks,
        // Listed as `{ src }` objects so the build's missing-file check covers
        // images used inside the article too.
        images: imageSources(blocks).map((src) => ({ src })),
        readingMinutes: Math.max(1, Math.ceil(countWords(parsed.body) / 200)),
      };
    })
    .filter((post) => post.published)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}

// Adds a stable `id` and the file position as `order`, then drops drafts.
function publishedWithIds<T extends { published: boolean }>(items: T[], prefix: string) {
  return items
    .map((item, index) => ({ ...item, id: `${prefix}-${index}`, order: index }))
    .filter((item) => item.published);
}

const time = (date: Date | null) => date?.getTime() ?? -Infinity;

// Every public-file path the content points at: image `src`s and the resume.
function referencedFiles(value: unknown, found: string[] = []): string[] {
  if (Array.isArray(value)) {
    value.forEach((item) => referencedFiles(item, found));
  } else if (value && typeof value === "object" && !(value instanceof Date)) {
    for (const [key, child] of Object.entries(value)) {
      if ((key === "src" || key === "resume") && typeof child === "string") found.push(child);
      else referencedFiles(child, found);
    }
  }
  return found;
}

// Fails the build on a typo'd or forgotten image instead of shipping a broken <img>.
function assertFilesExist(content: object, publicDir: string) {
  const missing = [...new Set(referencedFiles(content))].filter(
    (src) => !fs.existsSync(path.join(publicDir, decodeURI(src))),
  );
  if (missing.length > 0) {
    throw new ContentError(
      "content/",
      `These files are referenced but missing from public/ (run \`npm run images\`?):\n${missing
        .map((src) => `  ${src}`)
        .join("\n")}`,
    );
  }
}

export function loadContent(
  dir: string = DEFAULT_CONTENT_DIR,
  publicDir: string = path.join(dir, "..", "public"),
) {
  const profile = readJson(dir, "profile.json", profileSchema);
  const careerFile = readJson(dir, "career.json", careerFileSchema);
  const fitnessFile = readJson(dir, "fitness.json", fitnessFileSchema);
  const cricketFile = readJson(dir, "cricket.json", cricketFileSchema);
  const photographyFile = readJson(dir, "photography.json", photographyFileSchema);

  const career = {
    experiences: publishedWithIds(careerFile.experience, "experience").sort(
      (a, b) => b.startDate.getTime() - a.startDate.getTime(),
    ),
    skills: publishedWithIds(careerFile.skills, "skill"),
    // Featured projects first, then file order.
    projects: publishedWithIds(careerFile.projects, "project").sort(
      (a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order,
    ),
    achievements: publishedWithIds(careerFile.achievements, "achievement"),
    certifications: publishedWithIds(careerFile.certifications, "certification"),
  };

  const challenges = readCollection(dir, "fitness-challenges", challengeFileSchema)
    .filter((challenge) => challenge.published)
    .map((challenge) => {
      const entries = publishedWithIds(challenge.entries, `${challenge.slug}-day`).sort(
        (a, b) => a.dayNumber - b.dayNumber,
      );
      return { ...challenge, id: challenge.slug, entries, entryCount: entries.length };
    })
    .sort((a, b) => a.lengthDays - b.lengthDays);

  const fitness = {
    journey: fitnessFile.journey,
    // Newest first; undated ones last, in file order.
    competitions: publishedWithIds(fitnessFile.competitions, "competition").sort(
      (a, b) => time(b.date) - time(a.date) || a.order - b.order,
    ),
    challenges,
  };

  const tournaments = publishedWithIds(cricketFile.tournaments, "tournament");
  const tournamentsBySlug = new Map(tournaments.map((tournament) => [tournament.slug, tournament]));
  const cricket = {
    team: cricketFile.team,
    players: publishedWithIds(cricketFile.players, "player"),
    matches: publishedWithIds(cricketFile.matches, "match")
      .map((match) => {
        if (match.tournament && !tournamentsBySlug.has(match.tournament)) {
          throw new ContentError(
            "cricket.json",
            `Match vs ${match.opponent} references unknown tournament "${match.tournament}".`,
          );
        }
        return { ...match, tournament: match.tournament ? tournamentsBySlug.get(match.tournament)! : null };
      })
      .sort((a, b) => b.matchDate.getTime() - a.matchDate.getTime()),
    tournaments,
    memories: publishedWithIds(cricketFile.memories, "memory"),
  };

  const albums = publishedWithIds(photographyFile.albums, "album").map((album) => ({
    ...album,
    id: album.slug,
    photos: publishedWithIds(album.photos, `${album.slug}-photo`),
  }));
  const photography = {
    equipment: publishedWithIds(photographyFile.equipment, "equipment"),
    albums,
    featuredPhotos: albums.flatMap((album) => album.photos.filter((photo) => photo.featured)),
  };

  const trips = readCollection(dir, "travel", tripFileSchema)
    .filter((trip) => trip.published)
    .map((trip) => ({
      ...trip,
      id: trip.slug,
      locations: trip.locations.map((location, index) => ({
        ...location,
        id: `${trip.slug}-location-${index}`,
        order: index,
      })),
      memories: publishedWithIds(trip.memories, `${trip.slug}-memory`),
    }))
    .sort((a, b) => b.startDate.getTime() - a.startDate.getTime())
    // The newest trip is the "latest" one (badge on its card, homepage feature).
    .map((trip, index) => ({ ...trip, latest: index === 0 }));

  const journal = readJournal(dir);

  // prompts.json is optional: no file means no prompts yet.
  const promptsPath = path.join(dir, "prompts.json");
  const promptsFile = fs.existsSync(promptsPath)
    ? readJson(dir, "prompts.json", promptsFileSchema)
    : { prompts: [] };
  const seenPrompts = new Set<string>();
  const prompts = promptsFile.prompts
    .map((prompt) => {
      if (seenPrompts.has(prompt.slug)) {
        throw new ContentError("prompts.json", `Two prompts share the slug "${prompt.slug}".`);
      }
      seenPrompts.add(prompt.slug);
      return { ...prompt, id: prompt.slug };
    })
    .filter((prompt) => prompt.published);

  const content = { profile, career, fitness, cricket, photography, trips, journal, prompts };
  assertFilesExist(content, publicDir);
  return content;
}

export type Content = ReturnType<typeof loadContent>;

// Per-render memo so a page calling several getters reads the files once.
const content = cache(() => loadContent());

export const getProfile = () => content().profile;
export const getCareer = () => content().career;
export const getFitness = () => content().fitness;
export const getChallenges = () => content().fitness.challenges;
export const getChallenge = (slug: string) =>
  content().fitness.challenges.find((challenge) => challenge.slug === slug) ?? null;
export const getCricket = () => content().cricket;
export const getPhotography = () => content().photography;
export const getFeaturedPhotos = (limit = 4) => content().photography.featuredPhotos.slice(0, limit);
export const getTrips = () => content().trips;
export const getTrip = (slug: string) => content().trips.find((trip) => trip.slug === slug) ?? null;
export const getLatestTrip = () => content().trips[0] ?? null;
export const getJournal = () => content().journal;
export const getJournalPost = (slug: string) => content().journal.find((post) => post.slug === slug) ?? null;
export const getPrompts = () => content().prompts;

// Item types for components to import.
export type Profile = Content["profile"];
export type JournalPost = Content["journal"][number];
export type Prompt = Content["prompts"][number];
export type Experience = Content["career"]["experiences"][number];
export type Skill = Content["career"]["skills"][number];
export type Project = Content["career"]["projects"][number];
export type Achievement = Content["career"]["achievements"][number];
export type Certification = Content["career"]["certifications"][number];
export type Competition = Content["fitness"]["competitions"][number];
export type FitnessChallenge = Content["fitness"]["challenges"][number];
export type FitnessEntry = FitnessChallenge["entries"][number];
export type CricketTeam = Content["cricket"]["team"];
export type CricketPlayer = Content["cricket"]["players"][number];
export type CricketMatch = Content["cricket"]["matches"][number];
export type Tournament = Content["cricket"]["tournaments"][number];
export type CricketMemory = Content["cricket"]["memories"][number];
export type Equipment = Content["photography"]["equipment"][number];
export type PhotoAlbum = Content["photography"]["albums"][number];
export type Photo = PhotoAlbum["photos"][number];
export type TravelTrip = Content["trips"][number];
export type TravelLocation = TravelTrip["locations"][number];
export type TravelMemory = TravelTrip["memories"][number];
export type ContentImage = Photo["image"];
