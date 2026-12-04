"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const easeOut = [0.22, 1, 0.36, 1] as const;

export function StaggerContainer({
  children,
  className,
  stagger = 0.05,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={
        reduce
          ? undefined
          : {
              hidden: { opacity: 0, y: 14 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, ease: easeOut },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

export function TactileCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={cn(className)}
      whileHover={reduce ? undefined : { y: -3 }}
      whileTap={reduce ? undefined : { scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
    >
      {children}
    </motion.div>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export function AnimatedSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex max-w-full shrink-0 self-start flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-border bg-surface-2/80 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
              active ? "text-primary-foreground" : "text-muted hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 520, damping: 36, mass: 0.65 }
                }
                className="absolute inset-0 rounded-xl bg-primary shadow-soft"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {opt.icon}
              <span>{opt.label}</span>
              {opt.count !== undefined && (
                <span
                  className={cn(
                    "tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-bold",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-surface text-muted",
                  )}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AnimatedBar({
  percent,
  className,
  barClassName,
  delay = 0,
}: {
  percent: number;
  className?: string;
  barClassName?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className={cn("overflow-hidden rounded-full bg-surface-2", className)}>
      <motion.div
        className={cn("h-full rounded-full bg-primary", barClassName)}
        initial={reduce ? false : { width: 0 }}
        whileInView={{ width: `${clamped}%` }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.7, delay, ease: easeOut }}
      />
    </div>
  );
}

export interface ChartDayPoint {
  date: string;
  label: string;
  xp: number;
}

export function AnimatedChartBars({
  week,
  maxXp,
}: {
  week: ChartDayPoint[];
  maxXp: number;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="mt-6 flex h-40 items-end justify-between gap-2.5 sm:gap-4">
      {week.map((d, i) => {
        const heightPct = Math.max(6, (d.xp / maxXp) * 100);
        return (
          <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
            <p className="text-[11px] font-bold text-muted tabular-nums transition-colors group-hover:text-primary-text">
              {d.xp > 0 ? d.xp : "·"}
            </p>
            <div className="flex h-28 w-full items-end rounded-xl bg-surface-2/60 p-1">
              <motion.div
                className="w-full rounded-lg bg-primary/85 transition-colors duration-200 group-hover:bg-primary"
                style={{ height: `${heightPct}%`, transformOrigin: "bottom" }}
                initial={reduce ? false : { scaleY: 0, opacity: 0.4 }}
                whileInView={{ scaleY: 1, opacity: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.55, delay: i * 0.05, ease: easeOut }}
              />
            </div>
            <p className="text-[11px] font-semibold text-muted group-hover:text-foreground">
              {d.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}
