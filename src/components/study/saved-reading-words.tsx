"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { BookmarkSimple, Trash, ArrowRight } from "@phosphor-icons/react";
import { removeReadingWord } from "@/app/actions/reading-words";
import { SpeakButton } from "./speak-button";
import type { Tables } from "@/lib/supabase/database.types";
import { setReadingWordSaved } from "@/lib/study/reading-word-store";

export function SavedReadingWords({ initial }: { initial: Tables<"reading_words">[] }) {
  const [removed, setRemoved] = useState<string[]>([]);
  const words = initial.filter((word) => !removed.includes(word.id));
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  function remove(id: string) {
    setError("");
    startTransition(async () => {
      const result = await removeReadingWord(id);
      if (result.error) { setError(result.error); return; }
      const word = words.find((word) => word.id === id);
      setRemoved((ids) => [...ids, id]);
      if (word) setReadingWordSaved(word.user_id, word.jp, false);
    });
  }
  if (!words.length) return <div className="washi-paper rounded-2xl p-6 text-center"><BookmarkSimple size={36} className="mx-auto text-primary-text" /><h2 className="mt-3 font-bold">Gặp từ mới, lưu ngay trong bài đọc</h2><p className="mt-2 text-sm leading-relaxed text-muted">Bấm vào từ gạch chân rồi chọn “Lưu & ôn tập”. Kotori giữ cả câu gốc và thêm từ vào thẻ ôn.</p><Link href="/doc" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Chọn bài đọc<ArrowRight size={16} /></Link></div>;
  return <><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted">{words.length} từ · Đã có trong thẻ ôn tập</p><Link href="/on-tap?nguon=tu-da-luu" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">Ôn từ đã lưu<ArrowRight size={16} /></Link></div>{error && <p role="alert" className="mb-4 text-sm text-danger-text">{error}</p>}<div className="space-y-3">{words.map((word) => <article key={word.id} className="washi-paper rounded-2xl p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="break-words font-jp text-2xl font-bold">{word.jp}</h2>{word.reading && <p className="mt-1 font-jp text-sm text-muted">{word.reading}</p>}<p className="mt-2 text-sm">{word.meaning}</p></div><div className="flex shrink-0 items-center gap-1"><SpeakButton text={word.jp} /><button type="button" aria-label={`Bỏ lưu ${word.jp}`} disabled={pending} onClick={() => remove(word.id)} className="grid size-11 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger-text disabled:opacity-50"><Trash size={17} /></button></div></div><blockquote className="mt-4 rounded-xl bg-surface-2 px-4 py-3 font-jp text-sm leading-relaxed">{word.context}</blockquote><Link href={`/doc/${word.lesson_id}`} className="mt-3 inline-flex min-h-9 items-center text-xs font-semibold text-primary-text">Trong bài: {word.lesson_title} →</Link></article>)}</div></>;
}
