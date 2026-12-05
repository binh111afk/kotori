import { describe, it, expect } from "vitest";
import { emptyLearningState } from "../src/lib/study/learning-state";
import { recommendNextLesson, type LearningUnit } from "../src/lib/study/recommendation";
import { buildMockExam, catalog, weakestSection } from "../src/lib/study/mock-exam";
import { readingContext, tokenizeReading } from "../src/lib/study/reading-dict";

const units: LearningUnit[] = [{ id: "k1", title: "Kana 1", level: "kana" }, { id: "k2", title: "Kana 2", level: "kana" }, { id: "u1", title: "N5 1", level: "n5" }, { id: "n4-u1", title: "N4 1", level: "n4", grammar: true }];
const signals = { weakCount: 0, exam: null };
describe("personal recommendations", () => {
  it("prioritizes unresolved repeated mistakes", () => expect(recommendNextLesson(emptyLearningState, units, { ...signals, weakCount: 20 })).toMatchObject({ kind: "mistakes", href: "/tu-hay-sai#luyen-tu-hay-sai", title: "Luyện lại 10 từ hay nhầm" }));
  it("resumes a known unfinished lesson", () => expect(recommendNextLesson({ ...emptyLearningState, lastUnit: { id: "k2", title: "Kana 2", visitedAt: "2026-12-05T10:00:00Z" } }, units, signals)).toMatchObject({ kind: "resume", href: "/hoc/k2" }));
  it("uses placement and skips completed units", () => expect(recommendNextLesson({ ...emptyLearningState, completedUnits: ["u1"], level: { value: "n5", updatedAt: 1 } }, units, signals)).toMatchObject({ href: "/hoc/n4-u1?tab=nguphap" }));
  it("does not use an unrecognized last-lesson URL", () => expect(recommendNextLesson({ ...emptyLearningState, lastUnit: { id: "//example.com", title: "Invalid", visitedAt: "2026-12-05T10:00:00Z" } }, units, signals).href).toBe("/hoc/k1"));
  it("suggests exam remediation until the learner opens a newer lesson", () => {
    const exam = { completedAt: "2026-12-05T10:00:00Z", title: "Ngữ pháp", reason: "0/6", href: "/hoc/u1?tab=nguphap" };
    expect(recommendNextLesson(emptyLearningState, units, { ...signals, exam }).kind).toBe("exam");
    expect(recommendNextLesson({ ...emptyLearningState, lastUnit: { id: "u1", title: "N5 1", visitedAt: "2026-12-05T11:00:00Z" } }, units, { ...signals, exam }).kind).toBe("resume");
  });
  it("returns to SRS when the route is complete", () => expect(recommendNextLesson({ ...emptyLearningState, completedUnits: units.map((u) => u.id) }, units, signals).href).toBe("/on-tap"));
  it("compares exam and lesson times across database and browser timestamp formats", () => {
    const state = { ...emptyLearningState, lastUnit: { id: "u1", title: "N5 1", visitedAt: "2026-12-05T10:00:00.123Z" } };
    expect(recommendNextLesson(state, units, { weakCount: 0, exam: { completedAt: "2026-12-05T10:00:00.123456+00:00", href: "/doc", title: "Đọc", reason: "0/4" } }).kind).toBe("exam");
  });
});
describe("exam generation and reading context", () => {
  it("creates 18 distinct questions with valid shuffled answer keys", () => {
    for (let n = 0; n < 10; n++) {
      const exam = buildMockExam();
      expect(exam).toHaveLength(18); expect(new Set(exam.map((q) => q.id)).size).toBe(18);
      expect(exam.filter((q) => q.section === "vocab_kanji")).toHaveLength(8);
      expect(exam.filter((q) => q.section === "grammar")).toHaveLength(6);
      expect(exam.filter((q) => q.section === "reading")).toHaveLength(4);
      for (const q of exam) {
        const original = catalog.find((item) => item.id === q.id)!;
        expect(new Set(q.options).size).toBe(4);
        expect(q.options[q.answerIndex]).toBe(original.options[original.answerIndex]);
      }
    }
  });
  it("does not invent a weak section for empty results", () => expect(weakestSection([])).toBeNull());
  it("extracts the original sentence containing the saved segment", () => {
    expect(readingContext([{ t: "こんにちは。" }, { t: "毎朝" }, { t: "六時に起きます。" }, { t: "学校へ行きます。" }], 1)).toBe("毎朝六時に起きます。");
  });
  it("joins a word split between a kanji furigana chunk and its kana ending", () => {
    const tokens = tokenizeReading([{ t: "朝、" }, { t: "起", r: "お" }, { t: "きます。" }], { 起きます: { jp: "起きます", reading: "おきます", meaning: "thức dậy" } });
    expect(tokens.find((token) => token.entry?.meaning)).toMatchObject({ text: "起きます", offset: 2, entry: { reading: "おきます", meaning: "thức dậy" } });
    expect(tokens.map((token) => token.text).join("")).toBe("朝、起きます。");
  });
});
