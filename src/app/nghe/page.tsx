import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CaretRight, Headphones } from "@phosphor-icons/react/dist/ssr";
import { getAuthUser } from "@/lib/supabase/server";
import { getCachedListeningLessons } from "@/lib/study/cached-content";

export const metadata: Metadata = { title: "Luyện nghe" };

async function LessonList() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  const lessons = await getCachedListeningLessons();

  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {(lessons ?? []).map((l, i) => (
        <Link
          key={l.id}
          href={`/nghe/${l.id}`}
          className="washi-paper card-interactive group flex items-center gap-3.5 rounded-2xl p-4 hover:border-primary/40"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary-soft text-secondary-text transition-transform duration-200 group-hover:scale-110">
            <Headphones size={19} weight="duotone" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-[11px] font-bold text-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="truncate font-jp text-sm font-bold text-foreground group-hover:text-primary-text">
                {l.title}
              </p>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted">{l.topic}</p>
          </div>
          <CaretRight
            size={15}
            weight="bold"
            className="shrink-0 text-muted/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-text"
          />
        </Link>
      ))}
      {(lessons ?? []).length === 0 && (
        <p className="washi-paper col-span-full rounded-2xl p-8 text-center text-sm text-muted">
          Bài nghe đang được biên soạn — quay lại sau nhé.
        </p>
      )}
    </div>
  );
}

export default function ListeningLobbyPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="border-b border-border pb-5">
        <Link
          href="/hoc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Trang học
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Luyện nghe
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Mỗi bài: mẹo nghe → nghe hội thoại (chậm/thường) → bài tập → transcript +
          bản dịch. Nghe 2–3 lần trước khi bật transcript nhé.
        </p>
      </div>
      <Suspense
        fallback={
          <div aria-hidden className="washi-shimmer mt-6 h-64 rounded-2xl" />
        }
      >
        <LessonList />
      </Suspense>
    </div>
  );
}
