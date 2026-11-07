import Image from "next/image";
import type { CricketPlayer } from "@/lib/content";
import { FadeIn } from "@/components/animations/FadeIn";
import { HoverLift } from "@/components/animations/HoverLift";

export function PlayersGrid({ players }: { players: CricketPlayer[] }) {
  if (players.length === 0) {
    return (
      <FadeIn>
        <p className="text-sm text-muted">Players coming soon.</p>
      </FadeIn>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {players.map((player, index) => (
        <FadeIn key={player.id} delay={index * 0.06}>
          <HoverLift>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
              {player.photo && (
                <div className="relative aspect-square">
                  <Image
                    src={player.photo.src}
                    alt={player.photo.alt ?? player.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="text-sm font-medium text-foreground">
                  {player.name}
                </h3>
                {player.role && (
                  <p className="text-xs text-muted">{player.role}</p>
                )}
              </div>
            </div>
          </HoverLift>
        </FadeIn>
      ))}
    </div>
  );
}
