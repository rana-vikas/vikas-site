// Faint warm light behind the page so the frosted-glass surfaces have
// something to blur. Fixed and non-interactive.
export function Glow() {
  const blob =
    "absolute rounded-full blur-[120px] motion-safe:animate-[glow-drift_24s_ease-in-out_infinite_alternate]";
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <i className={`${blob} right-[-160px] top-[35%] h-[560px] w-[560px] bg-[#b8802a] opacity-[0.32]`} />
      <i className={`${blob} left-[-140px] top-[75%] h-[480px] w-[480px] bg-[#7a5a2a] opacity-[0.28] [animation-delay:-9s]`} />
    </div>
  );
}
