export interface DictEntry {
  jp: string;
  reading: string;
  meaning: string;
}

export function readingContext(segments: { t: string }[], index: number) {
  const offset = segments.slice(0, index).reduce((length, segment) => length + segment.t.length, 0);
  return readingContextAtOffset(segments, offset);
}

export function readingContextAtOffset(segments: { t: string }[], offset: number) {
  const text = segments.map((segment) => segment.t).join("");
  const prefix = text.slice(0, offset);
  const start = Math.max(prefix.lastIndexOf("。"), prefix.lastIndexOf("！"), prefix.lastIndexOf("？"), prefix.lastIndexOf("\n")) + 1;
  const tail = text.slice(offset);
  const stop = tail.search(/[。！？\n]/);
  return text.slice(start, stop < 0 ? text.length : offset + stop + 1).trim().slice(0, 4000);
}

export interface ReadingToken { text: string; offset: number; entry: DictEntry | null }
/** Match complete dictionary words across furigana chunks, keeping source offsets. */
export function tokenizeReading(segments: { t: string; r?: string }[], dict: Record<string, DictEntry>): ReadingToken[] {
  const text = segments.map((segment) => segment.t).join("");
  const keys = Object.keys(dict).filter(Boolean).sort((a, b) => b.length - a.length);
  let start = 0;
  const chunks = segments.map((segment) => { const chunk = { ...segment, start, end: start + segment.t.length }; start = chunk.end; return chunk; });
  const tokens: ReadingToken[] = [];
  let offset = 0;
  while (offset < text.length) {
    const key = keys.find((candidate) => text.startsWith(candidate, offset));
    if (key) {
      const end = offset + key.length;
      const parts = chunks.filter((chunk) => chunk.end > offset && chunk.start < end);
      let reading = parts.map((chunk) => chunk.r && chunk.start >= offset && chunk.end <= end ? chunk.r : chunk.t.slice(Math.max(0, offset - chunk.start), Math.min(chunk.t.length, end - chunk.start))).join("");
      if (/[一-龯]/.test(reading)) reading = dict[key].reading;
      tokens.push({ text: key, offset, entry: { ...dict[key], reading: reading || dict[key].reading } });
      offset = end; continue;
    }
    const chunk = chunks.find((chunk) => chunk.start <= offset && chunk.end > offset)!;
    if (chunk.r && offset === chunk.start) {
      tokens.push({ text: chunk.t, offset, entry: { jp: chunk.t, reading: chunk.r, meaning: "" } });
      offset = chunk.end; continue;
    }
    const last = tokens[tokens.length - 1];
    if (last && !last.entry) last.text += text[offset];
    else tokens.push({ text: text[offset], offset, entry: null });
    offset++;
  }
  return tokens;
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
