import { getCareer, getProfile } from "@/lib/content";
import { ProfessionalSummary } from "@/components/career/ProfessionalSummary";
import { ExperienceTimeline } from "@/components/career/ExperienceTimeline";
import { SkillsSection } from "@/components/career/SkillsSection";
import { ProjectsGrid } from "@/components/career/ProjectsGrid";
import { CredentialsSection } from "@/components/career/CredentialsSection";
import { RecruiterSection } from "@/components/career/RecruiterSection";
import { FadeIn } from "@/components/animations/FadeIn";
import type { Stat } from "@/components/ui/StatsGrid";
import { pageMetadata } from "@/lib/seo/metadata";

/* eslint-disable react-hooks/purity -- Server Component: rendered once at
   build time, not subject to client re-render replay, so the Date.now() call
   below computing years-of-experience is safe (it's as of the last build). */

export const metadata = pageMetadata({
  title: "Career",
  description: "Professional summary, experience, projects, and a recruiter view.",
  path: "/career",
});

const YEAR_MS = 1000 * 60 * 60 * 24 * 365;

export default function CareerPage() {
  const profile = getProfile();
  const { experiences, skills, projects, achievements, certifications } = getCareer();

  const earliestStart = experiences.length
    ? Math.min(...experiences.map((experience) => experience.startDate.getTime()))
    : null;
  const yearsExperience = earliestStart
    ? Math.max(1, Math.round((Date.now() - earliestStart) / YEAR_MS))
    : null;

  const stats: Stat[] = [];
  if (yearsExperience) {
    stats.push({ label: "Years Experience", value: `${yearsExperience}+` });
  }
  if (projects.length > 0) {
    stats.push({ label: "Projects", value: `${projects.length}` });
  }
  if (certifications.length > 0) {
    stats.push({ label: "Certifications", value: `${certifications.length}` });
  }
  if (skills.length > 0) {
    stats.push({ label: "Skills", value: `${skills.length}` });
  }

  const resumeUrl = profile.resume;
  const currentExperience = experiences.find((experience) => experience.current) ?? experiences[0];

  return (
    <>
      <ProfessionalSummary
        name={profile.name}
        title={currentExperience?.title ?? null}
        location={currentExperience?.location ?? null}
        summary={profile.summary}
      />

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Experience
          </h2>
        </FadeIn>
        <div className="mt-8">
          <ExperienceTimeline experiences={experiences} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Skills
          </h2>
        </FadeIn>
        <div className="mt-8">
          <SkillsSection skills={skills} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <FadeIn>
          <h2 className="text-sm uppercase tracking-widest text-muted">
            Projects
          </h2>
        </FadeIn>
        <div className="mt-8">
          <ProjectsGrid projects={projects} />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <CredentialsSection achievements={achievements} certifications={certifications} />
      </section>

      <RecruiterSection stats={stats} resumeUrl={resumeUrl} />
    </>
  );
}
