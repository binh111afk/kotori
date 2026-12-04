import Image from "next/image";

function ShimmerBar({ className }: { className: string }) {
  return <div aria-hidden className={`washi-shimmer rounded-xl ${className}`} />;
}

function LoadingChip() {
  return (
    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-muted shadow-soft">
      <Image
        src="/brand/kotori-icon.png"
        alt=""
        width={18}
        height={18}
        className="animate-float-soft rounded-md"
      />
      <span>Đang mở trang…</span>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[330px_1fr] 2xl:grid-cols-[370px_1fr]">
        <aside className="space-y-4">
          <div className="washi-paper space-y-4 rounded-2xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 space-y-2">
                <ShimmerBar className="h-3.5 w-24" />
                <ShimmerBar className="h-8 w-36" />
                <ShimmerBar className="h-3 w-44" />
              </div>
              <ShimmerBar className="size-16 rounded-2xl" />
            </div>
            <ShimmerBar className="h-9 w-full rounded-xl" />
          </div>
          <div className="washi-paper space-y-4 rounded-2xl p-5">
            <div className="flex items-center gap-4">
              <ShimmerBar className="size-20 rounded-full" />
              <div className="flex-1 space-y-2">
                <ShimmerBar className="h-4 w-28" />
                <ShimmerBar className="h-3 w-36" />
                <ShimmerBar className="h-2 w-full rounded-full" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <ShimmerBar className="h-20 rounded-2xl" />
            <ShimmerBar className="h-20 rounded-2xl" />
            <ShimmerBar className="h-20 rounded-2xl" />
          </div>
        </aside>

        <div className="space-y-6">
          <LoadingChip />
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <ShimmerBar className="h-8 w-44" />
              <ShimmerBar className="h-4 w-72" />
            </div>
            <ShimmerBar className="h-10 w-64 rounded-2xl" />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <ShimmerBar key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardsGridSkeleton() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <LoadingChip />
      <div className="space-y-2 border-b border-border pb-5">
        <ShimmerBar className="h-8 w-44" />
        <ShimmerBar className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <ShimmerBar key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function KanjiGridSkeleton() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <LoadingChip />
      <div className="space-y-2 border-b border-border pb-6">
        <ShimmerBar className="h-8 w-52" />
        <ShimmerBar className="h-4 w-96 max-w-full" />
      </div>
      <ShimmerBar className="mt-6 h-10 w-52 rounded-2xl" />
      <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-8 2xl:grid-cols-10">
        {Array.from({ length: 24 }).map((_, i) => (
          <ShimmerBar key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <LoadingChip />
      <div className="mb-6 space-y-2 border-b border-border pb-5">
        <ShimmerBar className="h-8 w-48" />
        <ShimmerBar className="h-4 w-72" />
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <ShimmerBar className="h-52 rounded-2xl lg:col-span-5" />
        <ShimmerBar className="h-52 rounded-2xl lg:col-span-7" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <ShimmerBar key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function StudyStageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <LoadingChip />
      <div className="space-y-2">
        <ShimmerBar className="h-8 w-56" />
        <ShimmerBar className="h-4 w-72" />
      </div>
      <ShimmerBar className="mt-5 h-10 w-60 rounded-2xl" />
      <ShimmerBar className="mx-auto mt-8 h-64 w-full max-w-xl rounded-2xl" />
    </div>
  );
}

export function GenericPageSkeleton() {
  return (
    <div className="kotori-container py-10">
      <LoadingChip />
      <div className="space-y-3">
        <ShimmerBar className="h-8 w-52" />
        <ShimmerBar className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ShimmerBar className="h-40 rounded-2xl" />
        <ShimmerBar className="h-40 rounded-2xl" />
        <ShimmerBar className="h-40 rounded-2xl" />
      </div>
    </div>
  );
}
