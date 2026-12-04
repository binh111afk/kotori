"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CaretRight, CheckCircle, Notebook } from "@phosphor-icons/react";
import { AnimatedSegmentedControl } from "@/components/motion/primitives";
import { useLearningState } from "@/lib/study/learning-store";
import { LearningLevel } from "./learning-level";

export interface UnitCardItem {
  id: string;
  title: string;
  description?: string;
  glyph: string;
  count: number;
  countLabel: string;
}

type TabKey = "all" | "kana" | "n5" | "n4";

function UnitGrid({
  units,
  tileClass,
  completedSet,
}: {
  units: UnitCardItem[];
  tileClass: string;
  completedSet: Set<string>;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3 3xl:grid-cols-4">
      {units.map((u, idx) => {
        const hasDesc = Boolean(u.description);
        const done = completedSet.has(u.id);
        return (
          <Link
            key={u.id}
            href={`/hoc/${u.id}`}
            className={`washi-paper card-interactive group flex gap-4 rounded-2xl p-4 sm:p-5 hover:border-primary/40 ${
              hasDesc ? "items-start" : "items-center"
            }`}
          >
            <span
              className={`grid size-12 shrink-0 place-items-center rounded-xl font-jp text-lg font-bold transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105 ${tileClass}`}
            >
              {u.glyph}
            </span>

            {hasDesc ? (
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2.5">
                  <h3 className="text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary-text sm:text-[15px]">
                    {u.title}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted tabular-nums">
                    {done && <CheckCircle size={13} weight="fill" className="text-mint" />}
                    {u.count} {u.countLabel}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                  {u.description}
                </p>
              </div>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-primary-text sm:text-[15px]">
                    {u.title}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted tabular-nums">
                    {done && <CheckCircle size={13} weight="fill" className="text-mint" />}
                    <span>
                      Bài {String(idx + 1).padStart(2, "0")} · {u.count} {u.countLabel}
                    </span>
                  </p>
                </div>
                <CaretRight
                  size={15}
                  weight="bold"
                  className="shrink-0 text-muted/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-text"
                />
              </>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function CurriculumBrowser({
  kanaUnits,
  vocabUnits,
  n4GrammarUnits,
  n4VocabUnits,
}: {
  kanaUnits: UnitCardItem[];
  vocabUnits: UnitCardItem[];
  n4GrammarUnits: UnitCardItem[];
  n4VocabUnits: UnitCardItem[];
}) {
  const [tab, setTab] = useState<TabKey>("all");
  const progress = useLearningState();
  const reduce = useReducedMotion();

  const completedSet = new Set(progress.completedUnits);

  const options = [
    {
      value: "all" as const,
      label: "Tất cả",
      count:
        kanaUnits.length +
        vocabUnits.length +
        n4GrammarUnits.length +
        n4VocabUnits.length,
    },
    { value: "kana" as const, label: "Kana", count: kanaUnits.length },
    { value: "n5" as const, label: "JLPT N5", count: vocabUnits.length },
    {
      value: "n4" as const,
      label: "JLPT N4",
      count: n4GrammarUnits.length + n4VocabUnits.length,
    },
  ];

  const showKana = tab === "all" || tab === "kana";
  const showN5 = tab === "all" || tab === "n5";
  const showN4 = tab === "all" || tab === "n4";

  return (
    <div className="flex flex-col gap-10">
      <div className="space-y-5 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Lộ trình học
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Chọn bài học theo cấp độ — mỗi bài gồm flashcard, ngữ pháp và luyện tập.
          </p>
        </div>
        <LearningLevel />
        <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedSegmentedControl
          layoutId="hoc-curriculum-filter"
          options={options}
          value={tab}
          onChange={setTab}
        />
        <Link href="/tu-hay-sai" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary-text transition-colors hover:border-primary/35 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:brightness-110"><Notebook size={18} weight="duotone" />Sổ từ hay sai<ArrowRight size={14} weight="bold" /></Link>
        </div>
      </div>

      {progress.lastUnit && (
        <Link
          href={`/hoc/${progress.lastUnit.id}`}
          className="washi-paper card-interactive group flex items-center justify-between gap-4 rounded-2xl border-primary/25 bg-primary-soft/35 px-5 py-4 hover:border-primary/45"
        >
          <div className="min-w-0">
            <p className="text-xs font-bold text-primary-text">Học tiếp bài đang dở</p>
            <p className="mt-0.5 truncate text-sm font-bold text-foreground sm:text-base">
              {progress.lastUnit.title}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
            Tiếp tục
            <ArrowRight size={14} weight="bold" />
          </span>
        </Link>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-12"
        >
          {showKana && (
            <section aria-labelledby="sec-kana">
              <div className="mb-5">
                <h2 id="sec-kana" className="text-base font-bold tracking-tight sm:text-lg">
                  Kana — Bảng chữ cái
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Nền móng của tiếng Nhật. Bấm vào từng chữ để xem thứ tự nét.
                </p>
              </div>
              <UnitGrid units={kanaUnits} tileClass="bg-primary-soft text-primary-text" completedSet={completedSet} />
            </section>
          )}

          {showN5 && (
            <section aria-labelledby="sec-n5">
              <div className="mb-5">
                <h2 id="sec-n5" className="text-base font-bold tracking-tight sm:text-lg">
                  JLPT N5 — Từ vựng &amp; Ngữ pháp
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Học theo chủ đề — flashcard có phát âm, ngữ pháp có ví dụ furigana.
                </p>
              </div>
              <UnitGrid units={vocabUnits} tileClass="bg-secondary-soft text-secondary-text" completedSet={completedSet} />
            </section>
          )}

          {showN4 && n4GrammarUnits.length > 0 && (
            <section aria-labelledby="sec-n4-grammar">
              <div className="mb-5">
                <h2 id="sec-n4-grammar" className="text-base font-bold tracking-tight sm:text-lg">
                  JLPT N4 — Ngữ pháp
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Khả động, bị động, sai khiến, điều kiện và cách diễn đạt trung sơ cấp.
                </p>
              </div>
              <UnitGrid units={n4GrammarUnits} tileClass="bg-mint-soft text-mint" completedSet={completedSet} />
            </section>
          )}

          {showN4 && n4VocabUnits.length > 0 && (
            <section aria-labelledby="sec-n4-vocab">
              <div className="mb-5">
                <h2 id="sec-n4-vocab" className="text-base font-bold tracking-tight sm:text-lg">
                  JLPT N4 — Từ vựng
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">
                  Từ vựng N4 theo chủ đề — flashcard có phát âm và câu ví dụ.
                </p>
              </div>
              <UnitGrid units={n4VocabUnits} tileClass="bg-butter-soft text-butter" completedSet={completedSet} />
            </section>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
