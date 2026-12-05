import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/supabase/server";
import { ReviewSession } from "@/components/study/review-session";
import Link from "next/link";

export const metadata: Metadata = { title: "Ôn tập hôm nay" };

async function ReviewContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const query = await searchParams;
  return <ReviewSession key={`${user.id}-${query.nguon === "tu-da-luu" ? "reading" : "all"}`} userId={user.id} source={query.nguon === "tu-da-luu" ? "reading_word" : undefined} />;
}

export default function ReviewPage({ searchParams }: PageProps<"/on-tap">) {
  return (
    <div className="py-6">
      <div className="mx-auto mb-2 flex w-full max-w-xl flex-wrap gap-2 px-4 sm:px-6"><Link href="/on-tap" className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold">Ôn theo lịch</Link><Link href="/tu-hay-sai" className="inline-flex min-h-11 items-center rounded-full border border-primary/20 bg-primary-soft px-4 py-2 text-sm font-semibold text-primary-text">Luyện từ hay sai</Link><Link href="/tu-da-luu" className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold">Từ đã lưu từ bài đọc →</Link></div>
      <Suspense fallback={<div aria-hidden className="mx-auto h-72 w-full max-w-md animate-pulse rounded-3xl bg-surface-2" />}>
        <ReviewContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
