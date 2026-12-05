"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, Sparkle } from "@phosphor-icons/react";
import { badges } from "@/lib/study/badges";
import { BadgeIcon } from "./badge-icon";

export function AchievementNotifications({ userId }: { userId: string }) {
  const [queue, setQueue] = useState<string[]>([]);
  const reduce = useReducedMotion();
  const id = queue[0];
  const badge = badges.find((b) => b.id === id);
  useEffect(() => {
    const receive = (event: Event) => {
      const detail = (event as CustomEvent<{ userId: string; ids: string[] }>).detail;
      if (detail.userId !== userId) return;
      setQueue((current) => [...new Set([...current, ...detail.ids.filter((id) => badges.some((b) => b.id === id))])]);
    };
    window.addEventListener("kotori:achievement", receive);
    return () => window.removeEventListener("kotori:achievement", receive);
  }, [userId]);
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => setQueue((current) => current.slice(1)), 6500);
    return () => clearTimeout(timer);
  }, [id]);
  return <div className="pointer-events-none fixed inset-x-4 top-20 z-[80] ml-auto max-w-sm md:inset-x-auto md:top-auto md:right-6 md:bottom-6" aria-live="polite" aria-atomic="true">
    <AnimatePresence mode="wait">
      {badge && <motion.div key={badge.id} initial={reduce ? false : { opacity: 0, y: 24, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: reduce ? 0 : 12 }} transition={{ type: "spring", stiffness: 320, damping: 28 }} className="pointer-events-auto relative overflow-hidden rounded-2xl border-2 border-butter/45 bg-surface p-5 shadow-lift">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-butter" />
        <button type="button" aria-label="Đóng thông báo thành tích" onClick={() => setQueue((current) => current.slice(1))} className="absolute top-2 right-2 grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2"><X size={16} /></button>
        <p className="mb-3 flex items-center gap-1.5 pr-5 text-xs font-bold uppercase tracking-wider text-primary-text"><Sparkle size={15} weight="fill" />Hoàn thành thành tích!</p>
        <div className="flex items-center gap-3"><BadgeIcon family={badge.family} earned className="size-14" /><div className="min-w-0"><p className="font-display text-lg font-bold">{badge.name}</p><p className="mt-1 text-xs leading-relaxed text-muted">{badge.description}</p></div></div>
        <div className="mt-4 flex items-center justify-between text-xs"><Link href="/thong-ke#huy-hieu" onClick={() => setQueue([])} className="font-semibold text-primary-text underline underline-offset-4">Xem bộ sưu tập →</Link>{queue.length > 1 && <span className="text-muted">+{queue.length - 1} huy hiệu mới</span>}</div>
      </motion.div>}
    </AnimatePresence>
  </div>;
}
