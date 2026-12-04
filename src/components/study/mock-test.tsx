"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowCounterClockwise,
  CheckCircle,
  Clock,
  Exam,
  Play,
  Trophy,
  XCircle,
} from "@phosphor-icons/react";
import vocabN5 from "@/content/vocab-n5.json";
import kanjiN5 from "@/content/kanji-n5.json";
import readingN5 from "@/content/reading-n5.json";
import { sample, shuffle } from "@/lib/games/random";
import { conjugate, DRILL_VERBS, FORM_META, type ConjugationForm } from "@/lib/study/conjugation";
import { AnimatedBar } from "@/components/motion/primitives";
import { Button } from "@/components/ui/button";

type SectionKey = "vocab_kanji" | "grammar" | "reading";

interface MockQuestion {
  id: string;
  section: SectionKey;
  sectionLabel: string;
  passage?: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanationVi: string;
}

const SECTION_META: Record<SectionKey, { label: string; badge: string }> = {
  vocab_kanji: { label: "Từ vựng & Kanji", badge: "bg-secondary-soft text-secondary-text" },
  grammar: { label: "Ngữ pháp", badge: "bg-mint-soft text-mint" },
  reading: { label: "Đọc hiểu", badge: "bg-primary-soft text-primary-text" },
};

const GRAMMAR_BANK: Omit<MockQuestion, "id" | "section" | "sectionLabel">[] = [
  {
    prompt: "私（　　）ベトナム人です。",
    options: ["は", "を", "に", "で"],
    answerIndex: 0,
    explanationVi: "Trợ từ は đánh dấu chủ đề của câu ('Tôi là người Việt Nam').",
  },
  {
    prompt: "毎日、図書館（　　）日本語を勉強します。",
    options: ["に", "で", "を", "へ"],
    answerIndex: 1,
    explanationVi: "Trợ từ で chỉ địa điểm diễn ra hành động ('học ở thư viện').",
  },
  {
    prompt: "きのう、友達（　　）映画を見ました。",
    options: ["と", "が", "へ", "を"],
    answerIndex: 0,
    explanationVi: "Trợ từ と đi với danh từ chỉ người mang nghĩa 'cùng với' ('xem phim cùng bạn').",
  },
  {
    prompt: "朝、コーヒー（　　）飲みます。",
    options: ["が", "で", "を", "に"],
    answerIndex: 2,
    explanationVi: "Trợ từ を đánh dấu tân ngữ trực tiếp của ngoại động từ 飲みます.",
  },
  {
    prompt: "すみません、駅は（　　）ですか。",
    options: ["どれ", "だれ", "どこ", "いつ"],
    answerIndex: 2,
    explanationVi: "どこ dùng để hỏi địa điểm ('Nhà ga ở đâu vậy ạ?').",
  },
  {
    prompt: "明日、大阪（　　）行きます。",
    options: ["を", "へ", "で", "と"],
    answerIndex: 1,
    explanationVi: "Trợ từ へ (hoặc に) chỉ hướng/điểm đến với động từ di chuyển 行きます.",
  },
];

function extractPlainPassage(lessonIndex: number): string {
  const lesson = readingN5.lessons[lessonIndex];
  if (!lesson) return "";
  const firstPassage = lesson.passages[0];
  if (!firstPassage) return "";
  return firstPassage.paragraphs
    .map((p) => p.segments.map((s) => s.t).join(""))
    .join(" ");
}

const READING_BANK: Omit<MockQuestion, "id" | "section" | "sectionLabel">[] = [
  {
    passage: extractPlainPassage(0),
    prompt: "マイさんは毎朝何時に起きますか。",
    options: ["五時に起きます", "六時に起きます", "七時に起きます", "九時に起きます"],
    answerIndex: 1,
    explanationVi: "Trong đoạn văn: 「マイさんは毎朝六時に起きます。」 (Mai thức dậy lúc 6 giờ).",
  },
  {
    passage: extractPlainPassage(0),
    prompt: "マイさんは何で学校へ行きますか。",
    options: ["バスで行きます", "自転車で行きます", "電車で行きます", "歩いて行きます"],
    answerIndex: 2,
    explanationVi: "Trong đoạn văn: 「電車で学校へ行きます。」 (Mai đi học bằng tàu điện).",
  },
  {
    passage: extractPlainPassage(1),
    prompt: "お父さんの仕事は何ですか。",
    options: ["会社員です", "先生です", "医者です", "学生です"],
    answerIndex: 2,
    explanationVi: "Trong đoạn văn: 「父は医者です。」 (Bố là bác sĩ).",
  },
  {
    passage: extractPlainPassage(1),
    prompt: "「私」の家族は何人ですか。",
    options: ["三人です", "四人です", "五人です", "六人です"],
    answerIndex: 1,
    explanationVi: "Trong đoạn văn: 「私の家族は四人です。」 (Gia đình có 4 người).",
  },
];

function buildMockExam(): MockQuestion[] {
  const out: MockQuestion[] = [];

  // 4 câu từ vựng N5
  const vocabPicked = sample(vocabN5.words, 4);
  for (const w of vocabPicked) {
    const others = sample(
      vocabN5.words.filter((x) => x.id !== w.id),
      3,
    );
    const options = shuffle([w.meaning_vi, ...others.map((o) => o.meaning_vi)]);
    out.push({
      id: `mv-${w.id}`,
      section: "vocab_kanji",
      sectionLabel: SECTION_META.vocab_kanji.label,
      prompt: `Từ "${w.kanji ? `${w.kanji}（${w.kana}）` : w.kana}" có nghĩa là gì?`,
      options,
      answerIndex: options.indexOf(w.meaning_vi),
      explanationVi: `${w.kana} (${w.romaji}) = ${w.meaning_vi}.`,
    });
  }

  // 4 câu Kanji N5
  const kanjiPicked = sample(kanjiN5.items, 4);
  for (const k of kanjiPicked) {
    const others = sample(
      kanjiN5.items.filter((x) => x.id !== k.id),
      3,
    );
    const options = shuffle([k.meaning_vi, ...others.map((o) => o.meaning_vi)]);
    out.push({
      id: `mk-${k.id}`,
      section: "vocab_kanji",
      sectionLabel: SECTION_META.vocab_kanji.label,
      prompt: `Chữ Kanji 「${k.char}」 mang nghĩa nào sau đây?`,
      options,
      answerIndex: options.indexOf(k.meaning_vi),
      explanationVi: `${k.char} (${[...k.on_reading, ...k.kun_reading].slice(0, 2).join(" · ")}) = ${k.meaning_vi}.`,
    });
  }

  // 4 câu ngữ pháp trợ từ + 2 câu chia thể động từ
  const gPicked = sample(GRAMMAR_BANK, 4);
  gPicked.forEach((g, idx) => {
    out.push({
      id: `mg-${idx}`,
      section: "grammar",
      sectionLabel: SECTION_META.grammar.label,
      ...g,
    });
  });

  const forms: ConjugationForm[] = ["te", "nai"];
  const verbPicked = sample(DRILL_VERBS.filter((v) => v.group !== "irregular"), 2);
  verbPicked.forEach((v, idx) => {
    const form = forms[idx % forms.length];
    const ans = conjugate(v, form);
    const otherVs = sample(
      DRILL_VERBS.filter((x) => x.id !== v.id),
      3,
    ).map((x) => conjugate(x, form).kanji);
    const options = shuffle([ans.kanji, ...otherVs]);
    out.push({
      id: `mc-${v.id}-${form}`,
      section: "grammar",
      sectionLabel: SECTION_META.grammar.label,
      prompt: `Chia động từ 「${v.kanji}（${v.kana}）」 sang ${FORM_META[form].short}:`,
      options,
      answerIndex: options.indexOf(ans.kanji),
      explanationVi: `${v.kanji} → ${ans.kanji} (${ans.kana}). ${ans.ruleVi}.`,
    });
  });

  // 4 câu đọc hiểu
  READING_BANK.forEach((r, idx) => {
    out.push({
      id: `mr-${idx}`,
      section: "reading",
      sectionLabel: SECTION_META.reading.label,
      ...r,
    });
  });

  return out;
}

const DURATION_SECONDS = 15 * 60;

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function MockTestRunner() {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<"intro" | "exam" | "result">("intro");
  const [round, setRound] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(DURATION_SECONDS);

  const questions = useMemo(
    () => buildMockExam(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round],
  );

  useEffect(() => {
    if (phase !== "exam") return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase("result");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  function startExam() {
    setRound((r) => r + 1);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(DURATION_SECONDS);
    setPhase("exam");
  }

  function submitExam() {
    setPhase("result");
  }

  if (phase === "intro") {
    return (
      <div className="washi-paper mx-auto max-w-2xl rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary-text">
            <Exam size={24} weight="duotone" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold">Đề thi thử JLPT N5 (Mini)</h2>
            <p className="text-xs text-muted">Mô phỏng 3 phần thi chuẩn · Chấm điểm ngay</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-border bg-background p-3.5">
            <p className="font-display text-2xl font-bold text-foreground tabular-nums">18</p>
            <p className="mt-0.5 text-xs text-muted">Câu hỏi</p>
          </div>
          <div className="rounded-xl border border-border bg-background p-3.5">
            <p className="font-display text-2xl font-bold text-foreground tabular-nums">15:00</p>
            <p className="mt-0.5 text-xs text-muted">Phút làm bài</p>
          </div>
          <div className="rounded-xl border border-border bg-background p-3.5">
            <p className="font-display text-2xl font-bold text-mint tabular-nums">60%</p>
            <p className="mt-0.5 text-xs text-muted">Mức đạt</p>
          </div>
        </div>

        <ul className="mt-5 space-y-2 text-sm text-muted">
          <li>• Phần 1: Từ vựng &amp; Kanji (8 câu)</li>
          <li>• Phần 2: Ngữ pháp &amp; chia thể (6 câu)</li>
          <li>• Phần 3: Đọc hiểu đoạn văn ngắn (4 câu)</li>
        </ul>

        <Button size="lg" className="mt-7 w-full" onClick={startExam}>
          <Play size={17} weight="fill" />
          Bắt đầu làm bài
        </Button>
      </div>
    );
  }

  if (phase === "result") {
    const total = questions.length;
    const correctCount = questions.filter((q, i) => answers[i] === q.answerIndex).length;
    const percent = Math.round((correctCount / total) * 100);
    const passed = percent >= 60;

    const sectionStats = (["vocab_kanji", "grammar", "reading"] as SectionKey[]).map((sec) => {
      const items = questions.map((q, i) => ({ q, i })).filter((x) => x.q.section === sec);
      const ok = items.filter((x) => answers[x.i] === x.q.answerIndex).length;
      return {
        key: sec,
        label: SECTION_META[sec].label,
        ok,
        total: items.length,
      };
    });

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="washi-paper rounded-2xl p-6 text-center sm:p-8">
          <span
            className={`mx-auto inline-grid size-14 place-items-center rounded-2xl ${
              passed ? "bg-mint-soft text-mint" : "bg-butter-soft text-butter"
            }`}
          >
            <Trophy size={28} weight="duotone" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
            {passed ? "Đạt mức JLPT N5!" : "Chưa đạt — luyện thêm nhé"}
          </h2>
          <p className="mt-1.5 text-base font-semibold text-primary-text tabular-nums">
            {correctCount}/{total} câu đúng ({percent}%)
          </p>

          <div className="mt-6 grid gap-4 text-left sm:grid-cols-3">
            {sectionStats.map((s) => (
              <div key={s.key} className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{s.label}</span>
                  <span className="tabular-nums text-muted">
                    {s.ok}/{s.total}
                  </span>
                </div>
                <AnimatedBar
                  percent={s.total > 0 ? (s.ok / s.total) * 100 : 0}
                  className="mt-2.5 h-1.5"
                />
              </div>
            ))}
          </div>

          <Button size="lg" className="mt-6" onClick={startExam}>
            <ArrowCounterClockwise size={17} weight="bold" />
            Làm đề mới
          </Button>
        </div>

        {/* Xem lại đáp án */}
        <div className="space-y-3">
          <h3 className="text-base font-bold">Chi tiết đáp án</h3>
          {questions.map((q, i) => {
            const userPick = answers[i];
            const isOk = userPick === q.answerIndex;
            return (
              <div key={q.id} className="washi-paper rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-bold text-muted">
                    Câu {i + 1} · {q.sectionLabel}
                  </p>
                  {isOk ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-mint">
                      <CheckCircle size={15} weight="fill" /> Đúng
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-danger-text">
                      <XCircle size={15} weight="fill" /> Sai
                    </span>
                  )}
                </div>
                <p className="mt-2 font-jp text-sm font-bold text-foreground">{q.prompt}</p>
                <p className="mt-1 text-xs text-muted">
                  Đáp án đúng:{" "}
                  <strong className="font-jp text-foreground">{q.options[q.answerIndex]}</strong>
                  {userPick !== undefined && !isOk && (
                    <span> · Bạn chọn: {q.options[userPick]}</span>
                  )}
                </p>
                <p className="mt-1.5 text-xs text-muted">{q.explanationVi}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // phase === "exam"
  const q = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const secMeta = SECTION_META[q.section];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Thanh trạng thái & đồng hồ */}
      <div className="washi-paper flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="tabular-nums text-foreground">
            Đã làm: {answeredCount}/{questions.length}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 tabular-nums ${
              secondsLeft < 120
                ? "bg-danger-soft text-danger-text"
                : "bg-surface-2 text-foreground"
            }`}
          >
            <Clock size={14} weight="duotone" />
            {formatClock(secondsLeft)}
          </span>
        </div>
        <Button size="sm" onClick={submitExam}>
          Nộp bài
        </Button>
      </div>

      {/* Bảng chọn câu nhanh */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((_, i) => {
          const isCurrent = i === currentIdx;
          const isDone = answers[i] !== undefined;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setCurrentIdx(i)}
              className={`grid size-8 place-items-center rounded-lg text-xs font-bold tabular-nums transition-colors ${
                isCurrent
                  ? "bg-primary text-primary-foreground"
                  : isDone
                    ? "bg-primary-soft text-primary-text"
                    : "border border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="washi-paper rounded-2xl p-6 sm:p-8"
        >
          <div className="flex items-center justify-between">
            <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${secMeta.badge}`}>
              {secMeta.label}
            </span>
            <span className="text-xs font-semibold text-muted tabular-nums">
              Câu {currentIdx + 1}/{questions.length}
            </span>
          </div>

          {q.passage && (
            <div className="mt-4 rounded-xl border border-border bg-background p-4 font-jp text-sm leading-relaxed text-foreground">
              {q.passage}
            </div>
          )}

          <p className="mt-5 font-jp text-lg font-bold text-foreground sm:text-xl">{q.prompt}</p>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {q.options.map((opt, idx) => {
              const selected = answers[currentIdx] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all active:scale-[0.98] ${
                    selected
                      ? "border-primary bg-primary-soft text-primary-text"
                      : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-surface"
                  }`}
                >
                  <span className="mr-2 text-xs text-muted">{idx + 1}.</span>
                  <span className="font-jp">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              Câu trước
            </Button>
            {currentIdx < questions.length - 1 ? (
              <Button size="sm" onClick={() => setCurrentIdx((i) => i + 1)}>
                Câu tiếp theo
              </Button>
            ) : (
              <Button size="sm" onClick={submitExam}>
                Nộp bài thi
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
