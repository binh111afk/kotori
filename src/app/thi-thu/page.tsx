import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { MockTestRunner } from "@/components/study/mock-test";

export const metadata: Metadata = { title: "Thi thử JLPT N5" };

export default function MockTestPage() {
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
          Thi thử JLPT N5
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Kiểm tra tổng hợp Từ vựng, Kanji, Ngữ pháp và Đọc hiểu với đồng hồ đếm
          ngược và chấm điểm chi tiết.
        </p>
      </div>
      <MockTestRunner />
    </div>
  );
}
