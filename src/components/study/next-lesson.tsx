import { createClient, getAuthUser } from "@/lib/supabase/server";
import { parseLearningState } from "@/lib/study/learning-state";
import { SECTION_META, weakestSection, type ExamSection } from "@/lib/study/mock-exam";
import type { LearningUnit } from "@/lib/study/recommendation";
import { NextLessonCard } from "./next-lesson-card";
import { loadMistakeItems } from "@/lib/study/mistakes-loader";

export async function NextLessonRecommendation({ units }: { units: LearningUnit[] }) {
  const user = await getAuthUser();
  if (!user) return null;
  const sb = await createClient();
  const [profile, weak, attempts] = await Promise.all([
    sb.from("profiles").select("settings").eq("id", user.id).single(),
    loadMistakeItems(user.id, undefined, true).catch(() => null),
    sb.from("mock_exam_attempts").select("completed_at,sections").eq("user_id", user.id).order("completed_at", { ascending: false }).limit(1),
  ]);
  const settings = profile.data?.settings;
  if (profile.error) return <p className="mb-6 rounded-xl border border-border p-4 text-sm text-muted">Chưa tải được gợi ý cá nhân. Bạn vẫn có thể chọn bài trong lộ trình bên dưới.</p>;
  const learning = settings && typeof settings === "object" && !Array.isArray(settings) ? settings.learning : null;
  const state = parseLearningState(learning);
  const recent = attempts.data?.[0];
  const weakest = recent ? weakestSection(recent.sections as unknown as ExamSection[]) : null;
  const exam = recent && weakest && weakest.correct / weakest.total < 0.7 ? {
    completedAt: recent.completed_at,
    href: SECTION_META[weakest.key].href,
    title: `Củng cố ${weakest.label.toLowerCase()}`,
    reason: `Trong lượt thi gần nhất, bạn đúng ${weakest.correct}/${weakest.total} câu ${weakest.label.toLowerCase()}. Ôn phần này trước rồi thử lại để thấy tiến bộ.`,
  } : null;
  return <NextLessonCard userId={user.id} initialState={{ ...state, bookmarks: {} }} units={units} signals={{ weakCount: weak?.length ?? 0, exam }} />;
}
