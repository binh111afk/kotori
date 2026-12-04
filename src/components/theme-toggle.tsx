"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "@phosphor-icons/react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState<boolean | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("kotori-theme", next ? "dark" : "light");
    } catch {}
    setIsDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface text-foreground transition-colors hover:border-border-strong hover:bg-surface-2 sm:size-9"
    >
      {/* Trước khi hydration xong chưa biết trạng thái — vẽ khung rỗng để tránh nhảy layout */}
      {isDark === null ? (
        <span className="block size-4" />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "sun" : "moon"}
            initial={reduce ? false : { rotate: -35, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { rotate: 35, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.18 }}
            className="grid place-items-center"
          >
            {isDark ? <Sun size={18} weight="duotone" /> : <Moon size={18} weight="duotone" />}
          </motion.span>
        </AnimatePresence>
      )}
    </button>
  );
}
