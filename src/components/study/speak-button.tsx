"use client";

import { useEffect, useState, useTransition } from "react";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { speech, type SpeechInfo } from "@/lib/audio/speech";
import { cn } from "@/lib/cn";

const initialSpeechInfo: SpeechInfo = {
  supported: false,
  ready: false,
  hasJapanese: false,
  voiceName: null,
};

export function useSpeech() {
  const [info, setInfo] = useState<SpeechInfo>(initialSpeechInfo);

  useEffect(() => {
    const unsubscribe = speech.subscribe(setInfo);
    speech.start();
    return unsubscribe;
  }, []);

  return {
    ...info,
    speak: (text: string, rate?: number) => speech.speak(text, { rate }),
    stop: () => speech.stop(),
  };
}

export function SpeechNotice({ className }: { className?: string }) {
  const { supported, ready, hasJapanese } = useSpeech();
  if (!ready) return null;
  if (!supported) {
    return (
      <p className={cn("rounded-2xl bg-butter-soft px-4 py-3 text-sm text-butter", className)}>
        Trình duyệt này chưa hỗ trợ phát âm. Bạn vẫn học được bình thường, nhưng muốn
        nghe tiếng Nhật thì dùng Chrome, Edge hoặc Safari nhé.
      </p>
    );
  }
  if (!ready || hasJapanese) return null;
  return (
    <p className={cn("rounded-2xl bg-butter-soft px-4 py-3 text-sm text-butter", className)}>
      Chưa tải được âm thanh tiếng Nhật. Kiểm tra kết nối rồi bấm nghe lại nhé.
    </p>
  );
}

export function SpeakButton({
  text,
  slow = false,
  size = 20,
  className,
}: {
  text: string;
  /** Hiện thêm nút đọc chậm. */
  slow?: boolean;
  size?: number;
  className?: string;
}) {
  const { supported, speak } = useSpeech();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const disabled = !supported || pending;

  const play = (rate?: number) =>
    startTransition(async () => {
      try {
        setError(null);
        await speak(text, rate);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Chưa phát được âm thanh. Thử lại nhé.");
      }
    });

  return (
    <span className={cn("inline-flex max-w-full flex-wrap items-center gap-1", className)}>
      <button
        type="button"
        onClick={() => play(1)}
        disabled={disabled}
        aria-label={`Nghe: ${text}`}
        className={cn(
          "grid size-10 place-items-center rounded-full bg-primary-soft text-primary-text transition-transform hover:brightness-95 active:scale-95 disabled:opacity-40",
          slow && "size-9",
        )}
      >
        {supported ? <SpeakerHigh size={size} weight="duotone" /> : <SpeakerSlash size={size} weight="duotone" />}
      </button>
      {slow && (
        <button
          type="button"
          onClick={() => play(0.7)}
          disabled={disabled}
          aria-label={`Nghe chậm: ${text}`}
          className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-semibold text-muted transition-transform hover:brightness-95 active:scale-95 disabled:opacity-40"
        >
          Chậm
        </button>
      )}
      {error && <span role="status" className="max-w-64 text-xs text-danger-text">{error}</span>}
    </span>
  );
}
