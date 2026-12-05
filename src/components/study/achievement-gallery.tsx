"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CaretDown, CheckCircle, LockKey, Medal } from "@phosphor-icons/react";
import { evaluateBadges, type AchievementSnapshot } from "@/lib/study/badges";
import { BadgeIcon } from "./badge-icon";

export function AchievementGallery({ snapshot }: { snapshot: AchievementSnapshot | null }) {
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const hasSnapshot = snapshot !== null;
  useEffect(() => {
    if (!hasSnapshot || !grid.current) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, [hasSnapshot]);
  if (!snapshot) return <p className="rounded-2xl border border-border p-5 text-sm text-muted">Chưa tải được huy hiệu. Tải lại trang để thử lại nhé.</p>;
  const all = evaluateBadges(snapshot).sort((a, b) => Number(b.earned) - Number(a.earned) || b.current / b.target - a.current / a.target);
  const earned = all.filter((b) => b.earned).length;
  function toggleExpanded() {
    // Capture the starting height even if the first ResizeObserver callback
    // hasn't run yet (for example, a click immediately after hydration).
    if (grid.current) setHeight(grid.current.getBoundingClientRect().height);
    setExpanded(!expanded);
    if (expanded) section.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
  }
  return <section ref={section} id="huy-hieu" className="scroll-mt-24">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-bold"><Medal size={22} weight="duotone" className="text-butter" />Bộ sưu tập thành tích</h2><span className="rounded-full bg-butter-soft px-3 py-1.5 text-xs font-semibold text-foreground">Đã mở {earned}/{all.length} huy hiệu</span></div>
    <motion.div initial={false} animate={{ height: height ?? "auto" }} transition={{ duration: reduce ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
      <div id="achievement-list" ref={grid} data-collapsed={!expanded} className="achievement-grid grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {all.map((badge) => <article key={badge.id} className={`achievement-card flex flex-col rounded-2xl border p-5 ${badge.earned ? "border-butter/35 bg-surface" : "border-border bg-surface/60"}`}>
          <div className="mb-4 flex items-center justify-between"><BadgeIcon family={badge.family} earned={badge.earned} />{badge.earned ? <CheckCircle size={20} weight="fill" className="text-mint" aria-label="Đã mở khóa" /> : <LockKey size={17} className="text-muted" aria-label="Chưa mở khóa" />}</div>
          <h3 className="text-sm font-bold">{badge.name}</h3><p className="mt-1 min-h-10 text-xs leading-relaxed text-muted">{badge.description}</p>
          <div className="mt-auto pt-4"><div className="mb-2 flex justify-between text-[11px] font-semibold text-muted"><span>{badge.earned ? "Đã hoàn thành" : "Đang chinh phục"}</span><span>{badge.current.toLocaleString("vi-VN")}/{badge.target.toLocaleString("vi-VN")}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className={`h-full rounded-full ${badge.earned ? "bg-butter" : "bg-primary"}`} style={{ width: `${badge.current / badge.target * 100}%` }} /></div></div>
        </article>)}
      </div>
    </motion.div>
    <div className="mt-5 flex justify-center"><button type="button" aria-expanded={expanded} aria-controls="achievement-list" onClick={toggleExpanded} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-5 py-2.5 text-sm font-semibold text-primary-text transition-colors hover:border-primary/50"><span>{expanded ? "Thu gọn" : "Xem thêm thành tích"}</span><motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: reduce ? 0 : 0.25 }}><CaretDown size={16} weight="bold" /></motion.span></button></div>
  </section>;
}
