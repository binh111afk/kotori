import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { DisplayNameForm } from "@/components/auth/forms";
import { GoalSetting } from "@/components/auth/goal-setting";

export const metadata: Metadata = { title: "Hồ sơ" };

async function ProfileContent() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, xp, daily_goal_xp, streak_count")
    .eq("id", user.id)
    .single();

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[320px_1fr]">
      <div className="washi-paper rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-primary/20 bg-primary-soft font-display text-xl font-bold text-primary-text">
            {(profile?.display_name || user.email || "?").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate font-bold text-foreground">
              {profile?.display_name || "Bạn ơi"}
            </p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border/70 pt-4 text-center">
          <div className="rounded-xl bg-background p-3">
            <p className="font-display text-xl font-bold text-primary-text tabular-nums">
              {profile?.xp ?? 0}
            </p>
            <p className="text-[11px] font-semibold text-muted">Tổng XP</p>
          </div>
          <div className="rounded-xl bg-background p-3">
            <p className="font-display text-xl font-bold text-butter tabular-nums">
              {profile?.streak_count ?? 0}
            </p>
            <p className="text-[11px] font-semibold text-muted">Ngày liên tục</p>
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-muted">
          Xem biểu đồ và huy hiệu chi tiết tại{" "}
          <Link
            href="/thong-ke"
            className="font-semibold text-primary-text underline decoration-dotted underline-offset-4"
          >
            Thống kê
          </Link>
          .
        </p>
      </div>

      <div className="space-y-5">
        <div className="washi-paper rounded-2xl p-6">
          <h2 className="mb-4 text-base font-bold">Thông tin hiển thị</h2>
          <DisplayNameForm current={profile?.display_name ?? ""} />
        </div>

        <div className="washi-paper rounded-2xl p-6">
          <GoalSetting current={profile?.daily_goal_xp ?? 30} />
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 border-b border-border pb-5">
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Hồ sơ của bạn
          </h1>
        </div>
        <Suspense
          fallback={
            <div aria-hidden className="h-64 w-full animate-pulse rounded-2xl bg-surface-2" />
          }
        >
          <ProfileContent />
        </Suspense>
      </div>
    </div>
  );
}
