"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function Avatar({ src, name, size = 40, className }: { src?: string | null; name: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return <span className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-primary/20 bg-primary-soft font-display font-bold text-primary-text", className)} style={{ width: size, height: size }}>
    {name.slice(0, 1).toUpperCase() || "K"}
    {src && failed !== src && <Image unoptimized src={src} alt="" fill sizes={`${size}px`} className="object-cover" onError={() => setFailed(src)} />}
  </span>;
}
