"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { getCachedReadingLessonDetail, getCachedVocabDictRows, getCachedKanji } from "@/lib/study/cached-content";
import { buildDict, readingContextAtOffset, tokenizeReading } from "@/lib/study/reading-dict";

const sourceSchema = z.object({ userId: z.uuid(), lesson: z.string().min(1).max(100), passage: z.number().int().min(0).max(100), paragraph: z.number().int().min(0).max(500), offset: z.number().int().min(0).max(10000) });
export async function saveReadingWord(input: unknown) {
  const parsed = sourceSchema.safeParse(input);
  const user = await getAuthUser();
  if (!user || !parsed.success || user.id !== parsed.data.userId) return { error: "Tài khoản đã thay đổi. Tải lại trang để lưu đúng tài khoản nhé." };
  try {
    const [{ lesson }, vocab, kanji] = await Promise.all([getCachedReadingLessonDetail(parsed.data.lesson), getCachedVocabDictRows(), getCachedKanji()]);
    if (!lesson) return { error: "Không tìm thấy bài đọc." };
    const content = lesson as { title: string; vocabulary: { jp: string; r?: string; vi: string }[]; passages: { paragraphs: { segments: { t: string; r?: string }[] }[] }[] };
    const paragraph = content.passages?.[parsed.data.passage]?.paragraphs?.[parsed.data.paragraph];
    if (!paragraph) return { error: "Từ này không còn trong bài đọc. Tải lại trang nhé." };
    const dictionary = buildDict(content.vocabulary ?? [], vocab, kanji);
    const token = tokenizeReading(paragraph.segments, Object.fromEntries(dictionary)).find((token) => token.offset === parsed.data.offset);
    const entry = token?.entry;
    if (!entry?.meaning) return { error: "Từ này chưa có nghĩa để tạo thẻ ôn tập." };
    const sb = await createClient();
    const { data, error } = await sb.rpc("save_reading_word", { p_jp: entry.jp, p_reading: entry.reading, p_meaning: entry.meaning, p_context: readingContextAtOffset(paragraph.segments, parsed.data.offset), p_lesson_id: parsed.data.lesson, p_lesson_title: content.title });
    if (error) return { error: "Chưa lưu được từ. Thử lại nhé." };
    revalidatePath("/tu-da-luu");
    revalidatePath("/on-tap");
    return { id: data, jp: entry.jp, userId: user.id };
  } catch { return { error: "Chưa lưu được từ. Thử lại nhé." }; }
}

export async function removeReadingWord(id: string) {
  if (!z.uuid().safeParse(id).success) return { error: "Từ chưa hợp lệ." };
  const user = await getAuthUser();
  if (!user) return { error: "Đăng nhập lại để cập nhật từ đã lưu." };
  const sb = await createClient();
  const { data, error } = await sb.rpc("remove_reading_word", { p_id: id });
  if (error || !data) return { error: "Chưa xóa được từ. Tải lại trang để thử lại." };
  revalidatePath("/tu-da-luu");
  revalidatePath("/on-tap");
  return { ok: true };
}
