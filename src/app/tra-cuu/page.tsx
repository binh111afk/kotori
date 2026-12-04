import type { Metadata } from "next";
import { DictionarySearch } from "@/components/study/dictionary-search";

export const metadata: Metadata = { title: "Tra cứu từ điển" };

export default function DictionaryPage() {
  return (
    <div className="kotori-container py-8 md:py-10">
      <div className="mb-6 border-b border-border pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Tra cứu nhanh
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Tìm kiếm tức thì trong kho từ vựng N5–N4, 100 chữ Kanji N5 và các điểm
          ngữ pháp cốt lõi. Bấm biểu tượng đánh dấu để lưu từ hay quên.
        </p>
      </div>
      <DictionarySearch />
    </div>
  );
}
