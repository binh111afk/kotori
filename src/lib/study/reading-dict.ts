export interface DictEntry {
  jp: string;
  reading: string;
  meaning: string;
}

/** Xây dựng dictionary tra từ từ vocabulary + vocab table + kanji. */
export function buildDict(
  lessonVocab: { jp: string; r?: string; vi: string }[],
  vocabRows: { kana: string; kanji: string | null; romaji: string; meaning_vi: string }[],
  kanjiRows: { char: string; meaning_vi: string; on_reading: string[]; kun_reading: string[] }[],
): Map<string, DictEntry> {
  const map = new Map<string, DictEntry>();

  // 1) Từ vựng chính của bài (ưu tiên cao nhất)
  for (const v of lessonVocab) {
    if (!map.has(v.jp)) map.set(v.jp, { jp: v.jp, reading: v.r ?? "", meaning: v.vi });
    if (v.r && !map.has(v.r)) map.set(v.r, { jp: v.jp, reading: v.r, meaning: v.vi });
  }

  // 2) Từ vựng từ bảng vocab
  for (const v of vocabRows) {
    if (!map.has(v.kana)) map.set(v.kana, { jp: v.kana, reading: v.romaji, meaning: v.meaning_vi });
    if (v.kanji && !map.has(v.kanji)) {
      map.set(v.kanji, { jp: v.kanji, reading: v.romaji, meaning: v.meaning_vi });
    }
  }

  // 3) Kanji đơn (tra từng chữ)
  for (const k of kanjiRows) {
    const reading = [k.on_reading[0], k.kun_reading[0]].filter(Boolean).join("・") || "";
    if (!map.has(k.char)) map.set(k.char, { jp: k.char, reading, meaning: k.meaning_vi });
  }

  return map;
}
