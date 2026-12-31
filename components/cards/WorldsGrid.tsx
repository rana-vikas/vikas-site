"use client";

import Image from "next/image";
import Link from "next/link";
import { m } from "framer-motion";
import { homepageImages } from "@/config/homepageImages";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion/variants";
import { EASE } from "@/lib/motion/tokens";

const pillars = [
  {
    index: "01",
    label: "Career",
    href: "/career",
    description: "The work, ideas and engineering journey.",
    image: homepageImages.career,
  },
  {
    index: "02",
    label: "Fitness",
    href: "/fitness",
    description: "The journey since 2021 — challenges, races and progress.",
    image: homepageImages.fitness,
  },
  {
    index: "03",
    label: "Cricket",
    href: "/cricket",
    description: "Weekend cricket that turned into a second family.",
    image: homepageImages.cricket,
  },
  {
    index: "04",
    label: "Photography",
    href: "/photography",
    description: "Moments, perspectives and stories through my lens.",
    image: null,
  },
  {
    index: "05",
    label: "Travel",
    href: "/travel",
    description: "One journey at a time, and the memories they leave.",
    image: null,
  },
];

export function WorldsGrid() {
  return (
    <section id="worlds" className="mx-auto max-w-[1200px] px-[18px] py-24 sm:px-8 lg:px-12 lg:py-32">
      <m.p
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        className="text-xs font-semibold uppercase tracking-[0.24em] text-gold"
      >
        Explore
      </m.p>
      <m.h2
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={fadeUp}
        transition={{ delay: 0.1 }}
        className="mt-4 font-condensed font-black uppercase leading-[0.92] text-foreground text-[clamp(44px,7vw,96px)]"
      >
        Five worlds. <span className="text-gold">One person.</span>
      </m.h2>

      <m.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={staggerContainer(0.1)}
        className="mt-10 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5"
      >
        {pillars.map((pillar) => (
          <m.div key={pillar.href} variants={staggerItem} className="sm:max-xl:last:col-span-2">
            <WorldCard {...pillar} />
          </m.div>
        ))}
      </m.div>
    </section>
  );
}

const MotionLink = m.create(Link);

function WorldCard({
  index,
  label,
  href,
  description,
  image,
}: (typeof pillars)[number]) {
  return (
    <MotionLink
      href={href}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="glass group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-[24px] p-[22px] transition-colors duration-300 hover:border-gold hover:bg-gold hover:text-[#14100a] sm:min-h-[300px] xl:min-h-[320px]"
    >
      {image && (
        <Image
          src={image.src}
          alt=""
          fill
          loading="lazy"
          className="-z-10 object-cover opacity-30 transition-opacity duration-300 group-hover:opacity-10"
          sizes="(min-width: 1280px) 20vw, (min-width: 640px) 50vw, 100vw"
        />
      )}
      <span className="font-condensed text-[56px] font-black leading-none text-gold transition-colors duration-300 group-hover:text-[#14100a] sm:text-[64px]">
        {index}
      </span>
      <span>
        <span className="block font-condensed text-[32px] font-black uppercase leading-none sm:text-4xl xl:text-[30px]">
          {label}
        </span>
        <span className="mt-2 block text-sm text-foreground-secondary transition-colors duration-300 group-hover:text-[#14100a]">
          {description}
        </span>
      </span>
    </MotionLink>
  );
}
