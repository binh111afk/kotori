"use client";

import { useRef, useState } from "react";
import { Camera, Trash } from "@phosphor-icons/react";
import { updateAvatar } from "@/app/actions/avatar";
import { Avatar } from "@/components/ui/avatar";

async function prepareImage(file: File): Promise<Blob> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) throw new Error("Chọn ảnh JPG, PNG hoặc WebP, tối đa 10 MB.");
  let image: ImageBitmap;
  try { image = await createImageBitmap(file); }
  catch { throw new Error("Không đọc được ảnh này. Chọn ảnh JPG, PNG hoặc WebP khác nhé."); }
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Trình duyệt chưa xử lý được ảnh này.");
    const side = Math.min(image.width, image.height);
    ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 512, 512);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Không xử lý được ảnh.")), "image/webp", 0.85));
  } finally { image.close(); }
}

export function AvatarEditor({ src, name, email }: { src: string | null; name: string; email?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function save(file?: File) {
    setPending(true); setMessage("");
    try {
      const form = new FormData();
      if (file) form.set("avatar", await prepareImage(file), "avatar.webp");
      else form.set("remove", "true");
      const result = await updateAvatar(form);
      setMessage(result.error || (file ? "Đã đổi ảnh đại diện!" : "Đã trở về ảnh mặc định."));
    } catch (error) { setMessage(error instanceof Error ? error.message : "Chưa đổi được ảnh. Thử lại nhé."); }
    finally { setPending(false); if (input.current) input.current.value = ""; }
  }
  return <div>
    <div className="flex items-center gap-4">
      <Avatar src={src} name={name} size={72} className="text-2xl" />
      <div className="min-w-0 flex-1">
        <p className="break-words text-base font-bold">{name}</p>
        {email && <p title={email} className="mt-0.5 truncate text-xs text-muted">{email}</p>}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Chọn ảnh đại diện" className="sr-only" disabled={pending} onChange={(event) => { const file = event.target.files?.[0]; if (file) void save(file); }} />
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1"><button type="button" aria-label="Đổi ảnh đại diện" disabled={pending} onClick={() => input.current?.click()} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 disabled:opacity-60"><Camera size={16} />{pending ? "Đang lưu…" : "Đổi ảnh"}</button>
          {src && <button type="button" aria-label="Xóa ảnh" disabled={pending} onClick={() => void save()} className="inline-flex min-h-11 items-center gap-1.5 text-xs text-muted hover:text-danger-text disabled:opacity-60"><Trash size={15} />Xóa</button>}
        </div>
      </div>
    </div>
    <p className="mt-3 text-[11px] leading-relaxed text-muted">JPG, PNG, WebP · tối đa 10 MB · cắt vuông ở giữa.</p>
    <p role="status" className={message ? "mt-3 text-sm text-primary-text" : "sr-only"}>{message}</p>
  </div>;
}
