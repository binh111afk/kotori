import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { KanjiItem } from "@/components/study/kanji-library";
import type { ExerciseData } from "@/components/study/exercise-runner";

function createPublicClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

export const getCachedKanji = unstable_cache(
  async (): Promise<KanjiItem[]> => {
    const sb = createPublicClient();
    const { data: rows } = await sb
      .from("kanji")
      .select("id,char,meaning_vi,on_reading,kun_reading,stroke_count,examples")
      .order("order_index");
    return ((rows ?? []) as KanjiItem[]).map((k) => ({
      ...k,
      examples: (k.examples ?? []) as KanjiItem["examples"],
    }));
  },
  ["kanji-n5-list"],
  { revalidate: 3600 },
);

export const getCachedReadingLessons = unstable_cache(
  async (): Promise<{ id: string; title: string; topic: string }[]> => {
    const sb = createPublicClient();
    const { data } = (await sb
      .from("reading_lessons")
      .select("id,title,topic")
      .order("order_index")) as unknown as {
      data: { id: string; title: string; topic: string }[] | null;
    };
    return data ?? [];
  },
  ["reading-lessons-list"],
  { revalidate: 3600 },
);

export const getCachedListeningLessons = unstable_cache(
  async (): Promise<{ id: string; title: string; topic: string; verified: boolean | null }[]> => {
    const sb = createPublicClient();
    const { data } = await sb
      .from("listening_lessons")
      .select("id,title,topic,verified")
      .order("order_index");
    return data ?? [];
  },
  ["listening-lessons-list"],
  { revalidate: 3600 },
);

export const getCachedVocabDictRows = unstable_cache(
  async (): Promise<{ kana: string; kanji: string | null; romaji: string; meaning_vi: string }[]> => {
    const sb = createPublicClient();
    const { data } = await sb
      .from("vocab")
      .select("kana,kanji,romaji,meaning_vi")
      .order("order_index");
    return (data ?? []) as { kana: string; kanji: string | null; romaji: string; meaning_vi: string }[];
  },
  ["vocab-dict-rows"],
  { revalidate: 3600 },
);

export const getCachedReadingLessonDetail = unstable_cache(
  async (lessonId: string) => {
    const sb = createPublicClient();
    const [lessonRes, exercisesRes] = (await Promise.all([
      sb.from("reading_lessons").select("*").eq("id", lessonId).single(),
      sb
        .from("exercises")
        .select("id,type,payload,explanation_vi,item_ref")
        .eq("unit_id", lessonId)
        .order("order_index"),
    ])) as unknown as [
      { data: Record<string, unknown> | null },
      { data: ExerciseData[] | null },
    ];
    return {
      lesson: lessonRes.data,
      exercises: exercisesRes.data ?? [],
    };
  },
  ["reading-lesson-detail"],
  { revalidate: 3600 },
);

export const getCachedListeningLessonDetail = unstable_cache(
  async (lessonId: string) => {
    const sb = createPublicClient();
    const [lessonRes, exercisesRes] = await Promise.all([
      sb.from("listening_lessons").select("*").eq("id", lessonId).single(),
      sb
        .from("exercises")
        .select("id,type,payload,explanation_vi,item_ref")
        .eq("unit_id", lessonId)
        .order("order_index"),
    ]);
    return {
      lesson: lessonRes.data,
      exercises: (exercisesRes.data ?? []) as ExerciseData[],
    };
  },
  ["listening-lesson-detail"],
  { revalidate: 3600 },
);
