import Image from "next/image";
import type { CricketMemory } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { HoverLift } from "@/components/animations/HoverLift";

export function MemoriesGallery({ memories }: { memories: CricketMemory[] }) {
  if (memories.length === 0) {
    return (
      <FadeIn>
        <p className="text-sm text-muted">No memories shared yet.</p>
      </FadeIn>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {memories.map((memory, index) => (
        <FadeIn key={memory.id} delay={index * 0.06}>
          <HoverLift>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
              {memory.image && (
                <div className="relative aspect-square">
                  <Image
                    src={memory.image.src}
                    alt={memory.image.alt ?? memory.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-3">
                <p className="text-xs font-medium text-foreground">
                  {memory.title}
                </p>
              </div>
            </div>
          </HoverLift>
        </FadeIn>
      ))}
    </div>
  );
}
