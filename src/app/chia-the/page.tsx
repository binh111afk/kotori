import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ConjugationDrill } from "@/components/study/conjugation-drill";

export const metadata: Metadata = { title: "Luyện chia thể động từ" };

export default function ConjugationPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="mb-6 border-b border-border pb-5">
        <Link
          href="/hoc"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-primary-text"
        >
          <ArrowLeft size={16} weight="duotone" />
          Trang học
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Luyện chia thể động từ
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Rèn phản xạ chia thể ます, て, ない, た (N5) và khả năng, bị động (N4)
          với giải thích quy tắc tiếng Việt ngay sau mỗi câu.
        </p>
      </div>
      <ConjugationDrill />
    </div>
  );
}
