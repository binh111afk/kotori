import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { getAuthUser } from "@/lib/supabase/server";
import { getCachedKanji } from "@/lib/study/cached-content";
import { KanjiLibrary } from "@/components/study/kanji-library";

export const metadata: Metadata = { title: "Kanji N5" };

async function KanjiContent() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  const items = await getCachedKanji();

  return <KanjiLibrary items={items} userId={user.id} />;
}

export default function KanjiPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="border-b border-border pb-6">
        <Link
          href="/hoc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Trang học
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Kanji N5 — 100 chữ
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Sắp theo số nét tăng dần. Mỗi chữ có hoạt hình thứ tự nét, âm on/kun và
          từ ghép có sẵn trong lộ trình.
        </p>
      </div>
      <div className="mt-6">
        <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-2xl bg-surface-2" />}>
          <KanjiContent />
        </Suspense>
      </div>
    </div>
  );
}
