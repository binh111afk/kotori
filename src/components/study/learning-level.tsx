"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { useLearningState } from "@/lib/study/learning-store";
import { assessPlacement, PLACEMENT_PATHS } from "@/lib/study/placement";
import { Button, ButtonLink } from "@/components/ui/button";
import { PlacementTestDialog } from "./placement-test";

export function LearningLevel() {
  const { placement } = useLearningState();
  const [open, setOpen] = useState(false);
  const result = placement ? assessPlacement(placement.answers) : null;
  const path = result ? PLACEMENT_PATHS[result.level] : null;

  return <>
    <section aria-labelledby="learning-level-title" className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/70 p-4 sm:flex-row sm:items-center sm:gap-4">
      <span aria-hidden className="hidden size-10 shrink-0 place-items-center rounded-xl bg-primary-soft font-jp text-xl font-bold text-primary-text sm:grid">
        {path ? <CheckCircle size={21} weight="duotone" /> : "ひ"}
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="learning-level-title" className="text-sm font-semibold">{path ? "Điểm bắt đầu gợi ý" : "Chưa biết nên bắt đầu từ đâu?"}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">{path ? <><span>{path.short}</span> · Dựa trên kết quả kiểm tra của bạn.</> : "12 câu, khoảng 3 phút để tìm bài học phù hợp."}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {path ? <>
          <ButtonLink href={path.href} variant="outline" size="sm" className="min-h-10">Học từ đây <ArrowRight size={14} /></ButtonLink>
          <button type="button" onClick={() => setOpen(true)} className="min-h-10 rounded-xl px-2 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-foreground">Làm lại bài kiểm tra</button>
        </> : <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} className="min-h-10">Kiểm tra đầu vào</Button>}
      </div>
    </section>
    <PlacementTestDialog open={open} onClose={() => setOpen(false)} />
  </>;
}
