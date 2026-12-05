"use client";

import { BookOpen, FireSimple, Star, Repeat, SealCheck, Target, Joystick } from "@phosphor-icons/react";
import type { AchievementFamily } from "@/lib/study/badges";
import { cn } from "@/lib/cn";

const icons = { study: BookOpen, streak: FireSimple, xp: Star, review: Repeat, perfect: SealCheck, correct: Target, game: Joystick };
const colors = {
  study: "bg-primary-soft text-primary-text border-primary/20",
  streak: "bg-butter-soft text-butter border-butter/25",
  xp: "bg-butter-soft text-butter border-butter/25",
  review: "bg-secondary-soft text-secondary-text border-secondary/20",
  perfect: "bg-mint-soft text-mint border-mint/25",
  correct: "bg-mint-soft text-mint border-mint/25",
  game: "bg-primary-soft text-primary-text border-primary/20",
};
export function BadgeIcon({ family, earned, className }: { family: AchievementFamily; earned: boolean; className?: string }) {
  const Icon = icons[family];
  return <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl border", earned ? colors[family] : "border-border bg-surface-2 text-muted", className)}><Icon size={26} weight={earned ? "fill" : "duotone"} /></span>;
}
