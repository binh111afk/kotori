"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowCounterClockwise, CheckCircle, FireSimple, XCircle } from "@phosphor-icons/react";
import {
  buildConjugationDistractors,
  conjugate,
  DRILL_VERBS,
  FORM_META,
  type ConjugationForm,
  type DrillVerb,
} from "@/lib/study/conjugation";
import { shuffle } from "@/lib/games/random";
import { SpeakButton } from "@/components/study/speak-button";
import { Button } from "@/components/ui/button";

const ALL_FORMS: ConjugationForm[] = ["masu", "te", "nai", "ta", "potential", "passive"];
const SESSION_LEN = 12;

interface DrillQuestion {
  id: string;
  verb: DrillVerb;
  form: ConjugationForm;
  answer: { kana: string; kanji: string; ruleVi: string };
  options: string[];
}

function buildQuestions(activeForms: ConjugationForm[], deterministic = false): DrillQuestion[] {
  const forms = activeForms.length > 0 ? activeForms : ["masu", "te", "nai", "ta"] as ConjugationForm[];
  const pool = (deterministic ? DRILL_VERBS : shuffle(DRILL_VERBS)).slice(0, SESSION_LEN);
  return pool.map((verb, idx) => {
    const form = forms[idx % forms.length];
    const answer = conjugate(verb, form);
    const distractors = buildConjugationDistractors(verb, form);
    const rawOpts = [answer.kanji, ...distractors];
    const rot = idx % rawOpts.length;
    const options = deterministic
      ? [...rawOpts.slice(rot), ...rawOpts.slice(0, rot)]
      : shuffle(rawOpts);
    return {
      id: `${verb.id}-${form}-${idx}`,
      verb,
      form,
      answer,
      options,
    };
  });
}

export function ConjugationDrill() {
  const reduce = useReducedMotion();
  const [selectedForms, setSelectedForms] = useState<ConjugationForm[]>(["masu", "te", "nai", "ta"]);
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const questions = useMemo(
    () => buildQuestions(selectedForms, round === 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedForms, round],
  );

  const q = questions[index];
  const done = index >= questions.length;

  function toggleForm(form: ConjugationForm) {
    setSelectedForms((prev) => {
      if (prev.includes(form)) {
        if (prev.length === 1) return prev;
        return prev.filter((f) => f !== form);
      }
      return [...prev, form];
    });
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
  }

  function choose(opt: string) {
    if (picked !== null || !q) return;
    setPicked(opt);
    if (opt === q.answer.kanji) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  }

  function nextQuestion() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
  }

  const groupLabel: Record<DrillVerb["group"], string> = {
    godan: "Nhóm 1 (Godan)",
    ichidan: "Nhóm 2 (Ichidan)",
    irregular: "Bất quy tắc",
  };

  return (
    <div className="space-y-6">
      {/* Bộ chọn thể muốn luyện */}
      <div className="washi-paper rounded-2xl p-4 sm:p-5">
        <p className="text-xs font-bold text-muted">Chọn các thể động từ muốn luyện:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALL_FORMS.map((f) => {
            const active = selectedForms.includes(f);
            const meta = FORM_META[f];
            return (
              <button
                key={f}
                type="button"
                onClick={() => toggleForm(f)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "border-primary/40 bg-primary-soft text-primary-text"
                    : "border-border bg-background text-muted hover:text-foreground"
                }`}
              >
                <span>{meta.short}</span>
                <span className="rounded bg-surface/80 px-1.5 py-0.5 text-[10px] font-bold">
                  {meta.level}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {done ? (
        <div className="washi-paper mx-auto max-w-xl rounded-2xl p-8 text-center">
          <p className="font-display text-3xl font-bold text-foreground">
            Hoàn thành {questions.length} câu!
          </p>
          <p className="mt-2 text-base font-semibold text-primary-text tabular-nums">
            Đúng {score}/{questions.length} câu ({Math.round((score / questions.length) * 100)}%)
          </p>
          <p className="mt-2 text-sm text-muted">
            Luyện chia thể đều mỗi ngày 5 phút sẽ giúp bạn phản xạ tự nhiên khi đọc và nói.
          </p>
          <Button size="lg" className="mt-6" onClick={restart}>
            <ArrowCounterClockwise size={17} weight="bold" />
            Luyện bộ câu mới
          </Button>
        </div>
      ) : (
        <div className="mx-auto max-w-xl space-y-5">
          {/* Thanh tiến độ & combo */}
          <div className="flex items-center justify-between text-xs font-semibold text-muted">
            <span className="tabular-nums">
              Câu {index + 1} / {questions.length}
            </span>
            <span className="inline-flex items-center gap-1 text-butter tabular-nums">
              <FireSimple size={15} weight="fill" />
              Chuỗi đúng: {streak}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={false}
              animate={{ width: `${((index + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="washi-paper rounded-2xl p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-secondary-soft px-2.5 py-1 text-xs font-bold text-secondary-text">
                  {groupLabel[q.verb.group]}
                </span>
                <span className="rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary-text">
                  Đổi sang: {FORM_META[q.form].label}
                </span>
              </div>

              <div className="my-6 text-center">
                <div className="inline-flex items-center gap-2.5">
                  <p className="font-jp text-4xl font-bold text-foreground sm:text-5xl">
                    {q.verb.kanji}
                  </p>
                  <SpeakButton text={q.verb.kana} size={18} />
                </div>
                <p className="mt-1.5 text-sm font-medium text-muted">
                  {q.verb.kana} ({q.verb.romaji}) — {q.verb.meaningVi}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt) => {
                  const isCorrect = opt === q.answer.kanji;
                  const isPicked = picked === opt;
                  let cls =
                    "border-border bg-background text-foreground hover:border-primary/40 hover:bg-surface";
                  if (picked !== null) {
                    if (isCorrect) {
                      cls = "border-mint bg-mint-soft text-mint";
                    } else if (isPicked) {
                      cls = "border-danger bg-danger-soft text-danger-text";
                    } else {
                      cls = "border-border bg-background/50 text-muted opacity-65";
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => choose(opt)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left font-jp text-lg font-bold transition-all active:scale-[0.98] ${cls}`}
                    >
                      <span>{opt}</span>
                      {picked !== null && isCorrect && (
                        <CheckCircle size={19} weight="fill" className="shrink-0" />
                      )}
                      {picked !== null && isPicked && !isCorrect && (
                        <XCircle size={19} weight="fill" className="shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-jp text-sm font-bold text-foreground">
                      Đáp án: {q.answer.kanji}{" "}
                      <span className="font-normal text-muted">({q.answer.kana})</span>
                    </p>
                    <SpeakButton text={q.answer.kana} size={15} className="[&>button]:size-8" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{q.answer.ruleVi}</p>
                  <Button size="md" className="mt-4 w-full" onClick={nextQuestion}>
                    {index + 1 >= questions.length ? "Xem kết quả" : "Câu tiếp theo"}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
