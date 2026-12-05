"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, PencilSimpleLine } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "./speak-button";
import type { MistakeItem } from "@/lib/study/mistakes-loader";
import { sample, shuffle } from "@/lib/games/random";
import { saveMistakePractice } from "@/app/actions/mistakes";
import { recordStudyEvent } from "@/lib/study/record-event";

type Question = MistakeItem & { options: string[] };
export function MistakesPractice({ items }: { items: MistakeItem[] }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ id: string; selected: string }[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const question = questions[index];
  function start() {
    const unpracticed = items.filter((item) => !item.practiced);
    const pool = unpracticed.length ? unpracticed : items;
    setQuestions(sample(pool, Math.min(10, pool.length)).map((item) => ({ ...item, options: shuffle([item.meaning, ...item.distractors]) })));
    setAnswers([]); setIndex(0); setSelected(null); setResult(null); setError("");
  }
  function next() {
    if (!selected) return;
    const nextAnswers = [...answers, { id: question.id, selected }];
    if (index + 1 < questions.length) { setAnswers(nextAnswers); setIndex(index + 1); setSelected(null); return; }
    setError("");
    startTransition(async () => {
      const saved = await saveMistakePractice(nextAnswers);
      if (saved.error || saved.correct === undefined || saved.total === undefined) { setError(saved.error ?? "Chưa lưu được lượt luyện."); return; }
      setResult({ correct: saved.correct, total: saved.total });
      void recordStudyEvent({ kind: "quiz", correct: saved.correct, total: saved.total }).catch(() => {});
    });
  }
  return <section id="luyen-tu-hay-sai" className="mb-6 scroll-mt-24 rounded-2xl border border-primary/25 bg-primary-soft/35 p-5 sm:p-6">
    {!question || result ? <>
      <div className="flex flex-wrap items-center justify-between gap-4"><div className="min-w-0 flex-1"><h2 className="flex items-center gap-2 text-lg font-bold"><PencilSimpleLine size={22} className="text-primary-text" />{result ? `Đúng ${result.correct}/${result.total} câu` : "Luyện riêng từ hay sai"}</h2><p className="mt-1 text-sm leading-relaxed text-muted">{result ? "Đã lưu kết quả luyện lại. Các mục chưa nhớ sẽ tiếp tục được ưu tiên." : `Tối đa 10 câu từ chính những mục bạn hay nhầm, có đáp án và giải thích ngay sau mỗi câu.`}</p></div><Button onClick={start}>{result ? "Luyện lượt khác" : `Luyện ${Math.min(10, items.filter((i) => !i.practiced).length || items.length)} câu`}<ArrowRight size={16} /></Button></div>
      {result && <Link href="/hoc" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary-text">Về trang học để xem bài tiếp theo →</Link>}
    </> : <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-semibold">Luyện từ hay sai · {index + 1}/{questions.length}</p><button type="button" disabled={pending} onClick={() => { setQuestions([]); setAnswers([]); setError(""); }} className="min-h-11 px-2 text-xs text-muted">Dừng luyện</button></div>
      <p className="break-words text-center font-jp text-3xl font-bold">{question.jp}</p><div className="mt-2 flex justify-center"><SpeakButton text={question.itemType === "vocab" ? question.reading || question.jp : question.jp} /></div><p className="mt-3 text-center text-sm text-muted">{question.itemType === "kana" ? "Chọn cách đọc đúng" : "Chọn nghĩa đúng"}</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">{question.options.map((option) => <button type="button" key={option} disabled={selected !== null} onClick={() => setSelected(option)} className={`min-h-12 rounded-xl border px-4 py-3 text-left text-sm ${selected !== null && option === question.meaning ? "border-mint bg-mint-soft text-mint" : option === selected ? "border-danger bg-danger-soft text-danger-text" : "border-border bg-surface"}`}>{option}</button>)}</div>
      {selected !== null && <div className="mt-4 rounded-xl bg-surface p-4"><p className={`text-sm font-bold ${selected === question.meaning ? "text-mint" : "text-danger-text"}`}>{selected === question.meaning ? "Chính xác!" : "Mình nhớ lại nhé:"}</p><p className="mt-1 text-sm"><span className="font-jp font-bold">{question.jp}</span>{question.reading && question.reading !== question.jp && <span className="text-muted"> ({question.reading})</span>} = {question.meaning}</p>{question.context && <p className="mt-2 line-clamp-3 font-jp text-sm leading-relaxed text-muted">{question.context}</p>}<Link href={question.href} className="mt-2 inline-flex min-h-9 items-center text-xs font-semibold text-primary-text">Xem lại trong bài học →</Link></div>}
      {error && <p role="alert" className="mt-3 text-sm text-danger-text">{error}</p>}
      {selected !== null && <Button disabled={pending} onClick={next} className="mt-4 w-full">{pending ? "Đang lưu…" : index + 1 === questions.length ? error ? "Thử lưu lại" : "Hoàn thành lượt luyện" : "Câu tiếp theo"}<CheckCircle size={17} /></Button>}
    </div>}
  </section>;
}
