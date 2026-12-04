import Image from "next/image";
import Link from "next/link";

const sources = [
  { name: "JMdict / KANJIDIC2", license: "CC BY-SA 4.0", by: "EDRDG" },
  { name: "KanjiVG", license: "CC BY-SA 3.0", by: "Ulrich Apel" },
  { name: "Tatoeba", license: "CC BY 2.0 FR", by: "Tatoeba Project" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface/80 pb-24 md:pb-0">
      <div className="kotori-container flex flex-col gap-8 py-10 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3.5 sm:items-center">
          <Image
            src="/brand/kotori-icon.png"
            alt=""
            width={40}
            height={40}
            className="rounded-xl border border-border"
          />
          <div>
            <div className="flex items-baseline gap-2">
              <p className="font-display text-lg font-bold text-foreground">Kotori</p>
              <span className="font-jp text-xs text-muted">毎日すこしずつ</span>
            </div>
            <p className="text-sm text-muted">
              Học tiếng Nhật cùng chú chim nhỏ — mỗi ngày một chút.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:gap-8">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-foreground">
              Nguồn dữ liệu mở
            </p>
            <ul className="space-y-0.5 text-xs sm:text-sm">
              {sources.map((s) => (
                <li key={s.name}>
                  {s.name} · © {s.by} · {s.license}
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/nguon"
            className="self-start rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary-text sm:self-center"
          >
            Chi tiết nguồn &amp; giấy phép
          </Link>
        </div>
      </div>
    </footer>
  );
}
