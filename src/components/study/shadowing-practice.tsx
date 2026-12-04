"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SpeakButton } from "@/components/study/speak-button";
import { speech } from "@/lib/audio/speech";
import { Dropdown } from "@/components/ui/dropdown";

function Recorder({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "requesting" | "recording">("idle");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const playback = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current) clearTimeout(timer.current);
      if (recorder.current?.state === "recording") recorder.current.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  function stop() {
    if (timer.current) clearTimeout(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
    stream.current?.getTracks().forEach((track) => track.stop());
  }

  async function record() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Trình duyệt này chưa hỗ trợ thu âm. Mở trang bằng Chrome, Edge hoặc Safari qua HTTPS nhé.");
      return;
    }
    speech.stop();
    setError(null);
    setStatus("requesting");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) { media.getTracks().forEach((track) => track.stop()); return; }
      stream.current = media;
      const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((type) => MediaRecorder.isTypeSupported(type));
      const next = new MediaRecorder(media, mimeType ? { mimeType } : undefined);
      recorder.current = next;
      const chunks: Blob[] = [];
      next.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      next.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        if (!mounted.current) return;
        setStatus("idle");
        if (!chunks.length) { setError("Bản thu chưa có âm thanh. Thu lại nhé."); return; }
        setUrl(URL.createObjectURL(new Blob(chunks, { type: next.mimeType })));
      };
      next.onerror = () => {
        stop();
        if (mounted.current) { setStatus("idle"); setError("Thu âm bị gián đoạn. Bạn thử lại nhé."); }
      };
      next.start();
      setUrl(null);
      setStatus("recording");
      timer.current = setTimeout(stop, 60000);
    } catch (error) {
      stream.current?.getTracks().forEach((track) => track.stop());
      if (!mounted.current) return;
      setStatus("idle");
      setError(error instanceof DOMException && error.name === "NotAllowedError"
        ? "Bạn chưa cho phép dùng micro. Bật quyền micro cho trang rồi thử lại nhé."
        : "Chưa mở được micro. Kiểm tra thiết bị thu âm rồi thử lại nhé.");
    }
  }

  return <div className="mt-4 space-y-3">
    <p className="font-jp text-lg leading-loose">{text}</p>
    <div className="flex flex-wrap items-center gap-3" onClickCapture={() => playback.current?.pause()}>
      {status === "idle" && <SpeakButton text={text} slow />}
      <Button type="button" variant="soft" disabled={status === "requesting"} onClick={status === "recording" ? stop : record}>
        {status === "recording" ? "Dừng thu" : status === "requesting" ? "Đang mở micro…" : url ? "Thu lại" : "Thu âm câu này"}
      </Button>
      <p role="status" className="text-sm text-muted">{status === "recording" ? "Đang thu · Tối đa 60 giây" : ""}</p>
    </div>
    {error && <p role="alert" className="text-sm text-danger-text">{error}</p>}
    {url && <div>
      <p className="mb-2 text-sm font-semibold">Bản thu của bạn</p>
      <audio ref={playback} controls src={url} className="w-full" aria-label="Nghe lại bản thu của bạn" onPlay={() => speech.stop()} />
      <p className="mt-2 text-sm leading-relaxed text-muted">Nghe luân phiên câu mẫu và bản thu để đối chiếu âm dài, âm ngắt và nhịp câu.</p>
    </div>}
  </div>;
}

export function ShadowingPractice({ sentences, onInteract }: { sentences: string[]; onInteract: () => void }) {
  const [index, setIndex] = useState(0);
  if (!sentences.length) return null;
  return <section className="mt-6 border-t border-border pt-5" aria-labelledby="shadowing-title" onClickCapture={onInteract}>
    <h2 id="shadowing-title" className="text-lg font-bold">Luyện nói theo câu mẫu</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted">Nghe mẫu, nói theo rồi tự nghe lại. Bản thu chỉ ở trong trình duyệt và mất khi rời trang.</p>
    <label htmlFor="shadowing-sentence" className="mt-4 block text-sm font-semibold">Câu luyện nói</label>
    <Dropdown id="shadowing-sentence" label="Câu luyện nói" value={String(index)} onChange={(value) => setIndex(Number(value))}
      options={sentences.map((text, i) => ({ value: String(i), label: `Câu ${i + 1}: ${text}` }))} className="mt-2" />
    <Recorder key={index} text={sentences[index]} />
  </section>;
}
