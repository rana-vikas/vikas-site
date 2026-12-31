import { z } from "zod";

// Schemas for the files in content/. They validate what you write by hand and
// normalize it into the shape the page components consume: real Date objects,
// `null` for anything left out, and multi-line text joined back into one string.
//
// Conventions for the JSON files:
//   - Dates are "YYYY-MM" or "YYYY-MM-DD" (UTC, matching the old DB values).
//   - `published` is optional and defaults to true; set it to false for drafts.
//   - Array order in the file is the display order — no `order` field needed.
//   - Images are { "src": "/images/...", "alt": "..." }, with src pointing at
//     a file under public/.

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slug = z
  .string()
  .regex(slugPattern, "Use lowercase letters, numbers, and hyphens only");

const date = z
  .string()
  .regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Use "YYYY-MM" or "YYYY-MM-DD"')
  .transform((value) => new Date(`${value.length === 7 ? `${value}-01` : value}T00:00:00Z`));

// Optional field that comes out as `null` when absent, like a nullable DB column.
function optional<T extends z.ZodType>(schema: T) {
  return schema.optional().transform((value) => value ?? null);
}

// A block of text written either as one string or as an array of lines.
function text(separator: string) {
  return z
    .union([z.string(), z.array(z.string())])
    .transform((value) => (Array.isArray(value) ? value.join(separator) : value));
}

const published = z.boolean().default(true);

export const imageSchema = z.object({
  src: z.string().startsWith("/", 'Image src must start with "/" (a path under public/)'),
  alt: optional(z.string()),
  width: optional(z.number().int().positive()),
  height: optional(z.number().int().positive()),
});

// ── Profile ──────────────────────────────────────────────────────────────────

export const profileSchema = z.object({
  name: z.string().min(1),
  headline: z.string().min(1),
  tagline: z.string().min(1),
  // Array entries are paragraphs.
  summary: optional(text("\n\n")),
  // Path to a PDF under public/, e.g. "/files/resume.pdf".
  resume: optional(z.string().startsWith("/")),
});

// ── Career ───────────────────────────────────────────────────────────────────

export const experienceSchema = z.object({
  company: z.string().min(1),
  title: z.string().min(1),
  location: optional(z.string()),
  startDate: date,
  endDate: optional(date),
  current: z.boolean().default(false),
  // Array entries render as bullet points.
  description: optional(text("\n")),
  published,
});

export const skillSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  published,
});

export const projectSchema = z.object({
  slug,
  title: z.string().min(1),
  summary: z.string().min(1),
  description: optional(text("\n")),
  url: optional(z.string()),
  repoUrl: optional(z.string()),
  cover: optional(imageSchema),
  featured: z.boolean().default(false),
  published,
});

export const achievementSchema = z.object({
  title: z.string().min(1),
  description: optional(z.string()),
  date: optional(date),
  published,
});

export const certificationSchema = z.object({
  title: z.string().min(1),
  issuer: z.string().min(1),
  date: optional(date),
  url: optional(z.string()),
  published,
});

export const careerFileSchema = z.object({
  experience: z.array(experienceSchema),
  skills: z.array(skillSchema),
  projects: z.array(projectSchema),
  achievements: z.array(achievementSchema),
  certifications: z.array(certificationSchema),
});

// ── Fitness ──────────────────────────────────────────────────────────────────

export const competitionSchema = z.object({
  name: z.string().min(1),
  result: optional(z.string()),
  location: optional(z.string()),
  date: optional(date),
  published,
});

export const fitnessFileSchema = z.object({
  journey: z.object({
    startYear: z.number().int().min(1900).max(2100),
    story: optional(text("\n\n")),
  }),
  competitions: z.array(competitionSchema),
});

export const fitnessEntrySchema = z.object({
  dayNumber: z.number().int().positive(),
  date: optional(date),
  title: optional(z.string()),
  notes: optional(text("\n")),
  image: optional(imageSchema),
  published,
});

// One file per challenge: content/fitness-challenges/<slug>.json
export const challengeFileSchema = z.object({
  title: z.string().min(1),
  lengthDays: z.number().int().positive(),
  summary: optional(z.string()),
  startDate: optional(date),
  endDate: optional(date),
  published,
  entries: z.array(fitnessEntrySchema).default([]),
});

// ── Cricket ──────────────────────────────────────────────────────────────────

export const cricketPlayerSchema = z.object({
  name: z.string().min(1),
  role: optional(z.string()),
  bio: optional(z.string()),
  photo: optional(imageSchema),
  published,
});

export const tournamentSchema = z.object({
  // Matches reference a tournament by this slug.
  slug,
  name: z.string().min(1),
  location: optional(z.string()),
  startDate: optional(date),
  endDate: optional(date),
  result: optional(z.string()),
  published,
});

export const cricketMatchSchema = z.object({
  opponent: z.string().min(1),
  matchDate: date,
  result: optional(z.string()),
  summary: optional(text("\n")),
  // Slug of an entry in `tournaments`, if the match was part of one.
  tournament: optional(slug),
  published,
});

export const cricketMemorySchema = z.object({
  title: z.string().min(1),
  caption: optional(z.string()),
  image: optional(imageSchema),
  date: optional(date),
  published,
});

export const cricketFileSchema = z.object({
  team: z.object({
    name: z.string().min(1),
    foundedYear: z.number().int().min(1900).max(2100),
    tagline: optional(z.string()),
    story: optional(text("\n\n")),
  }),
  players: z.array(cricketPlayerSchema),
  tournaments: z.array(tournamentSchema),
  matches: z.array(cricketMatchSchema),
  memories: z.array(cricketMemorySchema),
});

// ── Photography ──────────────────────────────────────────────────────────────

export const equipmentSchema = z.object({
  name: z.string().min(1),
  category: optional(z.string()),
  description: optional(z.string()),
  published,
});

export const photoSchema = z.object({
  image: imageSchema,
  caption: optional(z.string()),
  // Featured photos (first 4) appear in the homepage teaser.
  featured: z.boolean().default(false),
  camera: optional(z.string()),
  lens: optional(z.string()),
  aperture: optional(z.string()),
  shutterSpeed: optional(z.string()),
  iso: optional(z.number().int().positive()),
  focalLength: optional(z.string()),
  takenAt: optional(date),
  published,
});

export const albumSchema = z.object({
  slug,
  title: z.string().min(1),
  published,
  photos: z.array(photoSchema),
});

export const photographyFileSchema = z.object({
  equipment: z.array(equipmentSchema),
  albums: z.array(albumSchema),
});

// ── Travel ───────────────────────────────────────────────────────────────────

export const travelLocationSchema = z.object({
  name: z.string().min(1),
  description: optional(z.string()),
  latitude: optional(z.number().min(-90).max(90)),
  longitude: optional(z.number().min(-180).max(180)),
});

export const travelMemorySchema = z.object({
  title: z.string().min(1),
  caption: optional(z.string()),
  image: optional(imageSchema),
  published,
});

// One file per trip: content/travel/<slug>.json. The most recent published
// trip (by startDate) is the one featured on the homepage.
export const tripFileSchema = z.object({
  title: z.string().min(1),
  location: z.string().min(1),
  // Plain text; array entries are paragraphs.
  summary: optional(text("\n\n")),
  startDate: date,
  endDate: optional(date),
  cover: optional(imageSchema),
  published,
  locations: z.array(travelLocationSchema).default([]),
  memories: z.array(travelMemorySchema).default([]),
});

// ── Journal & Prompts ────────────────────────────────────────────────────────

export const JOURNAL_CATEGORIES = ["Tech", "Fitness", "Thoughts"] as const;

// The `---` header of content/journal/<slug>.md (the article text is the body).
export const journalFrontmatterSchema = z.object({
  title: z.string().min(1),
  date,
  category: z.enum(JOURNAL_CATEGORIES),
  summary: z.string().min(1),
  tags: z.array(z.string()).default([]),
  cover: optional(imageSchema),
  published,
});

export const promptSchema = z.object({
  slug,
  title: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(1),
  // Array entries are lines of the prompt.
  prompt: text("\n"),
  tags: z.array(z.string()).default([]),
  // Optional note such as "Works with any chat model".
  model: optional(z.string()),
  featured: z.boolean().default(false),
  published,
});

export const promptsFileSchema = z.object({ prompts: z.array(promptSchema) });
