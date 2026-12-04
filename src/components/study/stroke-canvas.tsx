"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUUpLeft, Eraser, Eye, EyeSlash } from "@phosphor-icons/react";

interface StrokePoint {
  x: number;
  y: number;
}

export function StrokeCanvas({
  char,
  size = 180,
}: { char: string; size?: number }) {
  return <CharacterCanvas key={char} char={char} size={size} />;
}

function CharacterCanvas({
  char,
  size = 180,
}: {
  char: string;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<StrokePoint[]>([]);
  const [strokes, setStrokes] = useState<StrokePoint[][]>([]);
  const [showGuide, setShowGuide] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, size, size);

    // Đường kẻ ô chữ thập hỗ trợ căn tỉ lệ nét
    ctx.save();
    ctx.strokeStyle = "rgba(128, 112, 120, 0.22)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 6;
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue("--foreground")
      .trim() || "#261f24";

    for (const s of strokes) {
      if (s.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      for (let i = 1; i < s.length; i++) {
        ctx.lineTo(s[i].x, s[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }, [strokes, size]);

  function getPos(e: React.PointerEvent<HTMLCanvasElement>): StrokePoint {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * size,
      y: ((e.clientY - rect.top) / rect.height) * size,
    };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const p = getPos(e);
    currentStrokeRef.current = [p];
    setStrokes((prev) => [...prev, [p]]);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const p = getPos(e);
    currentStrokeRef.current = [...currentStrokeRef.current, p];
    setStrokes((prev) => {
      const next = [...prev];
      next[next.length - 1] = currentStrokeRef.current;
      return next;
    });
  }

  function onPointerUp() {
    drawingRef.current = false;
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative overflow-hidden rounded-2xl border border-border-strong bg-background shadow-inner"
        style={{ width: size, height: size }}
      >
        {showGuide && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 grid select-none place-items-center font-jp font-bold text-muted/20"
            style={{ fontSize: Math.round(size * 0.68), lineHeight: 1 }}
          >
            {char}
          </span>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ width: size, height: size, touchAction: "none" }}
          className="relative z-10 block cursor-crosshair"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-foreground"
        >
          {showGuide ? <EyeSlash size={14} /> : <Eye size={14} />}
          {showGuide ? "Ẩn mẫu" : "Hiện mẫu"}
        </button>
        <button
          type="button"
          disabled={strokes.length === 0}
          onClick={() => setStrokes((s) => s.slice(0, -1))}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-foreground disabled:opacity-40"
        >
          <ArrowUUpLeft size={14} />
          Hoàn tác
        </button>
        <button
          type="button"
          disabled={strokes.length === 0}
          onClick={() => setStrokes([])}
          className="inline-flex items-center gap-1 rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-foreground disabled:opacity-40"
        >
          <Eraser size={14} />
          Xóa
        </button>
      </div>
    </div>
  );
}
