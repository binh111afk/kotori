import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpen,
  ChartBar,
  Exam,
  Headphones,
  MagnifyingGlass,
  Medal,
  Swap,
  Translate,
} from "@phosphor-icons/react/dist/ssr";
import kanaData from "@/content/kana.json";
import vocabData from "@/content/vocab-n5.json";
import vocabN4Data from "@/content/vocab-n4.json";
import grammarN4Data from "@/content/grammar-n4.json";
import { loadStats } from "@/lib/study/stats-loader";
import { levelProgress } from "@/lib/study/level";
import { NextLessonRecommendation } from "@/components/study/next-lesson";
import { evaluateBadges } from "@/lib/study/badges";
import { StreakFlame } from "@/components/study/progress-widgets";
import { AnimatedBar } from "@/components/motion/primitives";
import {
  CurriculumBrowser,
  type UnitCardItem,
} from "@/components/study/curriculum-browser";

export const metadata: Metadata = { title: "Học" };

async function OverviewRail() {
  const loaded = await loadStats();
  if (!loaded) redirect("/dang-nhap");

  const { stats, profile, dueCards } = loaded;
  const lp = levelProgress(stats.xp);
  const earnedBadges = loaded.achievements ? evaluateBadges(loaded.achievements).filter((b) => b.earned) : [];

  return (
    <div className="space-y-4">
      {/* Thẻ Ôn tập hôm nay — gọn gàng, sạch sẽ */}
      <Link
        href="/on-tap"
        className="washi-paper card-interactive group flex flex-col gap-4 rounded-2xl p-5 hover:border-primary/40"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted">Ôn tập hôm nay</p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tracking-tight text-foreground tabular-nums">
                {dueCards}
              </span>
              <span className="text-sm font-medium text-muted">thẻ đến hạn</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              Ôn trước lúc quên — vài phút thôi
            </p>
          </div>
          <Image
            src="/brand/kotori-mascot.svg"
            alt=""
            width={68}
            height={68}
            className="animate-float-soft shrink-0 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110"
          />
        </div>

        <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-colors group-hover:bg-primary-hover">
          Bắt đầu ôn tập
          <ArrowRight
            size={14}
            weight="bold"
            className="transition-transform duration-150 group-hover:translate-x-1"
          />
        </span>
      </Link>

      {/* Cấp độ & Streak */}
      <div className="washi-paper space-y-4 rounded-2xl p-5">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">Hành trình của bạn</p>
            <p className="mt-0.5 text-xs text-muted">
              Cấp {lp.level} · {stats.xp} XP tích lũy
            </p>
            <AnimatedBar percent={lp.ratio * 100} className="mt-2 h-1.5 w-full" />
            <p className="mt-1 text-[11px] font-medium text-muted tabular-nums">
              {lp.nextLevelXp - stats.xp} XP nữa lên cấp {lp.level + 1}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border/70 pt-4">
          <StreakFlame
            streak={stats.streak}
            activeToday={profile.last_study_date === loaded.week[6]?.date}
            freezes={profile.streak_freezes}
          />
          <Link
            href="/thong-ke"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary-text"
          >
            <ChartBar size={15} weight="duotone" />
            Thống kê
          </Link>
        </div>
      </div>

      {/* Kỹ năng bổ trợ */}
      <div className="grid grid-cols-3 gap-2.5">
        <Link
          href="/kanji"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-butter-soft text-butter transition-transform duration-200 group-hover:scale-110">
            <Translate size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Kanji N5
          </span>
        </Link>
        <Link
          href="/nghe"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-secondary-soft text-secondary-text transition-transform duration-200 group-hover:scale-110">
            <Headphones size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Luyện nghe
          </span>
        </Link>
        <Link
          href="/doc"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-primary-soft text-primary-text transition-transform duration-200 group-hover:scale-110">
            <BookOpen size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Đọc hiểu
          </span>
        </Link>
        <Link
          href="/tra-cuu"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-mint-soft text-mint transition-transform duration-200 group-hover:scale-110">
            <MagnifyingGlass size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Tra cứu
          </span>
        </Link>
        <Link
          href="/chia-the"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-secondary-soft text-secondary-text transition-transform duration-200 group-hover:scale-110">
            <Swap size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Chia thể
          </span>
        </Link>
        <Link
          href="/thi-thu"
          className="washi-paper card-interactive group flex flex-col items-center justify-center gap-1.5 rounded-2xl p-3.5 text-center hover:border-primary/40"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-butter-soft text-butter transition-transform duration-200 group-hover:scale-110">
            <Exam size={18} weight="duotone" />
          </span>
          <span className="text-xs font-bold text-foreground group-hover:text-primary-text">
            Thi thử N5
          </span>
        </Link>
      </div>

      {earnedBadges.length > 0 && (
        <Link
          href="/thong-ke"
          className="washi-paper card-interactive flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs hover:border-primary/40"
        >
          <span className="inline-flex items-center gap-2 font-semibold text-foreground">
            <Medal size={17} weight="duotone" className="text-butter" />
            {earnedBadges.length} huy hiệu
          </span>
          <span className="truncate text-muted">
            Mới nhất: {earnedBadges[earnedBadges.length - 1].name}
          </span>
        </Link>
      )}
    </div>
  );
}

const n4GrammarGlyphs: Record<string, string> = {
  "n4-u1": "能",
  "n4-u2": "ば",
  "n4-u3": "て",
  "n4-u4": "受",
  "n4-u5": "使",
  "n4-u6": "伝",
  "n4-u7": "並",
  "n4-u8": "総",
};

function pickWordGlyph(words: { unit_id: string; kanji: string | null; kana: string }[], unitId: string, fallback: string) {
  const first = words.find((w) => w.unit_id === unitId);
  if (!first) return fallback;
  if (first.kanji) return [...first.kanji][0] ?? fallback;
  return [...first.kana].slice(0, 2).join("");
}

export default function StudyDashboardPage() {
  const kanaUnits: UnitCardItem[] = Object.entries(kanaData.units)
    .map(([id, u]) => {
      const items = kanaData.items.filter((i) => i.unit_id === id);
      return {
        id,
        title: u.title,
        order: u.order,
        glyph: items[0]?.char ?? "総",
        count: items.length,
        countLabel: "chữ",
      };
    })
    .sort((a, b) => a.order - b.order)
    .map(({ id, title, glyph, count, countLabel }) => ({ id, title, glyph, count, countLabel }));

  const vocabUnits: UnitCardItem[] = [...vocabData.units]
    .sort((a, b) => a.order - b.order)
    .map((u) => ({
      id: u.id,
      title: u.title,
      description: u.description,
      glyph: pickWordGlyph(vocabData.words, u.id, "語"),
      count: vocabData.words.filter((w) => w.unit_id === u.id).length,
      countLabel: "từ",
    }));

  const n4GrammarUnits: UnitCardItem[] = [...grammarN4Data.units]
    .sort((a, b) => a.order - b.order)
    .map((u) => ({
      id: u.id,
      title: u.title.replace(/^N4 Ngữ pháp \d+ — /, ""),
      glyph: n4GrammarGlyphs[u.id] ?? "文",
      count: grammarN4Data.points.filter((p) => p.unit_id === u.id).length,
      countLabel: "điểm",
    }));

  const n4VocabUnits: UnitCardItem[] = vocabN4Data.units
    .map((u) => ({
      id: u.id,
      title: u.title.replace(/^N4 /, ""),
      description: u.description,
      glyph: pickWordGlyph(vocabN4Data.words, u.id, "詞"),
      count: vocabN4Data.words.filter((w) => w.unit_id === u.id).length,
      countLabel: "từ",
    }))
    .filter((u) => u.count > 0);

  return (
    <div className="kotori-container py-8 md:py-10">
      <Suspense fallback={<div className="washi-shimmer mb-6 h-36 rounded-2xl" />}><NextLessonRecommendation units={[
        ...kanaUnits.map((unit) => ({ id: unit.id, title: unit.title, level: "kana" as const })),
        ...vocabUnits.map((unit) => ({ id: unit.id, title: unit.title, level: "n5" as const })),
        ...n4GrammarUnits.map((unit) => ({ id: unit.id, title: unit.title, level: "n4" as const, grammar: true })),
        ...n4VocabUnits.map((unit) => ({ id: unit.id, title: unit.title, level: "n4" as const })),
      ]} /></Suspense>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[330px_1fr] 2xl:grid-cols-[370px_1fr]">
        <aside className="lg:sticky lg:top-24">
          <Suspense
            fallback={<div aria-hidden className="washi-shimmer h-80 rounded-2xl" />}
          >
            <OverviewRail />
          </Suspense>
        </aside>

        <div className="min-w-0">
          <CurriculumBrowser
            kanaUnits={kanaUnits}
            vocabUnits={vocabUnits}
            n4GrammarUnits={n4GrammarUnits}
            n4VocabUnits={n4VocabUnits}
          />
        </div>
      </div>
    </div>
  );
}
