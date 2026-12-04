import type { Metadata } from "next";
import Image from "next/image";
import { SignInForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="relative overflow-hidden py-14 md:py-20">
      <div aria-hidden className="washi-dots pointer-events-none absolute inset-0 opacity-45" />
      <div className="relative mx-auto flex w-full max-w-md flex-col items-center px-4">
        <Image src="/brand/kotori-mascot.svg" alt="" width={104} height={104} priority />
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Chào bạn trở lại!
        </h1>
        <p className="mb-8 mt-1.5 text-center text-sm text-muted">
          Đăng nhập để tiếp tục học cùng Kotori nhé.
        </p>
        <div className="washi-paper w-full rounded-2xl p-6 sm:p-7">
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
