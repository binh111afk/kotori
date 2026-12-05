"use client";

import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookmarkSimple, CheckCircle, X } from "@phosphor-icons/react";
import type { FuriganaSegment } from "./furigana";
import { tokenizeReading, type DictEntry } from "@/lib/study/reading-dict";
import { ModalPortal } from "@/components/ui/modal-portal";
import { saveReadingWord } from "@/app/actions/reading-words";
import { useReadingWordState, setReadingWordSaved } from "@/lib/study/reading-word-store";
import { SpeakButton } from "./speak-button";
import { cn } from "@/lib/cn";

export type { DictEntry };
type Word = DictEntry & { idx: number };
export function ReadingText({ segments, dict, lesson, passage, paragraph, userId, savedWords, className }: {
  segments: FuriganaSegment[]; dict: Record<string, DictEntry>; lesson: string; passage: number; paragraph: number; userId: string; savedWords: string[]; className?: string;
}) {
  const [active, setActive] = useState<Word | null>(null);
  const saved = useReadingWordState(userId, savedWords);
  const [position, setPosition] = useState({ left: 16, top: 80, width: 320 });
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const anchor = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const reduce = useReducedMotion();
  const tokens = useMemo(() => tokenizeReading(segments, dict), [segments, dict]);
  useEffect(() => {
    if (!active) return;
    const place = () => {
      if (!anchor.current || !panel.current) return;
      const box = anchor.current.getBoundingClientRect();
      const width = Math.min(320, window.innerWidth - 32);
      const height = panel.current.getBoundingClientRect().height;
      setPosition({ width, left: Math.max(16, Math.min(box.left, window.innerWidth - width - 16)), top: Math.max(16, Math.min(box.bottom + height + 8 <= window.innerHeight - 16 ? box.bottom + 8 : box.top - height - 8, window.innerHeight - height - 16)) });
    };
    const outside = (event: PointerEvent) => { if (!panel.current?.contains(event.target as Node) && !anchor.current?.contains(event.target as Node)) setActive(null); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setActive(null); anchor.current?.focus(); } };
    const observer = new ResizeObserver(place);
    if (panel.current) observer.observe(panel.current);
    panel.current?.focus({ preventScroll: true });
    window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", outside); document.addEventListener("keydown", escape);
    return () => { observer.disconnect(); window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [active]);
  function save() {
    if (!active) return;
    const word = active;
    setError("");
    startTransition(async () => {
      const result = await saveReadingWord({ userId, lesson, passage, paragraph, offset: word.idx });
      if (result.error || !result.jp) { setError(result.error ?? "Chưa lưu được từ."); return; }
      if (result.userId === userId) setReadingWordSaved(userId, result.jp, true);
    });
  }
  return <div className={cn("font-jp text-lg leading-loose", className)}>
    {tokens.map((token) => {
      const idx = token.offset;
      const word = token.entry ? { ...token.entry, idx } : null;
      if (!word) return <span key={idx}>{token.text}</span>;
      return <button key={idx} type="button" title={[word.reading, word.meaning].filter(Boolean).join(" · ")} aria-label={`Tra từ ${token.text}`} aria-expanded={active?.idx === idx} aria-controls={active?.idx === idx ? panelId : undefined} onClick={(event) => {
        if (active?.idx === idx) { setActive(null); return; }
        anchor.current = event.currentTarget;
        const box = event.currentTarget.getBoundingClientRect();
        setPosition({ width: Math.min(320, window.innerWidth - 32), left: Math.max(16, Math.min(box.left, window.innerWidth - Math.min(320, window.innerWidth - 32) - 16)), top: Math.max(16, Math.min(box.bottom + 8, window.innerHeight - 300)) });
        setError(""); setActive(word);
      }} className={cn("inline cursor-pointer rounded-sm underline decoration-dotted underline-offset-4 transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-ring", active?.idx === idx ? "text-primary-text decoration-primary" : "decoration-border-strong")}>{token.text}</button>;
    })}
    <ModalPortal><AnimatePresence>{active && <motion.div id={panelId} ref={panel} role="dialog" tabIndex={-1} aria-label={`Từ ${active.jp}`} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={position} className="fixed z-[70] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-2xl border border-border bg-surface p-5 font-sans leading-normal shadow-lift">
      <button type="button" aria-label="Đóng tra từ" onClick={() => { setActive(null); anchor.current?.focus(); }} className="absolute top-1 right-1 grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2"><X size={16} /></button>
      <p className="break-words pr-5 font-jp text-2xl font-bold">{active.jp}</p>{active.reading && <p className="mt-1 font-jp text-sm text-secondary-text">{active.reading}</p>}{active.meaning && <p className="mt-3 text-sm">{active.meaning}</p>}
      <SpeakButton text={active.jp} className="mt-3" />
      {saved.has(active.jp) ? <p role="status" className="mt-4 flex items-center gap-2 text-sm font-semibold text-mint"><CheckCircle size={18} weight="fill" />Đã lưu vào thẻ ôn</p> : <button type="button" disabled={pending || !active.meaning} onClick={save} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><BookmarkSimple size={18} />{pending ? "Đang lưu…" : "Lưu & ôn tập"}</button>}
      {!active.meaning && <p className="mt-2 text-xs text-muted">Từ này mới có phiên âm, chưa có nghĩa để tạo thẻ.</p>}{error && <p role="alert" className="mt-3 text-sm text-danger-text">{error}</p>}
      <Link href="/tu-da-luu" onNavigate={() => setActive(null)} className="mt-3 inline-flex min-h-10 items-center text-xs font-semibold text-primary-text">Xem từ đã lưu & câu gốc →</Link>
    </motion.div>}</AnimatePresence></ModalPortal>
  </div>;
}
