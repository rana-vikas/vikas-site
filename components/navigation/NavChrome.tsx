"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "framer-motion";
import type { NavItem } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { DURATION, EASE } from "@/lib/motion/tokens";

const linkStagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.3 } },
};

const linkItem = {
  hidden: { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.normal, ease: EASE } },
};

const mobileMenu = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.fast, staggerChildren: 0.05, delayChildren: 0.05 } },
  exit: { opacity: 0, transition: { duration: DURATION.fast } },
};

const mobileItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.normal, ease: EASE } },
  exit: { opacity: 0, y: 12 },
};

export function NavChrome({
  mainNav,
}: {
  mainNav: NavItem[];
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  // The landing page already shows the name in big type, so the nav brand
  // stays hidden there until the visitor scrolls past it. The slot is kept
  // so the menu links don't shift.
  const pathname = usePathname();
  const brandHidden = pathname === "/" && !scrolled;

  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 8);
  });

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const items = mainNav;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-[18px] sm:px-8 lg:h-20 lg:px-12">
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: brandHidden ? 0 : 1 }}
          transition={{ duration: 0.6, ease: EASE }}
          aria-hidden={brandHidden}
        >
          <Link
            href="/"
            tabIndex={brandHidden ? -1 : undefined}
            className={`glass inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold tracking-[0.08em] text-foreground ${
              brandHidden ? "pointer-events-none" : "pointer-events-auto"
            }`}
          >
            {siteConfig.name.toUpperCase()}
          </Link>
        </m.div>

        <m.nav
          initial="hidden"
          animate="visible"
          variants={linkStagger}
          className="glass pointer-events-auto hidden items-center gap-1 rounded-full p-1.5 text-xs font-medium uppercase tracking-[0.12em] text-foreground-secondary lg:flex"
          aria-label="Primary"
        >
          {items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <m.div key={item.href} variants={linkItem}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-3 transition-colors xl:px-4 hover:bg-[var(--glass-strong)] hover:text-foreground ${
                    active ? "bg-[var(--glass-strong)] text-gold" : ""
                  }`}
                >
                  {item.label}
                </Link>
              </m.div>
            );
          })}
        </m.nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="glass pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full text-foreground lg:hidden"
        >
          <span className="relative block h-3 w-4">
            <span
              className={`absolute left-0 top-0 h-px w-4 bg-current transition-transform duration-300 ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`}
            />
            <span
              className={`absolute left-0 top-[6px] h-px w-4 bg-current transition-opacity duration-300 ${menuOpen ? "opacity-0" : "opacity-100"}`}
            />
            <span
              className={`absolute left-0 top-[12px] h-px w-4 bg-current transition-transform duration-300 ${menuOpen ? "-translate-y-[6px] -rotate-45" : ""}`}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <m.div
            id="mobile-nav-menu"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={mobileMenu}
            className="glass pointer-events-auto mx-3 rounded-3xl lg:hidden"
          >
            <nav
              className="flex flex-col gap-1 px-[18px] py-6 text-base uppercase tracking-[0.1em] text-foreground-secondary"
              aria-label="Mobile"
            >
              {items.map((item) => (
                <m.div key={item.href} variants={mobileItem}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block min-h-11 py-3 transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </m.div>
              ))}
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}
