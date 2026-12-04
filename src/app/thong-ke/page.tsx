import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/supabase/server";
import { loadStats } from "@/lib/study/stats-loader";
import { levelProgress } from "@/lib/study/level";
import { evaluateBadges } from "@/lib/study/badges";
import { GoalRing, StreakFlame } from "@/components/study/progress-widgets";
import { FadeIn } from "@/components/motion/fade-in";
import { AnimatedBar, AnimatedChartBars } from "@/components/motion/primitives";
import {
  Books,
  Brain,
  Medal,
  Sparkle,
  Target,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Thống kê" };

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`washi-paper rounded-2xl p-5 sm:p-6 ${className ?? ""}`}>
      {children}
    </div>
  );
}

async function StatsContent() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  const loaded = await loadStats();
  if (!loaded) return null;
  const { stats, profile, week } = loaded;
  const lp = levelProgress(stats.xp);
  const allBadges = evaluateBadges(stats);
  const accuracy =
    stats.totalQuestions > 0 ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100) : null;
  const maxXp = Math.max(...week.map((w) => w.xp), 10);

  return (
    <div className="space-y-8">
      {/* Bento hàng trên: Tổng quan cấp độ + Biểu đồ 7 ngày */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="flex items-center gap-4">
            <GoalRing todayXp={loaded.todayXp} goal={profile.daily_goal_xp} size={96} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-muted">Cấp độ &amp; XP</p>
              <p className="mt-0.5 font-display text-xl font-bold tabular-nums">
                Cấp {lp.level} · {stats.xp} XP
              </p>
              <AnimatedBar percent={lp.ratio * 100} className="mt-2 h-2 w-full" />
              <p className="mt-1.5 text-xs text-muted tabular-nums">
                {lp.nextLevelXp - stats.xp} XP nữa lên cấp {lp.level + 1}
              </p>
            </div>
          </div>

          <div className="border-t border-border/70 pt-4">
            <StreakFlame
              streak={stats.streak}
              activeToday={profile.last_study_date === week[6]?.date}
              freezes={profile.streak_freezes}
              size="lg"
            />
          </div>
        </Card>

        <FadeIn className="lg:col-span-7">
          <Card className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-foreground">XP 7 ngày qua</h2>
              <span className="text-xs font-semibold text-muted tabular-nums">
                Cao nhất: {maxXp} XP
              </span>
            </div>
            <AnimatedChartBars week={week} maxXp={maxXp} />
          </Card>
        </FadeIn>
      </div>

      {/* 4 KPI Cards */}
      <FadeIn className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <Target size={16} weight="duotone" className="text-primary-text" /> Độ chính xác
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums">
            {accuracy === null ? "—" : `${accuracy}%`}
          </p>
          <p className="mt-1 text-xs text-muted tabular-nums">
            {stats.totalCorrect}/{stats.totalQuestions} câu đúng (7 ngày qua)
          </p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <Brain size={16} weight="duotone" className="text-secondary-text" /> Từ đã thuộc
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums">
            {loaded.masteredCards}
          </p>
          <p className="mt-1 text-xs text-muted tabular-nums">
            trên {loaded.totalCards} thẻ đang ôn · ≥1 ngày
          </p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <Books size={16} weight="duotone" className="text-mint" /> Buổi đã học
          </p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums">
            {stats.totalSessions}
          </p>
          <p className="mt-1 text-xs text-muted tabular-nums">
            {stats.reviewCardsDone} lượt ôn thẻ SRS
          </p>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
            <Sparkle size={16} weight="duotone" className="text-butter" /> Buổi hoàn hảo
          </p>
          <p className="mt-2 font-display text-3xl font-bold">
            {stats.perfectSession ? "Có" : "Chưa"}
          </p>
          <p className="mt-1 text-xs text-muted">một buổi ≥10 câu đúng trọn vẹn</p>
        </Card>
      </FadeIn>

      {/* Huy hiệu */}
      <FadeIn>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-tight">
          <Medal size={20} weight="duotone" className="text-butter" /> Huy hiệu thành tích
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {allBadges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-5 shadow-soft transition-colors ${
                b.earned
                  ? "border-butter/40 bg-butter-soft/55"
                  : "border-border bg-surface opacity-80"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-foreground">{b.name}</p>
                {b.earned && <Trophy size={18} weight="duotone" className="shrink-0 text-butter" />}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{b.description}</p>
              <AnimatedBar
                percent={Math.min(100, Math.round((b.current / b.target) * 100))}
                className="mt-3.5 h-1.5"
                barClassName={b.earned ? "bg-butter-vivid" : "bg-primary"}
              />
              <p className="mt-1.5 text-[11px] font-semibold text-muted tabular-nums">
                {Math.min(b.current, b.target)} / {b.target}
              </p>
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}

export default function StatsPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="mb-6 border-b border-border pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Thống kê của bạn
        </h1>
        <p className="mt-1 text-sm text-muted">
          Tiến độ được tính theo ngày học ở múi giờ Việt Nam.
        </p>
      </div>
      <Suspense
        fallback={
          <div aria-hidden className="washi-shimmer h-96 rounded-2xl" />
        }
      >
        <StatsContent />
      </Suspense>
    </div>
  );
}
