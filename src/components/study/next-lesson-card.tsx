"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "@phosphor-icons/react";
import { useLearningState, useLearningAccount } from "@/lib/study/learning-store";
import { mergeLearningState, type LearningState } from "@/lib/study/learning-state";
import { recommendNextLesson, type LearningUnit, type RecommendationSignals } from "@/lib/study/recommendation";

export function NextLessonCard({ userId, initialState, units, signals }: { userId: string; initialState: LearningState; units: LearningUnit[]; signals: RecommendationSignals }) {
  const local = useLearningState();
  const account = useLearningAccount();
  const state = useMemo(() => account === userId ? mergeLearningState(initialState, local) : initialState, [account, userId, initialState, local]);
  const next = recommendNextLesson(state, units, signals);
  return <section aria-label="Bài học gợi ý" className="mb-6 flex flex-col gap-4 rounded-2xl border border-primary/25 bg-primary-soft/35 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
    <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary-text"><Compass size={18} weight="duotone" />Bước tiếp theo của bạn</p><h2 className="mt-2 font-display text-xl font-bold">{next.title}</h2><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{next.reason}</p></div>
    <div className="flex shrink-0 flex-col items-start gap-1 lg:items-end"><Link href={next.href} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">{next.action}<ArrowRight size={16} /></Link><Link href="#lo-trinh-hoc" className="inline-flex min-h-10 items-center px-2 text-xs font-semibold text-muted hover:text-primary-text">Tự chọn bài trong lộ trình</Link></div>
  </section>;
}
