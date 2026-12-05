import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/supabase/server";
import { SpeakButton } from "@/components/study/speak-button";
import { ButtonLink } from "@/components/ui/button";
import { loadMistakeItems } from "@/lib/study/mistakes-loader";
import { MistakesPractice } from "@/components/study/mistakes-practice";

export const metadata: Metadata = { title: "Sổ từ hay sai" };

async function Mistakes() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");
  let items;
  try { items = await loadMistakeItems(user.id); }
  catch { return <p role="alert" className="text-sm text-danger-text">Chưa tải được sổ từ. Bạn thử tải lại trang nhé.</p>; }
  if (!items.length) return <div className="washi-paper rounded-2xl p-5"><h2 className="text-lg font-bold">Chưa có từ sai nhiều lần</h2><p className="mt-2 text-sm text-muted">Từ, Kana và Kanji sai từ 2 lần sẽ xuất hiện ở đây.</p><ButtonLink href="/hoc" className="mt-5">Tiếp tục học</ButtonLink></div>;
  return <><MistakesPractice key={user.id} items={items} /><div className="washi-paper rounded-2xl p-4 sm:p-5">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted">{items.length} mục · Xếp theo số lần sai</p><ButtonLink href="/on-tap" size="sm">Ôn thẻ đến hạn</ButtonLink></div>
    <ul className="divide-y divide-border">{items.map((item) => <li key={item.id} className="flex items-center gap-3 py-4"><div className="min-w-0 flex-1"><Link href={item.href} className="font-jp text-xl font-bold text-primary-text underline decoration-dotted underline-offset-4">{item.jp}</Link><p className="mt-1 text-sm">{item.meaning}</p><p className="mt-1 text-xs text-muted">Sai {item.lapses} lần{item.practiced ? " · Đã trả lời đúng khi luyện lại" : " · Cần luyện lại"}</p></div><SpeakButton text={item.itemType === "vocab" ? item.reading || item.jp : item.jp} /></li>)}</ul>
  </div></>;
}

export default function MistakesPage() {
  return <div className="kotori-container py-8 md:py-10"><div className="mx-auto max-w-3xl">
    <Link href="/hoc" className="inline-flex min-h-10 items-center text-sm font-semibold text-muted">← Trang học</Link>
    <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Sổ từ hay sai</h1>
    <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">Nhìn lại những mục đã sai từ 2 lần trong bài luyện, trò chơi hoặc ôn tập.</p>
    <Suspense fallback={<div aria-label="Đang tải sổ từ" className="washi-shimmer h-64 rounded-2xl" />}><Mistakes /></Suspense>
  </div></div>;
}
