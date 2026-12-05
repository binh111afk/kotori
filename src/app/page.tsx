import { FadeIn } from "@/components/motion/fade-in";
import { StaggerContainer, StaggerItem, TactileCard } from "@/components/motion/primitives";
import { ButtonLink } from "@/components/ui/button";
import { Hero } from "@/components/landing/hero";
import {
  ArrowRight,
  BookOpen,
  Cards,
  Ear,
  FireSimple,
  GraduationCap,
  Joystick,
  PencilSimpleLine,
  Repeat,
} from "@phosphor-icons/react/dist/ssr";

const steps = [
  {
    kanjiNum: "一",
    icon: BookOpen,
    title: "Học mới",
    desc: "Flashcard có furigana, romaji và câu ví dụ — nghe phát âm ngay trên trình duyệt.",
    accent: "text-primary-text bg-primary-soft border-primary/20",
  },
  {
    kanjiNum: "二",
    icon: PencilSimpleLine,
    title: "Luyện tập",
    desc: "Điền từ, sắp xếp câu, nối cặp… sai ở đâu được giải thích tiếng Việt ngay ở đó.",
    accent: "text-secondary-text bg-secondary-soft border-secondary/20",
  },
  {
    kanjiNum: "三",
    icon: Repeat,
    title: "Ôn đúng lúc",
    desc: "Ôn tập ngắt quãng (SRS) tự tính thời điểm vàng trước khi bạn quên, không ôn dồn.",
    accent: "text-mint bg-mint-soft border-mint/20",
  },
  {
    kanjiNum: "四",
    icon: Joystick,
    title: "Chơi mà nhớ",
    desc: "8 mini game từ vựng — từ nào bạn lỡ sai sẽ tự lọt vào hàng ôn tập ngày hôm sau.",
    accent: "text-butter bg-butter-soft border-butter/20",
  },
];

const stats = [
  { value: "800+", label: "Từ vựng N5" },
  { value: "103", label: "Chữ Kanji N5" },
  { value: "80", label: "Điểm ngữ pháp" },
  { value: "46+46", label: "Hiragana & Katakana" },
];

export default function LandingPage() {
  return (
    <>
      <Hero />

      {/* Vòng lặp học 4 bước */}
      <section id="cach-hoc" className="kotori-container py-16 md:py-24">
        <FadeIn>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Một vòng học nhỏ, đủ cả bốn bước
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Kotori ghép bốn nguyên lý ghi nhớ đã được kiểm chứng: chủ động gợi
              nhớ, ôn ngắt quãng, luyện xen kẽ và đầu vào vừa sức (i+1).
            </p>
          </div>
        </FadeIn>

        <StaggerContainer className="relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <StaggerItem key={s.title}>
              <TactileCard className="h-full">
                <div className="washi-paper relative flex h-full flex-col justify-between rounded-2xl p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-grid size-11 place-items-center rounded-xl border ${s.accent}`}
                      >
                        <s.icon size={22} weight="duotone" />
                      </span>
                      <span className="font-jp text-2xl font-bold text-border-strong">
                        {s.kanjiNum}
                      </span>
                    </div>
                    <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-muted">
                      Bước 0{i + 1}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-foreground">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
                  </div>
                </div>
              </TactileCard>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Bảng số liệu dạng sổ cái */}
        <FadeIn delay={0.1}>
          <div className="washi-paper mt-10 grid grid-cols-2 divide-y divide-border rounded-2xl sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {stats.map((st) => (
              <div key={st.label} className="px-6 py-6 text-center">
                <p className="font-display text-3xl font-bold tracking-tight text-primary-text tabular-nums sm:text-4xl">
                  {st.value}
                </p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted">
                  {st.label}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Số liệu N5 là ước lượng theo nguồn cộng đồng — JLPT không công bố danh sách chính thức.
          </p>
        </FadeIn>
      </section>

      {/* Bento Showcase — bố cục bất đối xứng */}
      <section className="border-y border-border bg-surface-2/55 py-16 md:py-24">
        <div className="kotori-container">
          <FadeIn>
            <h2 className="max-w-xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Mọi thứ bạn cần, gọn gàng trên một trang giấy
            </h2>
          </FadeIn>

          <div className="mt-10 grid gap-5 lg:grid-cols-12">
            {/* Card lớn 1: Flashcard & Kanji */}
            <FadeIn className="lg:col-span-7">
              <div className="washi-paper flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-md">
                    <span className="inline-grid size-11 place-items-center rounded-xl bg-primary-soft text-primary-text">
                      <Cards size={22} weight="duotone" />
                    </span>
                    <h3 className="mt-4 text-xl font-bold">
                      Flashcard 3D &amp; Thứ tự nét Kanji
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Lật thẻ mượt mà, nghe phát âm chuẩn giọng Nhật và xem từng
                      nét viết KanjiVG minh họa trực quan.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background px-4 py-3 text-center">
                    <p className="font-jp text-3xl font-bold text-foreground">鳥</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-muted">
                      11 nét · とり
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-border/70 pt-4 text-xs font-semibold text-muted">
                  <span className="rounded-lg bg-surface-2 px-2.5 py-1">Furigana tự động</span>
                  <span className="rounded-lg bg-surface-2 px-2.5 py-1">Âm On / Kun</span>
                  <span className="rounded-lg bg-surface-2 px-2.5 py-1">Đọc chậm 0.7×</span>
                </div>
              </div>
            </FadeIn>

            {/* Card vừa 2: Luyện nghe */}
            <FadeIn delay={0.06} className="lg:col-span-5">
              <div className="washi-paper flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <span className="inline-grid size-11 place-items-center rounded-xl bg-secondary-soft text-secondary-text">
                    <Ear size={22} weight="duotone" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold">Luyện nghe theo lộ trình</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Mẹo nghe → nghe tốc độ chậm hoặc thường → làm bài kiểm tra →
                    mở transcript đầy đủ furigana và bản dịch.
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-3">
                  <span className="size-2 rounded-full bg-secondary" />
                  <div className="flex flex-1 items-center gap-1">
                    {[35, 65, 90, 50, 80, 45, 70, 95, 55, 40, 75, 60].map((h, idx) => (
                      <span
                        key={idx}
                        className="flex-1 rounded-full bg-secondary/45"
                        style={{ height: `${Math.round(h * 0.24)}px` }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-secondary-text tabular-nums">
                    0.7× / 1.0×
                  </span>
                </div>
              </div>
            </FadeIn>

            {/* Card vừa 3: Ngữ pháp cho người Việt */}
            <FadeIn delay={0.1} className="lg:col-span-5">
              <div className="washi-paper flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <span className="inline-grid size-11 place-items-center rounded-xl bg-mint-soft text-mint">
                    <GraduationCap size={22} weight="duotone" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold">Ngữ pháp viết cho người Việt</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Không dịch máy khô khan. Chỉ rõ các lỗi người Việt hay nhầm
                    như trợ từ は / が hay chia thể て.
                  </p>
                </div>
                <div className="mt-6 rounded-xl border border-border bg-background p-3.5 text-xs">
                  <p className="font-jp font-bold text-foreground">
                    〜てから <span className="font-sans font-normal text-muted">· Sau khi làm V1 thì V2</span>
                  </p>
                  <p className="mt-1 text-muted">
                    Khác với tiếng Việt, V1 luôn phải chia về thể て trước.
                  </p>
                </div>
              </div>
            </FadeIn>

            {/* Card lớn 4: Mini game + Streak */}
            <FadeIn delay={0.14} className="lg:col-span-7">
              <div className="washi-paper flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <span className="inline-grid size-11 place-items-center rounded-xl bg-butter-soft text-butter">
                      <Joystick size={22} weight="duotone" />
                    </span>
                    <h3 className="mt-4 text-xl font-bold">8 Mini Game từ vựng</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Nối từ, lật thẻ, gõ nhanh, quiz tốc độ, bong bóng, nghe chọn,
                      xếp câu và trí nhớ chuỗi.
                    </p>
                  </div>
                  <div className="flex flex-col justify-between rounded-xl border border-border bg-background p-4">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary-text">
                        <FireSimple size={18} weight="fill" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">Streak &amp; Huy hiệu</p>
                        <p className="text-xs text-muted">Có đóng băng ngày nghỉ</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-xs">
                      <span className="text-muted">Cột mốc dành cho bạn</span>
                      <span className="font-bold text-primary-text tabular-nums">
                        32 huy hiệu
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="kotori-container py-16 md:py-24">
        <FadeIn>
          <div className="washi-paper relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 md:py-16">
            <div aria-hidden className="washi-dots pointer-events-none absolute inset-0 opacity-45" />
            <div className="relative mx-auto max-w-xl">
              <span className="hanko-seal px-2.5 py-1 text-sm">毎日すこしずつ</span>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Mỗi ngày một chút, tiến bộ mỗi ngày
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted sm:text-base">
                Tạo tài khoản miễn phí trong một phút để lưu tiến độ, chuỗi ngày
                học và danh sách từ vựng cần ôn của riêng bạn.
              </p>
              <div className="mt-7 flex justify-center">
                <ButtonLink href="/dang-ky" size="lg">
                  Tạo tài khoản miễn phí
                  <ArrowRight size={18} weight="bold" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}
