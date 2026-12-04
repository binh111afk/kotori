import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Lightbulb, MapPin } from "@phosphor-icons/react/dist/ssr";
import { getAuthUser } from "@/lib/supabase/server";
import { getCachedListeningLessonDetail } from "@/lib/study/cached-content";
import { ListeningExercises } from "@/components/study/listening-exercises";
import { ListeningPlayer, type DialogueLine } from "@/components/study/listening-player";
import { FuriganaText } from "@/components/study/furigana";

type Params = { lesson: string };

interface Theory {
  tips: string[];
  keywords: { jp: string; r?: string; vi: string }[];
}

export const instant = false;

async function LessonContent({ lesson }: Params & { lesson: string }) {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  const { lesson: lessonData, exercises } = await getCachedListeningLessonDetail(lesson);
  if (!lessonData) notFound();

  const theory = lessonData.theory as unknown as Theory;
  const dialogue = lessonData.dialogue as unknown as { lines: DialogueLine[] };

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h2 className="font-jp text-xl font-bold text-foreground sm:text-2xl">
          {lessonData.title}
        </h2>
        <p className="mt-1 text-sm text-muted">{lessonData.topic}</p>
      </div>

      {/* 1. Lý thuyết: mẹo nghe + từ khoá */}
      <section className="washi-paper rounded-2xl p-5 sm:p-6">
        <h3 className="flex items-center gap-2 font-bold">
          <Lightbulb size={18} weight="duotone" className="text-butter" />
          Mẹo nghe
        </h3>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          {theory.tips.map((tip, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-bold text-primary-text">{i + 1}.</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
        <h4 className="mt-4 flex items-center gap-2 text-sm font-bold text-muted">
          <MapPin size={14} weight="duotone" /> Từ khoá cần tai quen
        </h4>
        <div className="mt-2 flex flex-wrap gap-2">
          {theory.keywords.map((k, i) => (
            <span key={i} className="rounded-xl bg-surface-2 px-3 py-1.5 text-sm">
              <span className="font-jp font-semibold">{k.jp}</span>
              {k.r && <span className="ml-1 text-xs text-muted">({k.r})</span>}
              <span className="ml-1.5 text-xs text-muted">{k.vi}</span>
            </span>
          ))}
        </div>
      </section>

      {/* 2. Nghe hội thoại */}
      <section>
        <h3 className="mb-3 font-bold">Nghe hội thoại</h3>
        <ListeningPlayer lines={dialogue.lines} title={lessonData.title} />
      </section>

      {/* 3. Bài tập ứng dụng */}
      {exercises.length > 0 && (
        <section>
          <h3 className="mb-3 font-bold">Bài tập ứng dụng</h3>
          <ListeningExercises title={lessonData.title} exercises={exercises} />
        </section>
      )}

      {/* 4. Transcript đầy đủ (đáp án + dịch) */}
      <section id="transcript" className="washi-paper rounded-2xl p-5 sm:p-6">
        <h3 className="font-bold">Transcript &amp; bản dịch</h3>
        <div className="mt-3 space-y-3">
          {dialogue.lines.map((line, i) => (
            <div key={i} className="border-b border-border/60 pb-3 last:border-0 last:pb-0">
              <p className="text-xs font-bold text-primary-text">{line.speaker}</p>
              <FuriganaText segments={line.segments} className="font-jp text-lg leading-loose" />
              <p className="mt-0.5 text-xs text-muted">{line.vi}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">
          Nguồn hội thoại: {lessonData.source} · {lessonData.verified ? "đã kiểm chứng" : "chưa kiểm chứng"}
        </p>
      </section>
    </div>
  );
}

export default async function ListeningLessonPage({ params }: PageProps<"/nghe/[lesson]">) {
  const { lesson } = await params;

  return (
    <div className="py-8 md:py-10">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <Link
          href="/nghe"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Luyện nghe
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Bài nghe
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
