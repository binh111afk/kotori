import catalogData from "@/content/mock-exam-catalog.json";
import { sample, shuffle } from "@/lib/games/random";

export type SectionKey = "vocab_kanji" | "grammar" | "reading";
export interface MockQuestion {
  id: string; section: SectionKey; sectionLabel: string; passage?: string; prompt: string; options: string[]; answerIndex: number; explanationVi: string;
}
export interface ExamSection { key: SectionKey; label: string; correct: number; total: number }
export interface ExamSummary { id: string; completed_at: string; elapsed_seconds: number; correct_count: number; total_count: number; sections: ExamSection[] }
export interface ExamAttempt extends ExamSummary { questions: (MockQuestion & { selected: string | null; isCorrect: boolean })[] }
export const catalog = catalogData as MockQuestion[];
export const SECTION_META = {
  vocab_kanji: { label: "Từ vựng & Kanji", href: "/hoc/u1", action: "Ôn từ vựng & Kanji N5" },
  grammar: { label: "Ngữ pháp", href: "/hoc/u1?tab=nguphap", action: "Ôn ngữ pháp nền tảng N5" },
  reading: { label: "Đọc hiểu", href: "/doc", action: "Luyện đọc hiểu N5" },
};
export function buildMockExam(): MockQuestion[] {
  return [
    ...sample(catalog.filter((q) => q.id.startsWith("mv-")), 4),
    ...sample(catalog.filter((q) => q.id.startsWith("mk-")), 4),
    ...sample(catalog.filter((q) => q.id.startsWith("mg-")), 4),
    ...sample(catalog.filter((q) => q.id.startsWith("mc-")), 2),
    ...sample(catalog.filter((q) => q.section === "reading"), 4),
  ].map((q) => { const answer = q.options[q.answerIndex]; const options = shuffle(q.options); return { ...q, options, answerIndex: options.indexOf(answer) }; });
}
export function weakestSection(sections: ExamSection[]) {
  return [...sections].filter((s) => s.total > 0).sort((a, b) => a.correct / a.total - b.correct / b.total)[0] ?? null;
}
