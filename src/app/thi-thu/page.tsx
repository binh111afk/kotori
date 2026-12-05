import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { MockTestRunner } from "@/components/study/mock-test";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import type { ExamSummary } from "@/lib/study/mock-exam";

export const metadata: Metadata = { title: "Thi thử JLPT N5" };

async function ExamWorkspace() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const sb = await createClient();
  const { data, error } = await sb.from("mock_exam_attempts").select("id,completed_at,elapsed_seconds,correct_count,total_count,sections").eq("user_id", user.id).order("completed_at", { ascending: false }).order("id", { ascending: false }).limit(21);
  return <MockTestRunner key={user.id} userId={user.id} initialHistory={(data ?? []).slice(0, 20) as unknown as ExamSummary[]} initialHasMore={(data?.length ?? 0) > 20} historyError={Boolean(error)} />;
}

export default function MockTestPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="mb-6 border-b border-border pb-5">
        <Link
          href="/hoc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Trang học
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Thi thử JLPT N5
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Kiểm tra tổng hợp Từ vựng, Kanji, Ngữ pháp và Đọc hiểu với đồng hồ đếm
          ngược và chấm điểm chi tiết.
        </p>
      </div>
      <Suspense fallback={<div className="washi-shimmer mx-auto h-80 max-w-4xl rounded-2xl" />}><ExamWorkspace /></Suspense>
    </div>
  );
}
