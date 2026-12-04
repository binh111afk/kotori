import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getAuthUser } from "@/lib/supabase/server";
import { SpeakButton } from "@/components/study/speak-button";
import { ButtonLink } from "@/components/ui/button";
import kana from "@/content/kana.json";

export const metadata: Metadata = { title: "Sổ từ hay sai" };

async function Mistakes() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  const sb = await createClient();
  const { data: cards, error } = await sb.from("srs_cards").select("id,item_type,item_id,lapses")
    .eq("user_id", user.id).gte("lapses", 2).order("lapses", { ascending: false }).limit(100);
  if (error) return <p role="alert" className="text-sm text-danger-text">Chưa tải được sổ từ. Bạn thử tải lại trang nhé.</p>;
  if (!cards?.length) return <div className="washi-paper rounded-2xl p-5 sm:p-6">
    <h2 className="text-lg font-bold">Chưa có từ sai nhiều lần</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted">Từ, Kana và Kanji bạn trả lời sai từ 2 lần sẽ xuất hiện ở đây.</p>
    <ButtonLink href="/hoc" className="mt-5">Tiếp tục học</ButtonLink>
  </div>;
  const vocabIds = cards.filter((c) => c.item_type === "vocab").map((c) => c.item_id);
  const kanjiIds = cards.filter((c) => c.item_type === "kanji").map((c) => c.item_id);
  const [vocabResult, kanjiResult] = await Promise.all([
    vocabIds.length ? sb.from("vocab").select("id,kana,kanji,meaning_vi,unit_id").in("id", vocabIds) : Promise.resolve({ data: [], error: null }),
    kanjiIds.length ? sb.from("kanji").select("id,char,meaning_vi").in("id", kanjiIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (vocabResult.error || kanjiResult.error) return <p role="alert" className="text-sm text-danger-text">Chưa tải được nội dung từ. Bạn thử tải lại trang nhé.</p>;
  const words = new Map((vocabResult.data ?? []).map((v) => [v.id, v]));
  const kanjis = new Map((kanjiResult.data ?? []).map((v) => [v.id, v]));
  return <div className="washi-paper rounded-2xl p-4 sm:p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted">{cards.length} mục · Xếp theo số lần sai{cards.length === 100 ? " · Tối đa 100 mục" : ""}</p>
      <ButtonLink href="/on-tap" size="sm">Ôn thẻ đến hạn</ButtonLink>
    </div>
    <ul className="divide-y divide-border">
      {cards.map((card) => {
        const word = words.get(card.item_id);
        const character = kanjis.get(card.item_id);
        const syllable = kana.items.find((k) => k.char === card.item_id);
        const primary = card.item_type === "kana" ? syllable?.char : card.item_type === "kanji" ? character?.char : word?.kanji || word?.kana;
        const meaning = card.item_type === "kana" ? syllable?.romaji : card.item_type === "kanji" ? character?.meaning_vi : word?.meaning_vi;
        const href = card.item_type === "kana" && syllable ? `/hoc/${syllable.unit_id}` : card.item_type === "kanji" ? "/kanji" : word ? `/hoc/${word.unit_id}` : "/hoc";
        return <li key={card.id} className="flex items-center gap-3 py-4">
          <div className="min-w-0 flex-1">
            <Link href={href} className="font-jp text-xl font-bold text-primary-text underline decoration-dotted underline-offset-4">{primary ?? "Nội dung không còn trong kho"}</Link>
            {word?.kanji && <p className="mt-1 font-jp text-sm text-muted">{word.kana}</p>}
            <p className="mt-1 text-sm leading-relaxed">{meaning ?? "Mở trang học để xem lại."}</p>
            <p className="mt-1 text-xs text-muted tabular-nums">Sai {card.lapses} lần</p>
          </div>
          {primary && <SpeakButton text={word?.kana ?? primary} />}
        </li>;
      })}
    </ul>
  </div>;
}

export default function MistakesPage() {
  return <div className="kotori-container py-8 md:py-10"><div className="mx-auto max-w-3xl">
    <Link href="/hoc" className="inline-flex min-h-10 items-center text-sm font-semibold text-muted">← Trang học</Link>
    <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Sổ từ hay sai</h1>
    <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">Nhìn lại những mục đã sai từ 2 lần trong bài luyện, trò chơi hoặc ôn tập.</p>
    <Suspense fallback={<div aria-label="Đang tải sổ từ" className="washi-shimmer h-64 rounded-2xl" />}><Mistakes /></Suspense>
  </div></div>;
}
