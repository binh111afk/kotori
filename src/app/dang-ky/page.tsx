import type { Metadata } from "next";
import Image from "next/image";
import { SignUpForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Đăng ký" };

export default function SignUpPage() {
  return (
    <div className="relative overflow-hidden py-14 md:py-20">
      <div aria-hidden className="washi-dots pointer-events-none absolute inset-0 opacity-45" />
      <div className="relative mx-auto flex w-full max-w-md flex-col items-center px-4">
        <Image src="/brand/kotori-mascot.svg" alt="" width={104} height={104} priority />
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Gặp Kotori nhé!
        </h1>
        <p className="mb-8 mt-1.5 text-center text-sm text-muted">
          Chỉ một phút để bắt đầu lộ trình tiếng Nhật của bạn.
        </p>
        <div className="washi-paper w-full rounded-2xl p-6 sm:p-7">
          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
