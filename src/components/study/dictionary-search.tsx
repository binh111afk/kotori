"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookmarkSimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import vocabN5 from "@/content/vocab-n5.json";
import vocabN4 from "@/content/vocab-n4.json";
import kanjiN5 from "@/content/kanji-n5.json";
import grammarN5 from "@/content/grammar-n5.json";
import grammarN4 from "@/content/grammar-n4.json";
import { AnimatedSegmentedControl } from "@/components/motion/primitives";
import { SpeakButton } from "@/components/study/speak-button";

type EntryKind = "vocab" | "kanji" | "grammar";
type FilterTab = "all" | EntryKind;

interface DictItem {
  id: string;
  kind: EntryKind;
  level: "N5" | "N4";
  primary: string;
  sub?: string;
  reading?: string;
  meaning: string;
  detail?: string;
  href: string;
  searchKey: string;
}

function normalizeText(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

const ALL_ITEMS: DictItem[] = (() => {
  const list: DictItem[] = [];

  for (const w of vocabN5.words) {
    list.push({
      id: `v-${w.id}`,
      kind: "vocab",
      level: "N5",
      primary: w.kanji || w.kana,
      sub: w.kanji ? w.kana : undefined,
      reading: w.romaji,
      meaning: w.meaning_vi,
      detail: w.example_jp ? `${w.example_jp} — ${w.example_vi ?? ""}` : undefined,
      href: `/hoc/${w.unit_id}`,
      searchKey: normalizeText(`${w.kana} ${w.kanji ?? ""} ${w.romaji} ${w.meaning_vi}`),
    });
  }

  for (const w of vocabN4.words) {
    list.push({
      id: `v4-${w.id}`,
      kind: "vocab",
      level: "N4",
      primary: w.kanji || w.kana,
      sub: w.kanji ? w.kana : undefined,
      reading: w.romaji,
      meaning: w.meaning_vi,
      detail: w.example_jp ? `${w.example_jp} — ${w.example_vi ?? ""}` : undefined,
      href: `/hoc/${w.unit_id}`,
      searchKey: normalizeText(`${w.kana} ${w.kanji ?? ""} ${w.romaji} ${w.meaning_vi}`),
    });
  }

  for (const k of kanjiN5.items) {
    list.push({
      id: `k-${k.id}`,
      kind: "kanji",
      level: "N5",
      primary: k.char,
      sub: [...k.on_reading, ...k.kun_reading].slice(0, 3).join(" · "),
      reading: `${k.stroke_count} nét`,
      meaning: k.meaning_vi,
      href: "/kanji",
      searchKey: normalizeText(
        `${k.char} ${k.meaning_vi} ${k.on_reading.join(" ")} ${k.kun_reading.join(" ")}`,
      ),
    });
  }

  for (const g of grammarN5.points) {
    list.push({
      id: `g5-${g.id}`,
      kind: "grammar",
      level: "N5",
      primary: g.title,
      sub: g.structure,
      meaning: g.explanation_vi,
      href: `/hoc/${g.unit_id}`,
      searchKey: normalizeText(`${g.title} ${g.structure} ${g.explanation_vi}`),
    });
  }

  for (const g of grammarN4.points) {
    list.push({
      id: `g4-${g.id}`,
      kind: "grammar",
      level: "N4",
      primary: g.title,
      sub: g.structure,
      meaning: g.explanation_vi,
      href: `/hoc/${g.unit_id}`,
      searchKey: normalizeText(`${g.title} ${g.structure} ${g.explanation_vi}`),
    });
  }

  return list;
})();

const BOOKMARK_KEY = "kotori-bookmarks";

export function DictionarySearch() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [onlySaved, setOnlySaved] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setBookmarks(parsed);
      }
    } catch {}
  }, []);

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return ALL_ITEMS.filter((item) => {
      if (tab !== "all" && item.kind !== tab) return false;
      if (onlySaved && !bookmarkSet.has(item.id)) return false;
      if (!q) return true;
      return item.searchKey.includes(q);
    });
  }, [query, tab, onlySaved, bookmarkSet]);

  const shown = filtered.slice(0, 60);

  const kindBadge: Record<EntryKind, { label: string; cls: string }> = {
    vocab: { label: "Từ vựng", cls: "bg-secondary-soft text-secondary-text" },
    kanji: { label: "Kanji", cls: "bg-butter-soft text-butter" },
    grammar: { label: "Ngữ pháp", cls: "bg-mint-soft text-mint" },
  };

  return (
    <div className="space-y-6">
      {/* Thanh tìm kiếm */}
      <div className="washi-paper flex flex-col gap-4 rounded-2xl p-4 sm:p-5">
        <div className="relative flex items-center">
          <MagnifyingGlass
            size={19}
            weight="duotone"
            className="pointer-events-none absolute left-4 text-muted"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tiếng Nhật, romaji, kanji hoặc tiếng Việt (vd: chao hoi, taberu, 日, てから)…"
            aria-label="Tra cứu từ điển"
            className="w-full rounded-xl border border-border-strong/70 bg-background py-3 pl-11 pr-10 text-sm outline-none transition-all placeholder:text-muted/60 focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Xóa từ khóa"
              className="absolute right-3 grid size-7 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground"
            >
              <X size={15} weight="bold" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <AnimatedSegmentedControl
            layoutId="dict-filter-tab"
            value={tab}
            onChange={setTab}
            options={[
              { value: "all", label: "Tất cả" },
              { value: "vocab", label: "Từ vựng" },
              { value: "kanji", label: "Kanji" },
              { value: "grammar", label: "Ngữ pháp" },
            ]}
          />

          <button
            type="button"
            onClick={() => setOnlySaved((s) => !s)}
            aria-pressed={onlySaved}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              onlySaved
                ? "border-primary/40 bg-primary-soft text-primary-text"
                : "border-border bg-background text-muted hover:text-foreground"
            }`}
          >
            <BookmarkSimple size={15} weight={onlySaved ? "fill" : "duotone"} />
            Đã lưu ({bookmarks.length})
          </button>
        </div>
      </div>

      {/* Kết quả */}
      <div className="flex items-center justify-between text-xs text-muted">
        <span className="tabular-nums">
          Tìm thấy <strong className="text-foreground">{filtered.length}</strong> mục
          {filtered.length > 60 ? " (hiển thị 60 kết quả đầu)" : ""}
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="washi-paper rounded-2xl p-10 text-center">
          <p className="font-semibold text-foreground">Không tìm thấy kết quả phù hợp</p>
          <p className="mt-1 text-sm text-muted">
            Thử gõ từ tiếng Việt không dấu, romaji (vd: <span className="font-semibold">arigatou</span>),
            hoặc bỏ bộ lọc Đã lưu nhé.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((item) => {
            const saved = bookmarkSet.has(item.id);
            const badge = kindBadge[item.kind];
            return (
              <div
                key={item.id}
                className="washi-paper flex flex-col justify-between gap-3 rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="rounded-lg bg-surface-2 px-2 py-0.5 text-[11px] font-bold text-muted">
                        {item.level}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {item.kind !== "grammar" && (
                        <SpeakButton
                          text={item.sub || item.primary}
                          size={15}
                          className="[&>button]:size-8"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => toggleBookmark(item.id)}
                        aria-label={saved ? "Bỏ lưu" : "Lưu mục này"}
                        className={`grid size-8 place-items-center rounded-full transition-colors ${
                          saved
                            ? "bg-primary-soft text-primary-text"
                            : "text-muted hover:bg-surface-2 hover:text-foreground"
                        }`}
                      >
                        <BookmarkSimple size={16} weight={saved ? "fill" : "duotone"} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 font-jp text-lg font-bold text-foreground">
                    {item.primary}
                  </p>
                  {(item.sub || item.reading) && (
                    <p className="mt-0.5 text-xs font-medium text-primary-text">
                      {[item.sub, item.reading].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                    {item.meaning}
                  </p>
                  {item.detail && (
                    <p className="mt-2 line-clamp-2 rounded-xl bg-background px-3 py-2 font-jp text-xs text-muted">
                      {item.detail}
                    </p>
                  )}
                </div>

                <div className="flex justify-end border-t border-border/60 pt-2.5">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary-text hover:underline"
                  >
                    Mở bài học
                    <ArrowRight size={13} weight="bold" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
