"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle, X } from "@phosphor-icons/react";
import { Button, ButtonLink } from "@/components/ui/button";
import { ModalPortal } from "@/components/ui/modal-portal";
import { assessPlacement, PLACEMENT_PATHS, PLACEMENT_QUESTIONS, type PlacementAnswer } from "@/lib/study/placement";
import { savePlacementResult } from "@/lib/study/learning-store";
import { cn } from "@/lib/cn";

const sections = { kana: "Nhận diện Kana", n5: "Nền tảng N5", n4: "Mẫu câu N4" };

export function PlacementTest({ onClose }: { onClose: () => void }) {
  const [answers, setAnswers] = useState<(PlacementAnswer | undefined)[]>(Array(PLACEMENT_QUESTIONS.length).fill(undefined));
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();
  const question = PLACEMENT_QUESTIONS[index];
  const result = finished ? assessPlacement(answers as PlacementAnswer[]) : null;
  const path = result ? PLACEMENT_PATHS[result.level] : null;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();
    return () => { document.body.style.overflow = overflow; previous?.focus({ preventScroll: true }); };
  }, []);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); dialog.current?.scrollTo({ top: 0 }); }, [index, finished]);

  function choose(answer: PlacementAnswer) {
    setAnswers((previous) => previous.map((value, i) => i === index ? answer : value));
  }

  function next() {
    if (answers[index] === undefined) return;
    if (index < PLACEMENT_QUESTIONS.length - 1) setIndex((value) => value + 1);
    else {
      savePlacementResult(answers as PlacementAnswer[]);
      setFinished(true);
    }
  }

  return <ModalPortal><motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
    initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
    <motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="placement-title" tabIndex={-1}
      initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}
      onClick={(event) => event.stopPropagation()} onKeyDown={(event) => {
        if (event.key === "Escape") { event.stopPropagation(); onClose(); }
        if (event.key === "Tab") {
          const elements = [...dialog.current!.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]')];
          const first = elements[0]; const last = elements.at(-1);
          if (event.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
      }} className="washi-paper relative max-h-[calc(100dvh-24px)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-3xl p-5 shadow-lift outline-none sm:max-h-[calc(100dvh-48px)] sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary-text">KOTORI · KIỂM TRA ĐẦU VÀO</p>
          <h2 ref={heading} id="placement-title" tabIndex={-1} className="mt-2 font-display text-2xl font-bold outline-none">
            {finished ? "Lộ trình dành cho bạn" : "Tìm điểm bắt đầu"}
          </h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Đóng bài kiểm tra" className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring"><X size={20} /></button>
      </div>

      {result && path ? <div className="mt-7">
        <span className="inline-flex items-center gap-2 rounded-full bg-mint-soft px-3 py-1.5 text-sm font-semibold text-mint"><CheckCircle size={18} weight="fill" />Đã hoàn thành 12 câu</span>
        <h3 className="mt-5 font-display text-2xl font-bold">{path.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{path.hint}</p>
        <dl className="my-6 divide-y divide-border border-y border-border">
          {(Object.keys(sections) as (keyof typeof sections)[]).map((key) => <div key={key} className="flex items-center justify-between gap-4 py-3 text-sm"><dt>{sections[key]}</dt><dd className="font-semibold tabular-nums">{result.scores[key]} / 4 câu đúng</dd></div>)}
        </dl>
        <p className="text-xs leading-relaxed text-muted">Gợi ý từ bài kiểm tra ngắn giúp chọn bài học phù hợp. Bạn vẫn có thể học mọi bài trong lộ trình.</p>
        <ButtonLink href={path.href} className="mt-6 w-full">Bắt đầu học <ArrowRight size={17} /></ButtonLink>
        <button type="button" onClick={onClose} className="mt-2 min-h-11 w-full text-sm font-semibold text-muted hover:text-foreground">Về trang học</button>
      </div> : <>
        <div className="mb-6 mt-6">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs text-muted"><span>{sections[question.section]}</span><span className="tabular-nums">Câu {index + 1} / {PLACEMENT_QUESTIONS.length}</span></div>
          <div className="h-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${((index + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }} /></div>
        </div>
        <p className={cn("min-h-16 text-xl font-semibold leading-relaxed", question.section !== "kana" && "font-jp")}>{question.prompt}</p>
        <p className="mb-4 mt-2 min-h-5 text-sm text-muted">{"instruction" in question ? question.instruction : "Chọn một đáp án. Nếu chưa học, cứ chọn Chưa biết."}</p>
        <div role="group" aria-label={`Đáp án câu ${index + 1}`} className="space-y-2">
          {question.options.map((option, i) => <button key={i} type="button" aria-pressed={answers[index] === i} onClick={() => choose(i)}
            className={cn("flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              answers[index] === i ? "border-primary bg-primary-soft text-primary-text" : "border-border-strong bg-surface hover:bg-surface-2")}>
            <span aria-hidden className="grid size-6 shrink-0 place-items-center text-xs font-semibold">{answers[index] === i ? <Check size={16} weight="bold" /> : String.fromCharCode(65 + i)}</span>
            <span>{option}</span>
          </button>)}
          <button type="button" aria-pressed={answers[index] === null} onClick={() => choose(null)} className={cn("min-h-11 w-full rounded-xl text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring", answers[index] === null ? "bg-primary-soft font-semibold text-primary-text" : "text-muted hover:bg-surface-2")}>Chưa biết câu này</button>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <Button type="button" variant="ghost" disabled={index === 0} onClick={() => setIndex((value) => value - 1)} className="min-h-11 px-3"><ArrowLeft size={16} />Quay lại</Button>
          <Button type="button" disabled={answers[index] === undefined} onClick={next} className="min-h-11">{index === PLACEMENT_QUESTIONS.length - 1 ? "Xem kết quả" : "Câu tiếp"}<ArrowRight size={16} /></Button>
        </div>
      </>}
    </motion.div>
  </motion.div></ModalPortal>;
}

export function PlacementTestDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <AnimatePresence>{open && <PlacementTest onClose={onClose} />}</AnimatePresence>;
}
