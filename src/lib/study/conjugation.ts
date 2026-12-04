export type VerbGroup = "godan" | "ichidan" | "irregular";
export type ConjugationForm = "masu" | "te" | "nai" | "ta" | "potential" | "passive";

export interface DrillVerb {
  id: string;
  kanji: string;
  kana: string;
  romaji: string;
  meaningVi: string;
  group: VerbGroup;
}

export const FORM_META: Record<
  ConjugationForm,
  { label: string; short: string; level: "N5" | "N4"; hint: string }
> = {
  masu: { label: "Thể ます (lịch sự)", short: "Thể ます", level: "N5", hint: "Hiện tại / tương lai lịch sự" },
  te: { label: "Thể て (nối câu)", short: "Thể て", level: "N5", hint: "〜てください / 〜ている" },
  nai: { label: "Thể ない (phủ định)", short: "Thể ない", level: "N5", hint: "Phủ định ngắn" },
  ta: { label: "Thể た (quá khứ)", short: "Thể た", level: "N5", hint: "Quá khứ ngắn" },
  potential: { label: "Thể khả năng", short: "Khả năng", level: "N4", hint: "Có thể làm gì đó" },
  passive: { label: "Thể bị động", short: "Bị động", level: "N4", hint: "Bị / được tác động" },
};

export const DRILL_VERBS: DrillVerb[] = [
  { id: "kaku", kanji: "書く", kana: "かく", romaji: "kaku", meaningVi: "viết", group: "godan" },
  { id: "yomu", kanji: "読む", kana: "よむ", romaji: "yomu", meaningVi: "đọc", group: "godan" },
  { id: "nomu", kanji: "飲む", kana: "のむ", romaji: "nomu", meaningVi: "uống", group: "godan" },
  { id: "hanasu", kanji: "話す", kana: "はなす", romaji: "hanasu", meaningVi: "nói chuyện", group: "godan" },
  { id: "matsu", kanji: "待つ", kana: "まつ", romaji: "matsu", meaningVi: "đợi, chờ", group: "godan" },
  { id: "kau", kanji: "買う", kana: "かう", romaji: "kau", meaningVi: "mua", group: "godan" },
  { id: "iku", kanji: "行く", kana: "いく", romaji: "iku", meaningVi: "đi", group: "godan" },
  { id: "kaeru", kanji: "帰る", kana: "かえる", romaji: "kaeru", meaningVi: "về (nhà)", group: "godan" },
  { id: "oyogu", kanji: "泳ぐ", kana: "およぐ", romaji: "oyogu", meaningVi: "bơi", group: "godan" },
  { id: "asobu", kanji: "遊ぶ", kana: "あそぶ", romaji: "asobu", meaningVi: "chơi", group: "godan" },
  { id: "shinu", kanji: "死ぬ", kana: "しぬ", romaji: "shinu", meaningVi: "chết", group: "godan" },
  { id: "tsukuru", kanji: "作る", kana: "つくる", romaji: "tsukuru", meaningVi: "làm, chế tạo", group: "godan" },
  { id: "au", kanji: "会う", kana: "あう", romaji: "au", meaningVi: "gặp gỡ", group: "godan" },
  { id: "kiku", kanji: "聞く", kana: "きく", romaji: "kiku", meaningVi: "nghe, hỏi", group: "godan" },
  { id: "taberu", kanji: "食べる", kana: "たべる", romaji: "taberu", meaningVi: "ăn", group: "ichidan" },
  { id: "miru", kanji: "見る", kana: "みる", romaji: "miru", meaningVi: "xem, nhìn", group: "ichidan" },
  { id: "okiru", kanji: "起きる", kana: "おきる", romaji: "okiru", meaningVi: "thức dậy", group: "ichidan" },
  { id: "neru", kanji: "寝る", kana: "ねる", romaji: "neru", meaningVi: "ngủ", group: "ichidan" },
  { id: "oshieru", kanji: "教える", kana: "おしえる", romaji: "oshieru", meaningVi: "dạy, chỉ", group: "ichidan" },
  { id: "akeru", kanji: "開ける", kana: "あける", romaji: "akeru", meaningVi: "mở", group: "ichidan" },
  { id: "oboeru", kanji: "覚える", kana: "おぼえる", romaji: "oboeru", meaningVi: "nhớ, ghi nhớ", group: "ichidan" },
  { id: "suru", kanji: "する", kana: "する", romaji: "suru", meaningVi: "làm", group: "irregular" },
  { id: "benkyou", kanji: "勉強する", kana: "べんきょうする", romaji: "benkyou suru", meaningVi: "học bài", group: "irregular" },
  { id: "kuru", kanji: "来る", kana: "くる", romaji: "kuru", meaningVi: "đến", group: "irregular" },
];

const GODAN_I: Record<string, string> = {
  う: "い",
  く: "き",
  ぐ: "ぎ",
  す: "し",
  つ: "ち",
  ぬ: "に",
  ぶ: "び",
  む: "み",
  る: "り",
};

const GODAN_A: Record<string, string> = {
  う: "わ",
  く: "か",
  ぐ: "が",
  す: "さ",
  つ: "た",
  ぬ: "な",
  ぶ: "ば",
  む: "ま",
  る: "ら",
};

const GODAN_E: Record<string, string> = {
  う: "え",
  く: "け",
  ぐ: "げ",
  す: "せ",
  つ: "て",
  ぬ: "ね",
  ぶ: "べ",
  む: "め",
  る: "れ",
};

const GODAN_TE: Record<string, string> = {
  う: "って",
  つ: "って",
  る: "って",
  ぶ: "んで",
  む: "んで",
  ぬ: "んで",
  く: "いて",
  ぐ: "いで",
  す: "して",
};

function swapEnding(word: string, nextEnding: string) {
  return word.slice(0, -1) + nextEnding;
}

export function conjugate(
  verb: DrillVerb,
  form: ConjugationForm,
): { kana: string; kanji: string; ruleVi: string } {
  if (verb.group === "irregular") {
    if (verb.kana.endsWith("する")) {
      const kPrefix = verb.kanji.slice(0, -2);
      const rPrefix = verb.kana.slice(0, -2);
      const map: Record<ConjugationForm, { end: string; rule: string }> = {
        masu: { end: "します", rule: "Bất quy tắc: する → します" },
        te: { end: "して", rule: "Bất quy tắc: する → して" },
        nai: { end: "しない", rule: "Bất quy tắc: する → しない" },
        ta: { end: "した", rule: "Bất quy tắc: する → した" },
        potential: { end: "できる", rule: "Bất quy tắc: する → できる" },
        passive: { end: "される", rule: "Bất quy tắc: する → される" },
      };
      return {
        kana: rPrefix + map[form].end,
        kanji: kPrefix + map[form].end,
        ruleVi: map[form].rule,
      };
    }

    // 来る (くる)
    const kPrefix = verb.kanji.slice(0, -2);
    const rPrefix = verb.kana.slice(0, -2);
    const map: Record<ConjugationForm, { kanjiEnd: string; kanaEnd: string; rule: string }> = {
      masu: { kanjiEnd: "来ます", kanaEnd: "きます", rule: "Bất quy tắc: 来る (くる) → 来ます (きます)" },
      te: { kanjiEnd: "来て", kanaEnd: "きて", rule: "Bất quy tắc: 来る (くる) → 来て (きて)" },
      nai: { kanjiEnd: "来ない", kanaEnd: "こない", rule: "Bất quy tắc: 来る (くる) → 来ない (こない)" },
      ta: { kanjiEnd: "来た", kanaEnd: "きた", rule: "Bất quy tắc: 来る (くる) → 来た (きた)" },
      potential: { kanjiEnd: "来られる", kanaEnd: "こられる", rule: "Bất quy tắc: 来る (くる) → 来られる (こられる)" },
      passive: { kanjiEnd: "来られる", kanaEnd: "こられる", rule: "Bất quy tắc: 来る (くる) → 来られる (こられる)" },
    };
    return {
      kana: rPrefix + map[form].kanaEnd,
      kanji: kPrefix + map[form].kanjiEnd,
      ruleVi: map[form].rule,
    };
  }

  if (verb.group === "ichidan") {
    const suffixMap: Record<ConjugationForm, { end: string; rule: string }> = {
      masu: { end: "ます", rule: "Nhóm 2 (Ichidan): bỏ る + ます" },
      te: { end: "て", rule: "Nhóm 2 (Ichidan): bỏ る + て" },
      nai: { end: "ない", rule: "Nhóm 2 (Ichidan): bỏ る + ない" },
      ta: { end: "た", rule: "Nhóm 2 (Ichidan): bỏ る + た" },
      potential: { end: "られる", rule: "Nhóm 2 (Ichidan): bỏ る + られる" },
      passive: { end: "られる", rule: "Nhóm 2 (Ichidan): bỏ る + られる" },
    };
    return {
      kana: swapEnding(verb.kana, suffixMap[form].end),
      kanji: swapEnding(verb.kanji, suffixMap[form].end),
      ruleVi: suffixMap[form].rule,
    };
  }

  // Godan (Nhóm 1)
  const last = verb.kana.slice(-1);

  if (form === "masu") {
    const stem = GODAN_I[last];
    return {
      kana: swapEnding(verb.kana, `${stem}ます`),
      kanji: swapEnding(verb.kanji, `${stem}ます`),
      ruleVi: `Nhóm 1: đổi đuôi hàng う (${last}) → hàng い (${stem}) + ます`,
    };
  }

  if (form === "nai") {
    const stem = GODAN_A[last];
    return {
      kana: swapEnding(verb.kana, `${stem}ない`),
      kanji: swapEnding(verb.kanji, `${stem}ない`),
      ruleVi:
        last === "う"
          ? "Nhóm 1: đuôi う đổi thành わ (không phải あ) + ない"
          : `Nhóm 1: đổi đuôi hàng う (${last}) → hàng あ (${stem}) + ない`,
    };
  }

  if (form === "te" || form === "ta") {
    const isIku = verb.kana === "いく";
    const teEnd = isIku ? "って" : GODAN_TE[last];
    const finalEnd = form === "ta" ? teEnd.replace("て", "た").replace("で", "だ") : teEnd;
    return {
      kana: swapEnding(verb.kana, finalEnd),
      kanji: swapEnding(verb.kanji, finalEnd),
      ruleVi: isIku
        ? `Ngoại lệ của 行く: ${form === "te" ? "行って" : "行った"}`
        : `Nhóm 1: đuôi ${last} → ${finalEnd}`,
    };
  }

  if (form === "potential") {
    const stem = GODAN_E[last];
    return {
      kana: swapEnding(verb.kana, `${stem}る`),
      kanji: swapEnding(verb.kanji, `${stem}る`),
      ruleVi: `Nhóm 1: đổi đuôi hàng う (${last}) → hàng え (${stem}) + る`,
    };
  }

  // passive
  const stem = GODAN_A[last];
  return {
    kana: swapEnding(verb.kana, `${stem}れる`),
    kanji: swapEnding(verb.kanji, `${stem}れる`),
    ruleVi: `Nhóm 1: đổi đuôi hàng う (${last}) → hàng あ (${stem}) + れる`,
  };
}

export function buildConjugationDistractors(
  verb: DrillVerb,
  form: ConjugationForm,
): string[] {
  const target = conjugate(verb, form).kanji;
  const pool = new Set<string>();

  const otherForms: ConjugationForm[] = ["masu", "te", "nai", "ta", "potential", "passive"];
  for (const f of otherForms) {
    if (f !== form) pool.add(conjugate(verb, f).kanji);
  }

  // Thêm lỗi chia nhầm nhóm thường gặp để tăng độ thử thách
  if (verb.group === "godan") {
    if (form === "te") pool.add(swapEnding(verb.kanji, "て"));
    if (form === "nai") pool.add(swapEnding(verb.kanji, "ない"));
    if (form === "masu") pool.add(swapEnding(verb.kanji, "ます"));
    if (verb.kana === "いく" && form === "te") pool.add("行いて");
    if (verb.kana === "いく" && form === "ta") pool.add("行いた");
  } else if (verb.group === "ichidan") {
    if (form === "te") pool.add(swapEnding(verb.kanji, "って"));
    if (form === "nai") pool.add(swapEnding(verb.kanji, "らない"));
    if (form === "masu") pool.add(swapEnding(verb.kanji, "ります"));
  }

  pool.delete(target);
  return [...pool].slice(0, 3);
}
