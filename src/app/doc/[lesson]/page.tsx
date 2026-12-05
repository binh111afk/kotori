import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Lightbulb, HandTap } from "@phosphor-icons/react/dist/ssr";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import {
  getCachedKanji,
  getCachedReadingLessonDetail,
  getCachedVocabDictRows,
} from "@/lib/study/cached-content";
import { buildDict } from "@/lib/study/reading-dict";
import { ListeningExercises } from "@/components/study/listening-exercises";
import { ReadingText } from "@/components/study/reading-text";

type Params = { lesson: string };

interface VocabEntry { jp: string; r?: string; vi: string }
interface Paragraph { segments: { t: string; r?: string }[]; vi: string }
interface Passage { title: string; paragraphs: Paragraph[] }

export const instant = false;

async function LessonContent({ lesson }: Params & { lesson: string }) {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  const [{ lesson: rawLesson, exercises }, vocabRows, kanjiRows] = await Promise.all([
    getCachedReadingLessonDetail(lesson),
    getCachedVocabDictRows(),
    getCachedKanji(),
  ]);

  if (!rawLesson) notFound();

  const lessonData = rawLesson as {
    title: string; topic: string; source: string; verified: boolean;
    vocabulary: VocabEntry[]; passages: Passage[];
  };
  const vocabulary = lessonData.vocabulary ?? [];
  const passages = lessonData.passages ?? [];

  const dictMap = buildDict(vocabulary, vocabRows, kanjiRows);
  const dict = Object.fromEntries(dictMap.entries());
  const sb = await createClient();
  const { data: saved } = await sb.from("reading_words").select("jp").eq("user_id", user.id).limit(500);

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="font-jp text-xl font-bold text-foreground sm:text-2xl">
          {lessonData.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{lessonData.topic}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary/20 bg-secondary-soft px-4 py-3"><p className="flex min-w-0 flex-1 items-center gap-2 text-sm text-secondary-text"><HandTap size={20} weight="duotone" className="shrink-0" />Bấm từ gạch chân để tra nghĩa, lưu từ và ôn cùng câu gốc.</p><Link href="/tu-da-luu" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-surface px-4 py-2 text-xs font-semibold text-secondary-text">Từ đã lưu →</Link></div>

      <section className="washi-paper rounded-2xl p-5">
        <h3 className="flex items-center gap-2 font-bold">
          <Lightbulb size={18} weight="duotone" className="text-butter" />
          Từ mới trong bài
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {vocabulary.map((k: VocabEntry, i: number) => (
            <span key={i} className="rounded-xl bg-surface-2 px-3 py-1.5 text-sm">
              <span className="font-jp font-semibold">{k.jp}</span>
              {k.r && <span className="ml-1 text-xs text-muted">({k.r})</span>}
              <span className="ml-1.5 text-xs text-muted">{k.vi}</span>
            </span>
          ))}
        </div>
      </section>

      {passages.map((p: Passage, i: number) => (
        <section key={i} className="washi-paper rounded-2xl p-5 sm:p-6">
          <h3 className="mb-3 font-bold">{p.title}</h3>
          <div className="space-y-4">
            {p.paragraphs.map((para: Paragraph, j: number) => (
              <div key={j}>
                <ReadingText key={`${user.id}-${i}-${j}`} segments={para.segments} dict={dict} lesson={lesson} passage={i} paragraph={j} userId={user.id} savedWords={(saved ?? []).map((word) => word.jp)} />
                <p className="mt-1 text-xs text-muted">{para.vi}</p>
              </div>
            ))}
          </div>
        </section>
      ))}

      {exercises.length > 0 && (
        <section>
          <h3 className="mb-3 font-bold">Kiểm tra hiểu bài</h3>
          <ListeningExercises title={lessonData.title} exercises={exercises} />
        </section>
      )}
    </div>
  );
}

export default async function ReadingLessonPage({ params }: PageProps<"/doc/[lesson]">) {
  const { lesson } = await params;

  return (
    <div className="py-8 md:py-10">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <Link
          href="/doc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Đọc hiểu
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Bài đọc
        </h1>
      </div>
      <div className="mx-auto mt-5 w-full max-w-3xl px-4 sm:px-6">
        <Suspense fallback={<div aria-hidden className="washi-shimmer h-96 rounded-2xl" />}>
          <LessonContent lesson={lesson} />
        </Suspense>
      </div>
    </div>
  );
}
