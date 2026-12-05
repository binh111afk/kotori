"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Exam, ChartLineUp, CheckCircle, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { AnimatedSegmentedControl, AnimatedBar } from "@/components/motion/primitives";
import { buildMockExam, weakestSection, SECTION_META, type ExamAttempt, type ExamSummary, type MockQuestion } from "@/lib/study/mock-exam";
import { submitMockExam, getMockExamAttempt, getOlderMockExams } from "@/app/actions/mock-exam";

const DURATION = 900;
const dateLabel = (value: string) => new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
const percent = (attempt: ExamSummary) => Math.round(attempt.correct_count / attempt.total_count * 100);

function ExamReport({ attempt, previous }: { attempt: ExamAttempt; previous?: ExamSummary }) {
  const weak = weakestSection(attempt.sections);
  const delta = previous ? attempt.correct_count - previous.correct_count : null;
  return <div className="space-y-5">
    <div className="washi-paper rounded-2xl p-5 sm:p-7"><p className="text-xs text-muted">{dateLabel(attempt.completed_at)} · {Math.floor(attempt.elapsed_seconds / 60)} phút {attempt.elapsed_seconds % 60} giây</p><h2 className="mt-2 font-display text-2xl font-bold">{attempt.correct_count}/{attempt.total_count} câu đúng <span className="text-primary-text">· {percent(attempt)}%</span></h2><p className="mt-2 text-sm text-muted">{delta === null ? "Kết quả đã được lưu vào lịch sử của bạn." : delta === 0 ? "Số câu đúng bằng lần thi trước." : `So với lần trước: ${delta > 0 ? "+" : ""}${delta} câu đúng.`}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">{attempt.sections.map((section) => <div key={section.key} className="rounded-xl border border-border p-4"><p className="text-xs font-semibold">{section.label}</p><p className="mt-1 text-sm text-muted">{section.correct}/{section.total} câu đúng</p><AnimatedBar percent={section.correct / section.total * 100} className="mt-3 h-1.5" /></div>)}</div>
      {weak && weak.correct < weak.total && <div className="mt-5 rounded-xl bg-primary-soft p-4"><p className="text-sm font-bold">Nên ôn trước: {weak.label}</p><p className="mt-1 text-sm text-muted">Bạn đúng {weak.correct}/{weak.total} câu ở phần này. Ôn lại rồi thử một đề mới để so sánh tiến bộ.</p><Link href={SECTION_META[weak.key].href} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-text">{SECTION_META[weak.key].action}<ArrowRight size={16} /></Link></div>}
      <p className="mt-4 text-xs text-muted">Bài luyện mini 18 câu, không phải điểm hay chứng nhận JLPT chính thức.</p>
    </div>
    <section><h3 className="mb-3 font-bold">Xem lại đáp án</h3><div className="space-y-3">{attempt.questions.map((q, i) => <article key={q.id} className="washi-paper rounded-2xl p-5"><div className="flex items-start justify-between gap-3"><p className="text-xs font-semibold text-muted">Câu {i + 1} · {q.sectionLabel}</p>{q.isCorrect ? <CheckCircle size={20} weight="fill" className="text-mint" aria-label="Đúng" /> : <XCircle size={20} weight="fill" className="text-danger-text" aria-label="Sai" />}</div><p className="mt-2 font-jp text-sm font-semibold">{q.prompt}</p><p className="mt-2 text-sm text-muted">Bạn chọn: <span className="font-jp">{q.selected ?? "Chưa trả lời"}</span></p><p className="mt-1 text-sm">Đáp án: <strong className="font-jp">{q.options[q.answerIndex]}</strong></p><p className="mt-2 text-sm leading-relaxed text-muted">{q.explanationVi}</p></article>)}</div></section>
  </div>;
}

export function MockTestRunner({ userId, initialHistory, initialHasMore, historyError }: { userId: string; initialHistory: ExamSummary[]; initialHasMore: boolean; historyError?: boolean }) {
  const [view, setView] = useState<"practice" | "history">("practice");
  const [phase, setPhase] = useState<"intro" | "exam" | "result">("intro");
  const [localHistory, setLocalHistory] = useState<ExamSummary[]>([]);
  const [older, setOlder] = useState<{ rows: ExamSummary[]; hasMore: boolean } | null>(null);
  const history = useMemo(() => [...new Map([...initialHistory, ...(older?.rows ?? []), ...localHistory].map((attempt) => [attempt.id, attempt])).values()].sort((a, b) => b.completed_at.localeCompare(a.completed_at) || b.id.localeCompare(a.id)), [initialHistory, localHistory, older]);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(DURATION);
  const [result, setResult] = useState<ExamAttempt | null>(null);
  const [error, setError] = useState("");
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [pending, startTransition] = useTransition();
  const deadline = useRef(0);
  const attemptId = useRef("");
  const submitting = useRef(false);
  const autoSubmitted = useRef(false);
  const submitRef = useRef<() => void>(() => {});
  const answered = Object.keys(answers).length;
  function start() {
    setQuestions(buildMockExam()); setAnswers({}); setIndex(0); setSeconds(DURATION); setError(""); setConfirmSubmit(false); setResult(null);
    deadline.current = Date.now() + DURATION * 1000; attemptId.current = crypto.randomUUID(); autoSubmitted.current = false; setPhase("exam"); setView("practice");
  }
  function finish() {
    if (submitting.current) return;
    submitting.current = true; setError(""); setConfirmSubmit(false);
    const elapsed = Math.min(DURATION, Math.max(0, Math.floor((Date.now() - (deadline.current - DURATION * 1000)) / 1000)));
    startTransition(async () => {
      try {
        const saved = await submitMockExam({ userId, id: attemptId.current, elapsed, answers: questions.map((q, i) => ({ id: q.id, selected: answers[i] === undefined ? null : q.options[answers[i]] })) });
        if (!saved.attempt) { setError(saved.error ?? "Chưa lưu được kết quả."); return; }
        setResult(saved.attempt); setLocalHistory((list) => [saved.attempt!, ...list.filter((row) => row.id !== saved.attempt!.id)].slice(0, 20)); setPhase("result");
      } catch { setError("Chưa lưu được bài thi. Đáp án vẫn còn, bạn nộp lại nhé."); }
      finally { submitting.current = false; }
    });
  }
  useEffect(() => { submitRef.current = finish; });
  useEffect(() => {
    if (phase !== "exam") return;
    const timer = setInterval(() => { const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)); setSeconds(left); if (left === 0 && !autoSubmitted.current) { autoSubmitted.current = true; submitRef.current(); } }, 1000);
    const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", beforeUnload);
    return () => { clearInterval(timer); window.removeEventListener("beforeunload", beforeUnload); };
  }, [phase]);
  function openAttempt(id: string) {
    setError("");
    startTransition(async () => {
      try { const saved = await getMockExamAttempt(id); if (!saved.attempt) { setError(saved.error ?? "Chưa tải được kết quả."); return; } setResult(saved.attempt); setPhase("result"); setView("practice"); }
      catch { setError("Chưa tải được kết quả. Thử lại nhé."); }
    });
  }
  function loadOlder() {
    const last = history[history.length - 1];
    if (!last) return;
    setError("");
    startTransition(async () => {
      try {
        const saved = await getOlderMockExams({ userId, id: last.id, completedAt: last.completed_at });
        if (saved.error || !saved.attempts) { setError(saved.error ?? "Chưa tải được lịch sử."); return; }
        setOlder((current) => ({ rows: [...(current?.rows ?? []), ...saved.attempts!], hasMore: Boolean(saved.hasMore) }));
      } catch { setError("Chưa tải được lịch sử. Thử lại nhé."); }
    });
  }
  const q = questions[index];
  const resultIndex = result ? history.findIndex((h) => h.id === result.id) : -1;
  const previous = resultIndex >= 0 ? history[resultIndex + 1] : undefined;
  return <div className="mx-auto max-w-4xl">
    {phase !== "exam" && <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><AnimatedSegmentedControl layoutId="mock-exam-view" value={view} onChange={(next) => { setView(next); if (next === "practice") setPhase("intro"); }} options={[{ value: "practice", label: "Làm đề", icon: <Exam size={17} /> }, { value: "history", label: "Lịch sử thi", count: history.length, icon: <ChartLineUp size={17} /> }]} />{phase === "result" && <Button onClick={start}>Làm đề mới</Button>}</div>}
    {error && <p role="alert" className="mb-4 rounded-xl bg-danger-soft p-4 text-sm text-danger-text">{error}</p>}
    {view === "history" ? <section id="lich-su-thi"><h2 className="mb-3 text-lg font-bold">Lịch sử & tiến bộ của bạn</h2><p className="mb-5 text-sm text-muted">Bấm một lượt để xem điểm yếu, bài nên ôn và đáp án chi tiết. Xem thêm để tải các lượt thi cũ hơn.</p>{historyError && <p role="alert" className="mb-4 text-sm text-danger-text">Chưa tải được lịch sử. Tải lại trang để thử lại nhé.</p>}{!history.length && !historyError ? <div className="washi-paper rounded-2xl p-6"><p className="text-sm text-muted">Chưa có lượt thi nào. Làm đề đầu tiên để có mốc so sánh.</p><Button onClick={start} className="mt-4">Làm đề đầu tiên</Button></div> : <div className="space-y-3">{history.map((attempt, i) => { const prior = history[i + 1]; return <button key={attempt.id} data-attempt-id={attempt.id} type="button" disabled={pending} onClick={() => openAttempt(attempt.id)} className="washi-paper flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl p-5 text-left transition-colors hover:border-primary/40 disabled:opacity-60"><span><span className="block text-sm font-semibold">{dateLabel(attempt.completed_at)}</span><span className="mt-1 block text-xs text-muted">{attempt.correct_count}/{attempt.total_count} câu đúng{prior ? ` · ${attempt.correct_count - prior.correct_count >= 0 ? "+" : ""}${attempt.correct_count - prior.correct_count} câu so với lần trước` : " · Lượt thi đầu tiên"}</span></span><span className="flex items-center gap-3"><strong className="font-display text-2xl text-primary-text">{percent(attempt)}%</strong><ArrowRight size={18} /></span></button>; })}{(older ? older.hasMore : initialHasMore) && <Button variant="outline" disabled={pending} onClick={loadOlder} className="w-full">{pending ? "Đang tải…" : "Xem thêm lịch sử"}</Button>}</div>}</section>
    : phase === "intro" ? <div className="washi-paper rounded-2xl p-6 sm:p-8"><h2 className="font-display text-xl font-bold">Thử sức N5, biết phần cần ôn</h2><p className="mt-2 text-sm leading-relaxed text-muted">18 câu trong 15 phút: 8 từ vựng & Kanji, 6 ngữ pháp và 4 đọc hiểu. Kết quả được lưu theo tài khoản để bạn so sánh từng lần.</p><div className="mt-5 flex flex-wrap gap-3 text-sm"><span className="rounded-xl bg-surface-2 px-4 py-3">18 câu hỏi</span><span className="rounded-xl bg-surface-2 px-4 py-3">15 phút</span><span className="rounded-xl bg-mint-soft px-4 py-3 text-mint">Có giải thích đáp án</span></div><Button onClick={start} className="mt-6">Bắt đầu làm bài<ArrowRight size={17} /></Button>{history[0] && <div className="mt-6 border-t border-border pt-5"><p className="text-sm text-muted">Lần gần nhất: <strong className="text-foreground">{history[0].correct_count}/18 câu · {percent(history[0])}%</strong></p><button type="button" onClick={() => setView("history")} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary-text">Xem lịch sử & phần cần cải thiện →</button></div>}</div>
    : phase === "result" && result ? <ExamReport attempt={result} previous={previous} />
    : q ? <div className="space-y-4"><div className="washi-paper flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"><p className="text-sm font-semibold">Đã trả lời {answered}/18 câu</p><p className={`inline-flex items-center gap-2 text-sm font-bold tabular-nums ${seconds < 120 ? "text-danger-text" : "text-foreground"}`}><Clock size={18} />{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</p><Button disabled={pending} onClick={() => answered < 18 && seconds > 0 ? setConfirmSubmit(true) : finish()}>{pending ? "Đang lưu kết quả…" : "Nộp bài"}</Button></div>
      {confirmSubmit && <div role="alert" className="rounded-xl border border-butter/30 bg-butter-soft p-4"><p className="text-sm">Còn {18 - answered} câu chưa trả lời. Bạn muốn nộp luôn chứ?</p><div className="mt-3 flex gap-3"><Button disabled={pending} onClick={finish}>Nộp ngay</Button><Button variant="ghost" onClick={() => setConfirmSubmit(false)}>Làm tiếp</Button></div></div>}
      <nav aria-label="Chọn câu hỏi" className="flex flex-wrap gap-2">{questions.map((_, i) => <button type="button" key={i} disabled={pending} aria-label={`Câu ${i + 1}`} aria-current={index === i ? "step" : undefined} onClick={() => setIndex(i)} className={`grid size-11 place-items-center rounded-xl border text-sm font-semibold ${index === i ? "border-primary bg-primary text-primary-foreground" : answers[i] !== undefined ? "border-mint/30 bg-mint-soft text-mint" : "border-border bg-surface"}`}>{i + 1}</button>)}</nav>
      <article data-question-id={q.id} className="washi-paper rounded-2xl p-5 sm:p-7"><p className="text-xs font-semibold text-primary-text">Câu {index + 1} · {q.sectionLabel}</p>{q.passage && <p className="mt-4 whitespace-pre-wrap rounded-xl bg-surface-2 p-4 font-jp text-sm leading-loose">{q.passage}</p>}<h2 className="mt-4 font-jp text-lg font-bold">{q.prompt}</h2><div role="group" aria-label="Đáp án" className="mt-5 grid gap-3 sm:grid-cols-2">{q.options.map((option, i) => <button key={i} type="button" disabled={pending} aria-pressed={answers[index] === i} onClick={() => setAnswers((current) => ({ ...current, [index]: i }))} className={`min-h-14 rounded-xl border p-4 text-left font-jp text-sm ${answers[index] === i ? "border-primary bg-primary-soft text-primary-text" : "border-border bg-surface"}`}>{option}</button>)}</div></article>
      <div className="flex items-center justify-between gap-3"><Button variant="outline" disabled={pending || index === 0} onClick={() => setIndex(index - 1)}>Câu trước</Button>{index < 17 ? <Button disabled={pending} onClick={() => setIndex(index + 1)}>Câu tiếp theo</Button> : <Button disabled={pending} onClick={() => answered < 18 ? setConfirmSubmit(true) : finish()}>Nộp bài</Button>}</div>
    </div> : null}
  </div>;
}
