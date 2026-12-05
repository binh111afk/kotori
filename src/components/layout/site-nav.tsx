"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  ChartBar,
  Joystick,
  Repeat,
  Translate,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const navItems = [
  { href: "/hoc", label: "Học", icon: BookOpen, match: ["/hoc", "/nghe", "/doc"] },
  { href: "/on-tap", label: "Ôn tập", icon: Repeat, match: ["/on-tap"] },
  { href: "/choi", label: "Chơi", icon: Joystick, match: ["/choi"] },
  { href: "/kanji", label: "Kanji", icon: Translate, match: ["/kanji"] },
  { href: "/thong-ke", label: "Thống kê", icon: ChartBar, match: ["/thong-ke"] },
];

function isRouteActive(pathname: string, matches: string[]) {
  return matches.some((m) => pathname === m || pathname.startsWith(`${m}/`));
}

const snappySpring = { type: "spring", stiffness: 520, damping: 36, mass: 0.65 } as const;

export function DesktopNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const reduce = useReducedMotion();

  const effectivePath = isPending ? pendingHref ?? pathname : pathname;
  const isNavigating = isPending && pendingHref !== pathname;

  return (
    <>
      <AnimatePresence>
        {isNavigating && (
          <motion.div
            key="nav-progress"
            aria-hidden
            initial={{ scaleX: 0.08, opacity: 1 }}
            animate={{ scaleX: 0.85, opacity: 1 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{
              scaleX: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.2 },
            }}
            style={{ transformOrigin: "left" }}
            className="fixed inset-x-0 top-0 z-50 h-0.5 bg-primary shadow-[0_0_8px_var(--primary)]"
          />
        )}
      </AnimatePresence>

      <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
        {navItems.map((item) => {
          const active = isRouteActive(effectivePath, item.match);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onNavigate={(event) => {
                event.preventDefault();
                if (pathname !== item.href || window.location.search) {
                  setPendingHref(item.href);
                  startTransition(() => router.push(item.href));
                }
              }}
              aria-current={isRouteActive(pathname, item.match) ? "page" : undefined}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.96]",
                active ? "text-primary-text" : "text-muted hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="header-nav-pill"
                  transition={reduce ? { duration: 0 } : snappySpring}
                  className="absolute inset-0 rounded-full border border-primary/20 bg-primary-soft/90"
                />
              )}
              <Icon
                size={16}
                weight={active ? "fill" : "duotone"}
                className={cn(
                  "relative z-10 transition-transform duration-150",
                  active && "scale-110",
                )}
              />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function MobileBottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const reduce = useReducedMotion();

  const effectivePath = isPending ? pendingHref ?? pathname : pathname;

  return (
    <nav
      aria-label="Điều hướng di động"
      className="fixed inset-x-3 bottom-3 z-40 md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center rounded-2xl border border-border-strong/80 bg-surface/92 p-1.5 shadow-lift backdrop-blur-md">
        {navItems.map((item) => {
          const active = isRouteActive(effectivePath, item.match);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onNavigate={(event) => {
                event.preventDefault();
                if (pathname !== item.href || window.location.search) {
                  setPendingHref(item.href);
                  startTransition(() => router.push(item.href));
                }
              }}
              aria-current={isRouteActive(pathname, item.match) ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-all duration-150 active:scale-95",
                active ? "text-primary-text" : "text-muted hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={reduce ? { duration: 0 } : snappySpring}
                  className="absolute inset-0 rounded-xl bg-primary-soft"
                />
              )}
              <Icon
                size={19}
                weight={active ? "fill" : "duotone"}
                className={cn(
                  "relative z-10 transition-transform duration-150",
                  active && "scale-110",
                )}
              />
              <span className="relative z-10 leading-none">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
