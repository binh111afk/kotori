"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { dueAt, review, type Grade } from "@/lib/srs/sm2";
import { recordStudyEvent, type StudyEventResult } from "@/lib/study/record-event";
import { SpeakButton } from "@/components/study/speak-button";
import { Button, ButtonLink } from "@/components/ui/button";
import kanaData from "@/content/kana.json";
import { cn } from "@/lib/cn";

interface SrsRow {
  id: string;
  user_id: string;
  item_type: "kana" | "vocab" | "kanji" | "reading_word";
  item_id: string;
  ease: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  due_at: string;
}

interface VocabRow {
  id: string;
  kana: string;
  kanji: string | null;
  romaji: string;
  meaning_vi: string;
  example_jp: string | null;
  example_reading: string | null;
  example_vi: string | null;
}

interface KanjiRow {
  id: string;
  char: string;
  meaning_vi: string;
  on_reading: string[];
  kun_reading: string[];
  stroke_count: number;
}

const kanaByChar = new Map(kanaData.items.map((i) => [i.char, i]));
const grades: { key: Grade; label: string; hint: string; classes: string }[] = [
  { key: "again", label: "Lại", hint: "Chưa nhớ", classes: "bg-danger-soft text-danger-text" },
  { key: "hard", label: "Khó", hint: "Lắm lôi", classes: "bg-surface-2 text-muted" },
  { key: "good", label: "Được", hint: "Nhớ được", classes: "bg-secondary-soft text-secondary-text" },
  { key: "easy", label: "Dễ", hint: "Nhớ chắc", classes: "bg-mint-soft text-mint" },
];

export function ReviewSession({ userId, source }: { userId: string; source?: "reading_word" }) {
  const reduce = useReducedMotion();
  const [cards, setCards] = useState<SrsRow[] | null>(null);
  const [vocabMap, setVocabMap] = useState<Map<string, VocabRow>>(new Map());
  const [kanjiMap, setKanjiMap] = useState<Map<string, KanjiRow>>(new Map());
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [nextDue, setNextDue] = useState<string | null>(null);
  const [xpResult, setXpResult] = useState<StudyEventResult | null>(null);
  const correctRef = useRef(0);
  const busy = useRef(false);
  const [grading, setGrading] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sb = createClient();
      const now = new Date().toISOString();
      let queue = sb
        .from("srs_cards")
        .select("id,item_type,item_id,ease,interval_days,repetitions,lapses,due_at")
        .eq("user_id", userId)
        .lte("due_at", now)
        .order("due_at")
        .limit(50);
      if (source) queue = queue.eq("item_type", source);
      const { data: rows, error: queueError } = await queue;
      if (queueError) { if (!cancelled) setReviewError("Chưa tải được thẻ ôn. Bạn thử tải lại trang nhé."); return; }
      if (cancelled) return;
      const list = (rows ?? []) as SrsRow[];

      const idsFor = (type: string) => [...new Set(list.filter((row) => row.item_type === type).map((row) => row.item_id))];
      const [vocabRes, kanjiRes, readingRes] = await Promise.all([
        idsFor("vocab").length ? sb.from("vocab").select("id,kana,kanji,romaji,meaning_vi,example_jp,example_reading,example_vi").in("id", idsFor("vocab")) : { data: [], error: null },
        idsFor("kanji").length ? sb.from("kanji").select("id,char,meaning_vi,on_reading,kun_reading,stroke_count").in("id", idsFor("kanji")) : { data: [], error: null },
        idsFor("reading_word").length ? sb.from("reading_words").select("id,jp,reading,meaning,context").eq("user_id", userId).in("id", idsFor("reading_word")) : { data: [], error: null },
      ]);
      if (cancelled) return;
      if (vocabRes.error || kanjiRes.error || readingRes.error) { setReviewError("Chưa tải được nội dung thẻ. Bạn thử tải lại trang nhé."); return; }
      const vmap = new Map<string, VocabRow>((vocabRes.data ?? []).map((word) => [word.id, word as VocabRow]));
      for (const word of readingRes.data ?? []) vmap.set(word.id, { id: word.id, kana: word.jp, kanji: null, romaji: word.reading, meaning_vi: word.meaning, example_jp: word.context, example_reading: null, example_vi: null });
      setVocabMap(vmap);
      setKanjiMap(new Map((kanjiRes.data ?? []).map((word) => [word.id, word as KanjiRow])));

      if (list.length === 0) {
        let soonQuery = sb
          .from("srs_cards")
          .select("due_at")
          .eq("user_id", userId)
          .gt("due_at", now)
          .order("due_at")
          .limit(1);
        if (source) soonQuery = soonQuery.eq("item_type", source);
        const { data: soon } = await soonQuery;
        if (soon?.length) setNextDue(soon[0].due_at);
      }
      if (cancelled) return;
      setIndex(0); setRevealed(false); setXpResult(null); setReviewError(""); correctRef.current = 0;
      setCards(list);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, source]);

  const total = cards?.length ?? 0;
  const card = cards?.[index];
  const kanaItem = card?.item_type === "kana" ? kanaByChar.get(card.item_id) : undefined;
  const vocabItem = card?.item_type === "vocab" || card?.item_type === "reading_word" ? vocabMap.get(card.item_id) : undefined;

  const grade = useCallback(async (g: Grade) => {
    if (!card || busy.current) return;
    busy.current = true; setGrading(true); setReviewError("");
    try {
      const result = review({ ease: card.ease, intervalDays: card.interval_days, repetitions: card.repetitions, lapses: card.lapses }, g);
      const sb = createClient();
      const { data, error } = await sb.from("srs_cards").update({ ease: result.ease, interval_days: result.intervalDays, repetitions: result.repetitions, lapses: result.lapses, due_at: dueAt(new Date(), result).toISOString(), last_reviewed_at: new Date().toISOString(), last_practiced_at: new Date().toISOString(), last_practice_correct: g === "good" || g === "easy" }).eq("id", card.id).eq("user_id", userId).select("id");
      if (error || data?.length !== 1) { setReviewError("Chưa lưu được lần ôn này. Thử chọn lại hoặc tải lại trang nhé."); return; }
      if (g === "good" || g === "easy") correctRef.current++;
      setRevealed(false);
      if (index + 1 >= total) void recordStudyEvent({ kind: "review", correct: correctRef.current, total }).then(setXpResult).catch(() => {});
      setIndex((current) => current + 1);
    } catch { setReviewError("Chưa kết nối được để lưu. Thử chọn lại nhé."); }
    finally { busy.current = false; setGrading(false); }
  }, [card, index, total, userId]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!card) return;
      if (e.key === " " && !revealed) {
        e.preventDefault();
        setRevealed(true);
        return;
      }
      if (revealed) {
        const map: Record<string, Grade> = { "1": "again", "2": "hard", "3": "good", "4": "easy" };
        const g = map[e.key];
        if (g) {
          e.preventDefault();
          void grade(g);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, revealed, grade]);

  const done = cards !== null && index >= total;

  if (cards === null && reviewError) return <div role="alert" className="mx-auto max-w-xl px-4 py-8 text-sm text-danger-text">{reviewError}<button type="button" onClick={() => window.location.reload()} className="ml-2 min-h-11 font-semibold underline">Tải lại</button></div>;
  if (cards === null) {
    return (
      <div aria-hidden className="mx-auto h-72 w-full max-w-md animate-pulse rounded-3xl bg-surface-2" />
    );
  }

  if (done) {
    const when = nextDue
      ? new Date(nextDue).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "numeric",
          month: "numeric",
        })
      : null;
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-16 text-center">
        <p className="text-5xl font-bold text-mint">Đã ôn hết!</p>
        {xpResult?.ok && (
          <motion.p
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="mt-3 rounded-full bg-butter-soft px-4 py-1.5 text-sm font-bold text-butter"
          >
            +{xpResult.xpGained} XP
          </motion.p>
        )}
        {xpResult?.levelUp && (
          <p className="mt-2 rounded-2xl bg-mint-soft px-4 py-2 text-sm font-bold text-mint">
            Lên cấp {xpResult.newLevel}!
          </p>
        )}
        <p className="mt-3 text-sm text-muted">
          {total === 0
            ? source ? "Chưa có từ đã lưu đến hạn. Bạn có thể lưu từ mới trong bài đọc hoặc quay lại sau nhé." : "Hôm nay chưa có thẻ nào đến hạn. Học bài mới hoặc chơi game để thêm thẻ nhé."
            : "Kotori sẽ nhắc bạn ôn tiếp đúng lúc trí nhớ bắt đầu mờ đi."}
        </p>
        {when && <p className="mt-1 text-sm text-muted">Lần ôn kế tiếp: {when}</p>}
        <ButtonLink variant="soft" size="lg" className="mt-8" href="/hoc">
          Về trang học
        </ButtonLink>
      </div>
    );
  }

  const prompt =
    card?.item_type === "kana"
      ? "Đọc thế nào?"
      : card?.item_type === "kanji"
        ? "Kanji này nghĩa là gì?"
        : "Từ này nghĩa là gì?";
  const speakText =
    card?.item_type === "kana" ? card.item_id : card?.item_type === "kanji" ? kanjiMap.get(card.item_id)?.char ?? "" : vocabItem?.kana ?? "";

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8 sm:px-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold text-muted">{source ? "Ôn từ đã lưu từ bài đọc" : "Ôn tập SRS"}</span>
        <span className="font-semibold text-foreground tabular-nums">
          {index + 1} / {total}
        </span>
      </div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-surface-2">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={false}
          animate={{ width: `${((index + 1) / total) * 100}%` }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {reviewError && <p role="alert" className="mb-3 text-sm text-danger-text">{reviewError}</p>}
      <AnimatePresence mode="wait">
        <motion.div
          key={card?.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
          className="washi-paper rounded-2xl p-8 text-center sm:p-10"
        >
        {card?.item_type === "kana" ? (
          <p className="font-jp text-7xl font-bold">{card.item_id}</p>
        ) : (
          <>
            <p className="font-jp text-5xl font-bold">{card?.item_type === "kanji" ? kanjiMap.get(card.item_id)?.char : vocabItem?.kana ?? "Nội dung không còn trong kho"}</p>
            {vocabItem?.kanji && (
              <p className="mt-1 font-jp text-lg text-muted">{vocabItem.kanji}</p>
            )}
          </>
        )}
        <p className="mt-3 text-sm text-muted">{prompt}</p>
        <SpeakButton text={speakText} slow className="mt-4 justify-center" />

        {revealed && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 border-t border-border pt-5"
          >
            {card?.item_type === "kana" ? (
              <p className="text-2xl font-bold text-primary-text">{kanaItem?.romaji}</p>
            ) : card?.item_type === "kanji" ? (
              <>
                <p className="text-xl font-bold">{kanjiMap.get(card.item_id)?.meaning_vi}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {(kanjiMap.get(card.item_id)?.on_reading ?? []).map((r) => (
                    <span key={r} className="rounded-full bg-secondary-soft px-2.5 py-0.5 font-jp text-xs text-secondary-text">
                      {r}
                    </span>
                  ))}
                  {(kanjiMap.get(card.item_id)?.kun_reading ?? []).map((r) => (
                    <span key={r} className="rounded-full bg-mint-soft px-2.5 py-0.5 font-jp text-xs text-mint">
                      {r}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-muted">{vocabItem?.romaji}</p>
                <p className="mt-1 text-xl font-bold">{vocabItem?.meaning_vi}</p>
                {vocabItem?.example_jp && (
                  <div className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
                    <p className="font-jp">{vocabItem.example_jp}</p>
                    {vocabItem.example_vi && (
                      <p className="mt-1 text-muted">{vocabItem.example_vi}</p>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </motion.div>
      </AnimatePresence>

      {!revealed ? (
        <Button size="lg" className="mt-5 w-full" onClick={() => setRevealed(true)}>
          Lật đáp án <span className="text-xs opacity-70">(phím cách)</span>
        </Button>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {grades.map((g, i) => (
            <button
              key={g.key}
              type="button"
              disabled={grading}
              onClick={() => void grade(g.key)}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl border border-border/60 px-2 py-3 font-bold shadow-soft transition-all hover:-translate-y-0.5 active:scale-95",
                g.classes,
              )}
            >
              <span>{g.label}</span>
              <span className="text-[11px] font-medium opacity-75">
                {g.hint} · {i + 1}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
