import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ContentError, loadContent } from "./index";

describe("content/ (the real site content)", () => {
  const content = loadContent();

  it("loads and validates every file", () => {
    expect(content.profile.name).toBe("Vikas Rana");
    expect(content.career.experiences).toHaveLength(6);
    expect(content.career.skills).toHaveLength(25);
    expect(content.career.projects).toHaveLength(6);
    expect(content.career.achievements).toHaveLength(1);
    expect(content.career.certifications).toHaveLength(7);
    expect(content.fitness.competitions).toHaveLength(1);
    expect(content.fitness.challenges.map((c) => c.slug)).toEqual(["100-day", "365-day"]);
    expect(content.cricket.team.name).toBe("Indus Knights");
  });

  it("restores the same text the database held", () => {
    const [current] = content.career.experiences;
    expect(current.current).toBe(true);
    expect(current.startDate.toISOString()).toBe("2022-12-01T00:00:00.000Z");
    expect(current.description?.split("\n")).toHaveLength(7);
    expect(content.profile.summary?.split("\n\n")).toHaveLength(3);
  });

  it("loads the journal and prompts", () => {
    expect(content.journal.length).toBeGreaterThan(0);
    const dates = content.journal.map((post) => post.date.getTime());
    expect(dates).toEqual([...dates].sort((x, y) => y - x));
    for (const post of content.journal) {
      expect(post.blocks.length).toBeGreaterThan(0);
      expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
    }
    expect(content.prompts.length).toBeGreaterThan(0);
    expect(new Set(content.prompts.map((p) => p.slug)).size).toBe(content.prompts.length);
  });

  it("sorts experience newest first", () => {
    const starts = content.career.experiences.map((e) => e.startDate.getTime());
    expect(starts).toEqual([...starts].sort((a, b) => b - a));
  });
});

describe("loadContent with fixtures", () => {
  let dir: string;

  function write(rel: string, data: unknown) {
    const file = path.join(dir, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data));
  }

  function baseFixture() {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
    write("profile.json", { name: "A", headline: "B", tagline: "C" });
    write("career.json", { experience: [], skills: [], projects: [], achievements: [], certifications: [] });
    write("fitness.json", { journey: { startYear: 2021 }, competitions: [] });
    write("cricket.json", {
      team: { name: "T", foundedYear: 2015 },
      players: [],
      tournaments: [],
      matches: [],
      memories: [],
    });
    write("photography.json", { equipment: [], albums: [] });
  }

  afterEach(() => {
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  });

  it("works with empty sections and no travel/challenge folders", () => {
    baseFixture();
    const content = loadContent(dir);
    expect(content.trips).toEqual([]);
    expect(content.fitness.challenges).toEqual([]);
    expect(content.profile.summary).toBeNull();
  });

  it("drops drafts and orders trips newest first", () => {
    baseFixture();
    write("travel/old-trip.json", { title: "Old", location: "X", startDate: "2024-01" });
    write("travel/new-trip.json", { title: "New", location: "Y", startDate: "2026-03-10" });
    write("travel/draft-trip.json", { title: "Draft", location: "Z", startDate: "2026-09", published: false });
    const { trips } = loadContent(dir);
    expect(trips.map((t) => t.slug)).toEqual(["new-trip", "old-trip"]);
    expect(trips.map((t) => t.latest)).toEqual([true, false]);
  });

  it("puts featured projects first and keeps file order otherwise", () => {
    baseFixture();
    write("career.json", {
      experience: [],
      skills: [],
      projects: [
        { slug: "a", title: "A", summary: "a" },
        { slug: "b", title: "B", summary: "b", featured: true },
        { slug: "c", title: "C", summary: "c" },
      ],
      achievements: [],
      certifications: [],
    });
    expect(loadContent(dir).career.projects.map((p) => p.slug)).toEqual(["b", "a", "c"]);
  });

  it("links matches to tournaments and counts challenge entries", () => {
    baseFixture();
    write("cricket.json", {
      team: { name: "T", foundedYear: 2015 },
      players: [],
      tournaments: [{ slug: "cup-2025", name: "Cup 2025" }],
      matches: [{ opponent: "Rivals", matchDate: "2025-05-01", tournament: "cup-2025" }],
      memories: [],
    });
    write("fitness-challenges/100-day.json", {
      title: "100",
      lengthDays: 100,
      entries: [{ dayNumber: 2 }, { dayNumber: 1 }, { dayNumber: 3, published: false }],
    });
    const content = loadContent(dir);
    expect(content.cricket.matches[0].tournament?.name).toBe("Cup 2025");
    const [challenge] = content.fitness.challenges;
    expect(challenge.entryCount).toBe(2);
    expect(challenge.entries.map((e) => e.dayNumber)).toEqual([1, 2]);
  });

  it("loads journal articles, hides drafts and sorts newest first", () => {
    baseFixture();
    const post = (extra: string, body = "Some words here.") =>
      `---\ntitle: T\ndate: 2026-01-05\ncategory: Tech\nsummary: S\n${extra}---\n\n${body}`;
    const writeText = (rel: string, text: string) => {
      fs.mkdirSync(path.join(dir, path.dirname(rel)), { recursive: true });
      fs.writeFileSync(path.join(dir, rel), text);
    };
    writeText("journal/older.md", post("").replace("2026-01-05", "2025-06-01"));
    writeText("journal/newer.md", post("tags: [a, b]\n"));
    writeText("journal/hidden.md", post("published: false\n"));
    const { journal } = loadContent(dir);
    expect(journal.map((p) => p.slug)).toEqual(["newer", "older"]);
    expect(journal[0].tags).toEqual(["a", "b"]);
    expect(journal[0].readingMinutes).toBe(1);
  });

  it("names the file and field when a journal header is invalid", () => {
    baseFixture();
    fs.mkdirSync(path.join(dir, "journal"));
    fs.writeFileSync(
      path.join(dir, "journal/bad-post.md"),
      "---\ntitle: T\ndate: 2026-01-05\ncategory: Cooking\nsummary: S\n---\n\nBody",
    );
    expect(() => loadContent(dir)).toThrow(/journal\/bad-post\.md[\s\S]*category/);
  });

  it("fails when a journal article uses an image that is missing", () => {
    baseFixture();
    fs.mkdirSync(path.join(dir, "journal"));
    fs.writeFileSync(
      path.join(dir, "journal/pic.md"),
      "---\ntitle: T\ndate: 2026-01-05\ncategory: Tech\nsummary: S\n---\n\n![x](/images/journal/nope.webp)",
    );
    expect(() => loadContent(dir)).toThrow(/nope\.webp/);
  });

  it("loads prompts, hides drafts and rejects duplicate slugs", () => {
    baseFixture();
    const one = { slug: "one", title: "One", category: "A", summary: "s", prompt: ["line 1", "line 2"] };
    write("prompts.json", { prompts: [one, { ...one, slug: "two", published: false }] });
    const { prompts } = loadContent(dir);
    expect(prompts.map((p) => p.slug)).toEqual(["one"]);
    expect(prompts[0].prompt).toBe("line 1\nline 2");

    write("prompts.json", { prompts: [one, one] });
    expect(() => loadContent(dir)).toThrow(/share the slug "one"/);
  });

  it("names the file and field when content is invalid", () => {
    baseFixture();
    write("travel/bad-trip.json", { title: "Bad", location: "X", startDate: "March 2026" });
    expect(() => loadContent(dir)).toThrow(ContentError);
    expect(() => loadContent(dir)).toThrow(/travel\/bad-trip\.json[\s\S]*startDate/);
  });

  it("fails when a referenced image is missing from public/", () => {
    baseFixture();
    const publicDir = path.join(dir, "public");
    write("public/images/travel/trip/cover.webp", "fake");
    write("travel/trip.json", {
      title: "Trip",
      location: "X",
      startDate: "2026-01",
      cover: { src: "/images/travel/trip/cover.webp" },
      memories: [{ title: "Gone", image: { src: "/images/travel/trip/missing.webp" } }],
    });
    expect(() => loadContent(dir, publicDir)).toThrow(/missing from public[\s\S]*missing\.webp/);

    write("public/images/travel/trip/missing.webp", "fake");
    expect(loadContent(dir, publicDir).trips[0].cover?.src).toBe("/images/travel/trip/cover.webp");
  });

  it("rejects an unknown tournament reference", () => {
    baseFixture();
    write("cricket.json", {
      team: { name: "T", foundedYear: 2015 },
      players: [],
      tournaments: [],
      matches: [{ opponent: "Rivals", matchDate: "2025-05-01", tournament: "missing" }],
      memories: [],
    });
    expect(() => loadContent(dir)).toThrow(/unknown tournament "missing"/);
  });
});
