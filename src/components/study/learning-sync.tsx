"use client";

import { useEffect, useState } from "react";
import { syncLearningState } from "@/app/actions/learning";
import { getLearningState, setLearningUser, subscribeLearningState, writeLearningState } from "@/lib/study/learning-store";
import { mergeLearningState } from "@/lib/study/learning-state";

export function LearningSync({ userId }: { userId: string | null }) {
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    setLearningUser(userId);
    if (!userId) return;
    let disposed = false;
    let busy = false;
    let dirty = false;
    let applying = false;
    let timer: ReturnType<typeof setTimeout>;
    async function sync() {
      if (disposed) return;
      if (busy) { dirty = true; return; }
      busy = true;
      dirty = false;
      try {
        const result = await syncLearningState(getLearningState(), userId!);
        if (disposed) return;
        if (!result.state || result.userId !== userId) { setError(result.error ?? "Đăng nhập lại để đồng bộ."); return; }
        applying = true;
        writeLearningState(mergeLearningState(result.state, getLearningState()));
        applying = false;
        setError(null);
      } catch { if (!disposed) setError("Chưa đồng bộ được. Tiến độ vẫn được giữ trên máy."); }
      finally {
        busy = false;
        if (dirty && !disposed) timer = setTimeout(sync, 500);
      }
    }
    const schedule = () => {
      if (applying) return;
      clearTimeout(timer);
      timer = setTimeout(sync, 500);
    };
    const unsubscribe = subscribeLearningState(schedule);
    const onFocus = () => { void sync(); };
    window.addEventListener("online", onFocus);
    window.addEventListener("focus", onFocus);
    void sync();
    return () => {
      disposed = true;
      clearTimeout(timer);
      unsubscribe();
      window.removeEventListener("online", onFocus);
      window.removeEventListener("focus", onFocus);
    };
  }, [userId, retry]);
  if (!error || !userId) return null;
  return <div role="status" className="border-b border-border bg-butter-soft px-4 py-2 text-center text-sm text-foreground">
    {error} <button type="button" className="ml-2 min-h-8 font-semibold underline" onClick={() => setRetry((n) => n + 1)}>Thử lại</button>
  </div>;
}
