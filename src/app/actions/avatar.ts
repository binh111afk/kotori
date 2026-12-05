"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateAvatar(form: FormData): Promise<{ error?: string; success?: boolean }> {
  const file = form.get("avatar");
  const remove = form.get("remove") === "true";
  if (!remove && (!(file instanceof File) || file.size === 0 || file.size > 2 * 1024 * 1024 || file.type !== "image/webp")) return { error: "Chọn ảnh hợp lệ, tối đa 2 MB sau khi xử lý." };
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Đăng nhập lại để đổi ảnh nhé." };
  const { data: profile, error: readError } = await sb.from("profiles").select("avatar_path").eq("id", user.id).single();
  if (readError) return { error: "Chưa đọc được hồ sơ. Thử lại nhé." };
  let path: string | null = null;
  if (!remove && file instanceof File) {
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WEBP") return { error: "Tệp ảnh không hợp lệ." };
    path = `${user.id}/${randomUUID()}.webp`;
    const { error } = await sb.storage.from("avatars").upload(path, bytes, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (error) return { error: "Chưa tải được ảnh. Thử lại nhé." };
  }
  const { error } = await sb.from("profiles").update({ avatar_path: path }).eq("id", user.id);
  if (error) {
    if (path) await sb.storage.from("avatars").remove([path]);
    return { error: "Chưa lưu được ảnh đại diện." };
  }
  if (profile?.avatar_path?.startsWith(`${user.id}/`)) await sb.storage.from("avatars").remove([profile.avatar_path]);
  revalidatePath("/", "layout");
  return { success: true };
}
