import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAuthUser } from "@/lib/supabase/server";
import {
  Balloon,
  Brain,
  Cards,
  CaretRight,
  Ear,
  HandTap,
  Lightning,
  PencilSimpleLine,
  PuzzlePiece,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Chơi" };

const games = [
  {
    slug: "noi-tu",
    name: "Nối từ",
    tag: "Phản xạ",
    desc: "Nối tiếng Nhật với nghĩa tiếng Việt — sai bớt điểm, nhanh tay nhiều điểm.",
    icon: PuzzlePiece,
    tint: "bg-primary-soft text-primary-text",
  },
  {
    slug: "lat-the",
    name: "Lật thẻ ghi nhớ",
    tag: "Ghi nhớ",
    desc: "16 thẻ úp — tìm đủ 8 cặp. Ít lần lật sai hơn, nhiều XP hơn.",
    icon: Cards,
    tint: "bg-secondary-soft text-secondary-text",
  },
  {
    slug: "go-nhanh",
    name: "Gõ nhanh",
    tag: "Tốc độ",
    desc: "Từ rơi từ trên xuống — gõ romaji trước khi chạm đáy. 3 mạng, combo nhân điểm.",
    icon: HandTap,
    tint: "bg-mint-soft text-mint",
  },
  {
    slug: "quiz-toc-do",
    name: "Quiz tốc độ",
    tag: "Phản xạ",
    desc: "6 giây mỗi câu, combo nhân điểm tới ×5. Kịp suy nghĩ là thua đâu.",
    icon: Lightning,
    tint: "bg-butter-soft text-butter",
  },
  {
    slug: "bong-bong",
    name: "Bong bóng",
    tag: "Nhanh mắt",
    desc: "Bong bóng bay lên — bấm đúng bong bóng chứa nghĩa tiếng Việt.",
    icon: Balloon,
    tint: "bg-primary-soft text-primary-text",
  },
  {
    slug: "nghe-chon",
    name: "Nghe & Chọn",
    tag: "Luyện tai",
    desc: "Nghe phát âm rồi chọn đúng chữ kana — luyện tai và phản xạ.",
    icon: Ear,
    tint: "bg-secondary-soft text-secondary-text",
  },
  {
    slug: "xep-cau",
    name: "Xếp câu",
    tag: "Ngữ pháp",
    desc: "Sắp xếp các từ thành câu đúng — luyện ngữ pháp qua trò chơi.",
    icon: PencilSimpleLine,
    tint: "bg-mint-soft text-mint",
  },
  {
    slug: "tri-nho",
    name: "Trí nhớ chuỗi",
    tag: "Ghi nhớ",
    desc: "Chữ kana hiện lên từng cái — nhớ thứ tự rồi bấm lại. Mỗi vòng dài hơn!",
    icon: Brain,
    tint: "bg-butter-soft text-butter",
  },
];

export default function GameLobbyPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="border-b border-border pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Sảnh game
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Chơi mà học — mọi từ sai trong game sẽ tự động vào hàng ôn tập SRS của
          bạn, và điểm số vẫn cộng XP qua hệ thống phía server.
        </p>
      </div>

      <Suspense
        fallback={
          <div aria-hidden className="washi-shimmer mt-6 h-96 rounded-2xl" />
        }
      >
        <GameCards />
      </Suspense>
    </div>
  );
}

async function GameCards() {
  const user = await getAuthUser();
  if (!user) redirect("/dang-nhap");

  return (
    <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {games.map((g) => (
        <Link
          key={g.slug}
          href={`/choi/${g.slug}`}
          className="washi-paper card-interactive group flex flex-col justify-between gap-4 rounded-2xl p-5 hover:border-primary/40"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-grid size-10 place-items-center rounded-xl transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110 ${g.tint}`}
              >
                <g.icon size={20} weight="duotone" />
              </span>
              <span className="text-xs font-medium text-muted">{g.tag}</span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground transition-colors group-hover:text-primary-text">
                {g.name}
              </h2>
              <CaretRight
                size={15}
                weight="bold"
                className="shrink-0 text-muted/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary-text"
              />
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted">{g.desc}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
