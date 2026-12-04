"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowsClockwise, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { SpeakButton } from "@/components/study/speak-button";

const sampleCards = [
  {
    kanji: "小鳥",
    kana: "ことり",
    romaji: "kotori",
    meaning: "Chú chim nhỏ",
    example: "毎朝、小鳥が歌います。",
    exampleVi: "Mỗi sáng, chú chim nhỏ cất tiếng hót.",
    tag: "Danh từ · N5",
  },
  {
    kanji: "桜",
    kana: "さくら",
    romaji: "sakura",
    meaning: "Hoa anh đào",
    example: "春に桜が咲きます。",
    exampleVi: "Mùa xuân hoa anh đào nở.",
    tag: "Danh từ · N5",
  },
  {
    kanji: "毎日",
    kana: "まいにち",
    romaji: "mainichi",
    meaning: "Mỗi ngày",
    example: "毎日十分日本語を勉強します。",
    exampleVi: "Mỗi ngày tôi học tiếng Nhật 10 phút.",
    tag: "Thời gian · N5",
  },
];

export function HeroFlashcard() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotion();
  const card = sampleCards[index];

  function go(delta: number) {
    setFlipped(false);
    setDirection(delta >= 0 ? 1 : -1);
    setIndex((prev) => (prev + delta + sampleCards.length) % sampleCards.length);
  }

  return (
    <div className="w-full max-w-[340px] sm:max-w-[360px]">
      <div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-primary" />
          Thử lật thẻ ngay
        </span>
        <span className="tabular-nums">
          0{index + 1} / 0{sampleCards.length}
        </span>
      </div>

      <div className="[perspective:1200px]">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={card.kanji}
            custom={direction}
            initial={reduce ? false : { opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: direction * -28 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-label={`Thẻ từ vựng ${card.kanji} — bấm để lật`}
              className="w-full cursor-pointer text-left focus-visible:rounded-2xl"
            >
              <motion.div
                className="relative w-full [transform-style:preserve-3d]"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 260, damping: 24 }
                }
                style={{ minHeight: "204px" }}
              >
                {/* Mặt trước */}
                <div className="washi-paper absolute inset-0 flex flex-col justify-between rounded-2xl p-5 [backface-visibility:hidden]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-muted">
                      {card.tag}
                    </span>
                    <span
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <SpeakButton text={card.kana} size={16} />
                    </span>
                  </div>

                  <div className="my-2 text-center">
                    <p className="font-jp text-4xl font-bold tracking-tight text-foreground">
                      {card.kanji}
                    </p>
                    <p className="mt-1 font-jp text-base font-medium text-primary-text">
                      {card.kana}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-xs text-muted">
                    <span>{card.romaji}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-primary-text">
                      <ArrowsClockwise size={14} weight="duotone" />
                      Bấm để xem nghĩa
                    </span>
                  </div>
                </div>

                {/* Mặt sau */}
                <div className="washi-paper absolute inset-0 flex flex-col justify-between rounded-2xl border-primary/25 bg-primary-soft/35 p-5 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="hanko-seal px-2 py-0.5 text-[11px]">意味</span>
                    <span className="font-jp text-sm font-semibold text-primary-text">
                      {card.kanji} · {card.kana}
                    </span>
                  </div>

                  <div>
                    <p className="font-display text-2xl font-bold text-foreground">
                      {card.meaning}
                    </p>
                    <p className="mt-2 font-jp text-sm font-medium text-foreground/90">
                      {card.example}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{card.exampleVi}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-xs text-muted">
                    <span>Ôn tập SRS: Nhớ tốt</span>
                    <span className="inline-flex items-center gap-1 font-medium text-primary-text">
                      <ArrowsClockwise size={14} weight="duotone" />
                      Lật lại
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-2.5 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Thẻ trước"
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-border-strong hover:text-foreground"
        >
          <CaretLeft size={14} weight="bold" />
          Trước
        </button>
        <div className="flex items-center gap-1.5">
          {sampleCards.map((c, i) => (
            <button
              key={c.kanji}
              type="button"
              onClick={() => {
                setFlipped(false);
                setDirection(i >= index ? 1 : -1);
                setIndex(i);
              }}
              aria-label={`Chọn thẻ ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-5 bg-primary" : "w-1.5 bg-border-strong hover:bg-muted"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Thẻ tiếp theo"
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-border-strong hover:text-foreground"
        >
          Sau
          <CaretRight size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
}
