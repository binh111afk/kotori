import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { SavedReadingWords } from "@/components/study/saved-reading-words";

export const metadata: Metadata = { title: "Từ đã lưu từ bài đọc" };
async function Words() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const sb = await createClient();
  const { data, error } = await sb.from("reading_words").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(500);
  if (error) return <p role="alert" className="text-sm text-danger-text">Chưa tải được từ đã lưu. Tải lại trang để thử lại nhé.</p>;
  return <SavedReadingWords key={user.id} initial={data ?? []} />;
}
export default function SavedWordsPage() {
  return <div className="kotori-container py-8 md:py-10"><div className="mx-auto max-w-3xl"><Link href="/on-tap" className="inline-flex min-h-10 items-center text-sm font-semibold text-muted">← Ôn tập</Link><h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Từ đã lưu từ bài đọc</h1><p className="mt-2 mb-6 text-sm leading-relaxed text-muted">Giữ từ mới cùng câu gốc, ôn lại để nhớ cách dùng.</p><Suspense fallback={<div className="washi-shimmer h-72 rounded-2xl" />}><Words /></Suspense></div></div>;
}
