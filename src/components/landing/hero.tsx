"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, BookOpenText } from "@phosphor-icons/react";
import { ButtonLink } from "@/components/ui/button";
import { HeroFlashcard } from "@/components/landing/hero-flashcard";

const easeOut = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-border/80">
      {/* Nền chấm sổ tay Nhật tinh tế ở nửa phải */}
      <div
        aria-hidden
        className="washi-dots pointer-events-none absolute inset-y-0 right-0 w-full opacity-55 lg:w-[54%]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent"
      />

      <div className="kotori-container relative grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-20 2xl:py-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: easeOut }}
        >
          <div className="mb-5 inline-flex items-center gap-2.5 rounded-xl border border-border-strong/70 bg-surface px-3.5 py-1.5 shadow-soft">
            <span className="hanko-seal px-1.5 py-0.5 text-xs">小鳥</span>
            <span className="text-xs font-semibold tracking-wide text-muted sm:text-sm">
              Lộ trình JLPT N5 &amp; N4 cho người Việt
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] 3xl:text-[4rem]">
            Học tiếng Nhật{" "}
            <span className="whitespace-nowrap">
              <span className="relative inline-block text-primary-text">
                10 phút mỗi ngày
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-1 -z-10 h-3 rounded-full bg-primary-soft/90"
                />
              </span>
              ,
            </span>{" "}
            nhớ lâu hơn học dồn 1 giờ.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Từ bảng chữ cái Kana đến 103 Kanji, từ vựng, ngữ pháp và luyện nghe —
            giải thích tiếng Việt mạch lạc, ôn tập ngắt quãng (SRS) nhắc đúng lúc
            trước khi bạn quên.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <ButtonLink href="/dang-ky" size="lg">
              Học miễn phí ngay
              <ArrowRight size={18} weight="bold" />
            </ButtonLink>
            <ButtonLink href="#cach-hoc" variant="outline" size="lg">
              <BookOpenText size={18} weight="duotone" />
              Kotori dạy thế nào?
            </ButtonLink>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-muted sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-mint" />
              Chạy mượt trên web &amp; điện thoại
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-secondary" />
              Dữ liệu mở JMdict · KanjiVG · Tatoeba
            </span>
          </div>
        </motion.div>

        {/* Sân khấu sổ tay tương tác: Mascot + Flashcard thật */}
        <motion.div
          className="relative flex flex-col items-center gap-5 lg:items-end"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: easeOut }}
        >
          {/* Chữ dọc trang trí bên lề màn hình lớn */}
          <p
            aria-hidden
            className="pointer-events-none absolute -right-4 top-6 hidden select-none font-jp text-xs font-bold tracking-[0.35em] text-muted/45 [writing-mode:vertical-rl] xl:block"
          >
            毎日すこしずつ
          </p>

          <div className="relative flex w-full max-w-md flex-col items-center rounded-3xl border border-border bg-surface/75 p-5 shadow-card backdrop-blur-sm sm:p-7">
            <div className="flex w-full items-center justify-between gap-3 border-b border-border/70 pb-3">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/brand/kotori-mascot-animated.svg"
                  alt="Kotori — chú chim nhỏ đồng hành cùng bạn học tiếng Nhật"
                  width={68}
                  height={68}
                  priority
                  className="animate-float-soft shrink-0"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary-text">
                    Sổ tay hôm nay
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Mỗi ngày một chút tiến bộ
                  </p>
                </div>
              </div>
              <span className="hidden rounded-xl bg-butter-soft px-2.5 py-1 text-xs font-bold text-butter tabular-nums sm:inline-block">
                +10 XP
              </span>
            </div>

            <div className="mt-5 flex w-full justify-center">
              <HeroFlashcard />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
