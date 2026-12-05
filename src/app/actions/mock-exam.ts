"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import type { ExamAttempt, ExamSummary } from "@/lib/study/mock-exam";

const submission = z.object({ userId: z.uuid(), id: z.uuid(), elapsed: z.number().int().min(0).max(900), answers: z.array(z.object({ id: z.string().max(160), selected: z.string().max(1000).nullable() })).length(18) });
export async function submitMockExam(input: unknown): Promise<{ attempt?: ExamAttempt; error?: string }> {
  const parsed = submission.safeParse(input);
  const user = await getAuthUser();
  if (!user || !parsed.success || user.id !== parsed.data.userId) return { error: "Tài khoản đã thay đổi hoặc dữ liệu chưa hợp lệ. Đăng nhập lại hoặc bắt đầu đề mới nhé." };
  try {
    const sb = await createClient();
    const { data, error } = await sb.rpc("submit_mock_exam", { p_id: parsed.data.id, p_elapsed: parsed.data.elapsed, p_answers: parsed.data.answers });
    if (error) return { error: "Chưa lưu được bài thi. Đáp án vẫn còn trên trang, bạn bấm nộp lại nhé." };
    revalidatePath("/hoc");
    revalidatePath("/thi-thu");
    return { attempt: data as unknown as ExamAttempt };
  } catch { return { error: "Chưa kết nối được để lưu bài thi. Đáp án vẫn được giữ, thử nộp lại nhé." }; }
}

export async function getMockExamAttempt(id: string): Promise<{ attempt?: ExamAttempt; error?: string }> {
  if (!z.uuid().safeParse(id).success) return { error: "Không tìm thấy lượt thi." };
  const user = await getAuthUser();
  if (!user) return { error: "Đăng nhập lại để xem lịch sử." };
  const sb = await createClient();
  const { data, error } = await sb.from("mock_exam_attempts").select("*").eq("id", id).eq("user_id", user.id).single();
  if (error || !data) return { error: "Chưa mở được kết quả này. Thử lại nhé." };
  return { attempt: data as unknown as ExamAttempt };
}

export async function getOlderMockExams(input: unknown): Promise<{ attempts?: ExamSummary[]; hasMore?: boolean; error?: string }> {
  const parsed = z.object({ userId: z.uuid(), id: z.uuid(), completedAt: z.iso.datetime({ offset: true }) }).safeParse(input);
  const user = await getAuthUser();
  if (!parsed.success || !user || parsed.data.userId !== user.id) return { error: "Tải lại trang để xem đúng lịch sử tài khoản nhé." };
  const sb = await createClient();
  const { id, completedAt } = parsed.data;
  const { data, error } = await sb.from("mock_exam_attempts").select("id,completed_at,elapsed_seconds,correct_count,total_count,sections")
    .eq("user_id", user.id).or(`completed_at.lt.${completedAt},and(completed_at.eq.${completedAt},id.lt.${id})`)
    .order("completed_at", { ascending: false }).order("id", { ascending: false }).limit(21);
  if (error) return { error: "Chưa tải được các lượt thi trước. Thử lại nhé." };
  return { attempts: (data ?? []).slice(0, 20) as unknown as ExamSummary[], hasMore: (data?.length ?? 0) > 20 };
}
