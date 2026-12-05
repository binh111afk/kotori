"use client";

import { recordStudyEvent as recordEvent } from "@/app/actions/study";
export type { StudyEventResult } from "@/app/actions/study";

export async function recordStudyEvent(input: Parameters<typeof recordEvent>[0]) {
  const result = await recordEvent(input);
  if (result.ok && result.achievements?.length) {
    window.dispatchEvent(new CustomEvent("kotori:achievement", {
      detail: { ids: result.achievements, userId: result.achievementUserId },
    }));
  }
  return result;
}
