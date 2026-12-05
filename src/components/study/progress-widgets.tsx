"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FireSimple } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/** Lửa streak — nhấp nháy nhẹ khi hôm nay đã học. */
export function StreakFlame({
  streak,
  activeToday,
  freezes,
  size = "md",
}: {
  streak: number;
  activeToday: boolean;
  freezes: number;
  size?: "md" | "lg";
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex items-center gap-2.5">
      <motion.span
        animate={reduce || !activeToday ? {} : { scale: [1, 1.12, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "grid shrink-0 place-items-center rounded-xl border",
          activeToday
            ? "border-butter/25 bg-butter-soft text-butter"
            : "border-border bg-surface-2 text-muted",
          size === "lg" ? "size-14" : "size-10",
        )}
      >
        <FireSimple weight={activeToday ? "fill" : "duotone"} size={size === "lg" ? 28 : 20} />
      </motion.span>
      <div>
        <p className={cn("font-display font-bold leading-none tabular-nums", size === "lg" ? "text-2xl" : "text-lg")}>
          {streak}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          ngày liền{freezes > 0 ? ` · ${freezes} đóng băng` : ""}
        </p>
      </div>
    </div>
  );
}
