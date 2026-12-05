import Image from "next/image";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { DesktopNav, MobileBottomNav } from "@/components/layout/site-nav";
import { LearningSync } from "@/components/study/learning-sync";
import { AchievementNotifications } from "@/components/study/achievement-notifications";
import { Avatar } from "@/components/ui/avatar";
import { avatarUrl } from "@/lib/avatar";

export async function SiteHeader() {
  const user = await getAuthUser();

  let displayName = "";
  let avatarPath: string | null = null;
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("display_name,avatar_path")
      .eq("id", user.id)
      .single();
    displayName = data?.display_name ?? "";
    avatarPath = data?.avatar_path ?? null;
  }

  return (
    <>
      <LearningSync userId={user?.id ?? null} />
      {user && <AchievementNotifications key={user.id} userId={user.id} />}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="kotori-container flex h-16 items-center justify-between gap-2 sm:gap-4">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 sm:gap-2.5"
            aria-label="Kotori — về trang chủ"
          >
            <Image
              src="/brand/kotori-icon.png"
              alt=""
              width={36}
              height={36}
              className="size-8 rounded-xl border border-border/80 shadow-soft transition-transform duration-200 group-hover:scale-105 sm:size-9"
            />
            <span className="flex items-baseline gap-1.5">
              <span className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Kotori
              </span>
              <span className="hidden font-jp text-xs font-medium text-muted sm:inline">
                ことり
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {user && <DesktopNav />}
            <Link
              href="/tra-cuu"
              aria-label="Tra cứu từ điển"
              title="Tra cứu từ điển"
              className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-border-strong hover:bg-surface-2 sm:size-9"
            >
              <MagnifyingGlass size={17} weight="duotone" />
            </Link>
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  href="/ho-so"
                  className="grid size-9 place-items-center rounded-full border border-primary/20 bg-primary-soft text-sm font-bold text-primary-text transition-transform hover:scale-105"
                  title={displayName || "Hồ sơ"}
                  aria-label="Trang hồ sơ"
                >
                  <Avatar src={avatarUrl(avatarPath)} name={displayName || user.email || "?"} size={34} className="rounded-full border-0" />
                </Link>
                <span className="hidden sm:block">
                  <SignOutButton />
                </span>
              </>
            ) : (
              <>
                <ButtonLink
                  href="/dang-nhap"
                  variant="ghost"
                  size="sm"
                  className="whitespace-nowrap px-2 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
                >
                  Đăng nhập
                </ButtonLink>
                <ButtonLink
                  href="/dang-ky"
                  size="sm"
                  className="whitespace-nowrap px-2.5 py-1.5 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <span className="sm:hidden">Học ngay</span>
                  <span className="hidden sm:inline">Bắt đầu học</span>
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </header>
      {user && <MobileBottomNav />}
    </>
  );
}
