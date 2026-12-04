"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FireSimple } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/** Vòng tiến độ mục tiêu XP hôm nay. */
export function GoalRing({
  todayXp,
  goal,
  size = 84,
}: {
  todayXp: number;
  goal: number;
  size?: number;
}) {
  const reduce = useReducedMotion();
  const ratio = Math.min(1, goal > 0 ? todayXp / goal : 0);
  const reached = ratio >= 1;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={reached ? "var(--mint-vivid)" : "var(--primary)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={reduce ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - ratio) }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute text-center tabular-nums">
        <p className={cn("font-display text-lg font-bold leading-none", reached && "text-mint")}>
          {todayXp}
        </p>
        <p className="mt-0.5 text-[10px] font-semibold text-muted">/{goal} XP</p>
      </div>
    </div>
  );
}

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
