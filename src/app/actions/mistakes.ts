"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { loadMistakeItems } from "@/lib/study/mistakes-loader";

const answersSchema = z.array(z.object({ id: z.uuid(), selected: z.string().max(1000) })).min(1).max(10)
  .refine((answers) => new Set(answers.map((a) => a.id)).size === answers.length);

export async function saveMistakePractice(input: unknown) {
  const parsed = answersSchema.safeParse(input);
  const user = await getAuthUser();
  if (!user || !parsed.success) return { error: "Đăng nhập lại hoặc bắt đầu lượt luyện mới nhé." };
  try {
    const items = await loadMistakeItems(user.id, parsed.data.map((a) => a.id));
    if (items.length !== parsed.data.length) return { error: "Sổ từ đã thay đổi. Tải lại trang để luyện các mục hiện có." };
    const sb = await createClient();
    const results = parsed.data.map((answer) => ({ id: answer.id, correct: items.find((item) => item.id === answer.id)!.meaning === answer.selected }));
    const updates = await Promise.all(results.map((result) => sb.from("srs_cards")
      .update({ last_practice_correct: result.correct, last_practiced_at: new Date().toISOString() })
      .eq("id", result.id).eq("user_id", user.id).select("id")));
    if (updates.some((result) => result.error || result.data?.length !== 1)) return { error: "Chưa lưu được lượt luyện. Thử lưu lại nhé." };
    revalidatePath("/hoc");
    revalidatePath("/tu-hay-sai");
    return { correct: results.filter((result) => result.correct).length, total: results.length };
  } catch { return { error: "Chưa lưu được lượt luyện. Thử lưu lại nhé." }; }
}
