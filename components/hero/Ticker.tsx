// Slim scrolling strip between the hero and the world tiles. Decorative only
// (aria-hidden); the global reduced-motion rule stops the animation.
const WORDS = ["AI/ML", "Cricket", "Strength", "Photography", "Travel"];

export function Ticker() {
  const run = [...WORDS, ...WORDS].flatMap((word, i) => [
    <span key={`w${i}`}>{word}</span>,
    <span key={`s${i}`}>★</span>,
  ]);

  return (
    <div
      aria-hidden
      className="overflow-hidden border-y border-[var(--glass-border)] bg-gold/[0.08] backdrop-blur-md"
    >
      <div className="flex w-max gap-11 py-3 font-condensed text-[22px] font-extrabold uppercase tracking-[0.1em] text-gold motion-safe:animate-[ticker-run_30s_linear_infinite]">
        {run}
      </div>
    </div>
  );
}
