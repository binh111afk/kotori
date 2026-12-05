import Image from "next/image";
import Link from "next/link";

const groups = [
  { title: "Bắt đầu học", links: [["Lộ trình Kana · N5 · N4", "/hoc"], ["Kanji mỗi ngày", "/kanji"], ["Tra cứu từ điển", "/tra-cuu"], ["Chia thể động từ", "/chia-the"]] },
  { title: "Luyện một chút", links: [["Ôn tập ghi nhớ", "/on-tap"], ["Luyện nghe", "/nghe"], ["Đọc tiếng Nhật", "/doc"], ["Chơi mà học", "/choi"]] },
  { title: "Góc của bạn", links: [["Hồ sơ cá nhân", "/ho-so"], ["Tiến độ & thành tích", "/thong-ke"], ["Sổ từ hay sai", "/tu-hay-sai"], ["Từ đã lưu từ bài đọc", "/tu-da-luu"], ["Thi thử JLPT", "/thi-thu"]] },
];

export function SiteFooter() {
  return <footer className="mt-20 border-t border-border bg-surface/80 pb-24 md:pb-0">
    <div className="kotori-container">
      <div className="grid grid-cols-2 gap-x-6 gap-y-9 py-10 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10 lg:py-12">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Link href="/" aria-label="Kotori — trang chủ" className="inline-flex items-center gap-3"><Image src="/brand/kotori-icon.png" alt="" width={48} height={48} className="rounded-2xl border border-border" /><span><span className="block font-display text-2xl font-bold tracking-tight">Kotori</span><span className="font-jp text-xs tracking-widest text-primary-text">ことり · 毎日すこしずつ</span></span></Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">Từ nét chữ đầu tiên đến câu chuyện bằng tiếng Nhật. Kotori cùng bạn học, luyện và tiến bộ mỗi ngày.</p>
          <p lang="ja" className="mt-5 font-jp text-sm text-primary-text">今日の一歩が、明日の自信に。</p>
          <p className="mt-1 text-xs text-muted">Một bước hôm nay, thêm tự tin ngày mai.</p>
        </div>
        {groups.map((group) => <nav key={group.title} aria-label={group.title}><h2 className="mb-3 text-sm font-bold">{group.title}</h2><ul className="space-y-1">{group.links.map(([label, href]) => <li key={href}><Link href={href} className="inline-block py-2 text-sm text-muted transition-colors hover:text-primary-text">{label}</Link></li>)}</ul></nav>)}
      </div>
      <div className="flex flex-col gap-3 border-t border-border/70 py-5 text-xs leading-relaxed text-muted lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <p className="shrink-0">Kotori · Cùng bạn học tiếng Nhật.</p>
        <div className="max-w-2xl lg:text-right"><p>Dữ liệu mở: JMdict / KANJIDIC2 © EDRDG · KanjiVG © Ulrich Apel · Tatoeba © Tatoeba Project.</p><Link href="/nguon" className="mt-1 inline-block py-1 font-semibold text-primary-text underline decoration-dotted underline-offset-4">Nguồn dữ liệu & giấy phép sử dụng</Link></div>
      </div>
    </div>
  </footer>;
}
