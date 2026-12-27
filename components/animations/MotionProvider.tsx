"use client";

import { LazyMotion } from "framer-motion";

const loadFeatures = () => import("./motionFeatures").then((mod) => mod.default);

// Loads only the animation/gesture features the site uses (not drag or layout),
// and defers them so they don't block first paint. Components use the
// lightweight `m` component instead of `motion`.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
