"use server";

import { createClient } from "@/lib/supabase/server";
import { learningStateSchema, mergeLearningState, parseLearningState } from "@/lib/study/learning-state";

export async function syncLearningState(input: unknown, expectedUserId: string) {
  const incoming = learningStateSchema.safeParse(input);
  if (!incoming.success) return { error: "Dữ liệu học chưa hợp lệ." };
  const sb = await createClient();
  const { data: { user }, error: authError } = await sb.auth.getUser();
  if (authError || !user) return { error: "Đăng nhập lại để đồng bộ tiến độ." };
  if (user.id !== expectedUserId) return { error: "Tài khoản đã thay đổi. Tải lại trang để đồng bộ đúng tài khoản." };
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: profile, error } = await sb.from("profiles").select("settings").eq("id", user.id).single();
    if (error || !profile) return { error: "Chưa đọc được tiến độ trên tài khoản." };
    const settings = profile.settings && typeof profile.settings === "object" && !Array.isArray(profile.settings) ? profile.settings : {};
    const remote = parseLearningState(settings.learning);
    const state = mergeLearningState(remote, incoming.data);
    // Compare-and-swap preserves other settings and retries concurrent device writes.
    const { data, error: updateError } = await sb.from("profiles")
      .update({ settings: { ...settings, learning: state } }).eq("id", user.id)
      .filter("settings", "eq", JSON.stringify(profile.settings)).select("id");
    if (updateError) return { error: "Chưa đồng bộ được. Tiến độ vẫn được giữ trên máy." };
    if (data?.length) return { state, userId: user.id };
  }
  return { error: "Tài khoản đang cập nhật ở thiết bị khác. Thử đồng bộ lại nhé." };
}
