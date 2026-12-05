import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, FireSimple, Sparkle } from "@phosphor-icons/react/dist/ssr";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { DisplayNameForm } from "@/components/auth/forms";
import { AvatarEditor } from "@/components/auth/avatar-editor";
import { avatarUrl } from "@/lib/avatar";

export const metadata: Metadata = { title: "Hồ sơ" };

async function ProfileContent() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, xp, streak_count, avatar_path")
    .eq("id", user.id)
    .single();

  return (
    <div className="washi-paper rounded-3xl p-5 sm:p-7">
      <AvatarEditor src={avatarUrl(profile?.avatar_path)} name={profile?.display_name || "Bạn ơi"} email={user.email} />
      <div className="mt-6 border-t border-border/70 pt-6">
        <DisplayNameForm current={profile?.display_name ?? ""} />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-border/70 pt-5 text-xs text-muted">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-1.5"><Sparkle size={15} weight="duotone" className="text-primary-text" /><span><strong className="font-semibold text-foreground tabular-nums">{profile?.xp ?? 0}</strong> XP</span></span>
          <span className="inline-flex items-center gap-1.5"><FireSimple size={15} weight="duotone" className="text-butter" /><span><strong className="font-semibold text-foreground tabular-nums">{profile?.streak_count ?? 0}</strong> ngày liên tục</span></span>
        </div>
        <Link href="/thong-ke" className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-primary-text hover:underline">Xem thành tích<ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="kotori-container py-8 md:py-12">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl">Hồ sơ của bạn</h1>
        <Suspense fallback={<div aria-hidden className="h-80 w-full animate-pulse rounded-3xl bg-surface-2" />}>
          <ProfileContent />
        </Suspense>
      </div>
    </div>
  );
}
