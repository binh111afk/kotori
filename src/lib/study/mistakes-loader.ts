import { createClient } from "@/lib/supabase/server";
import kana from "@/content/kana.json";
import vocab from "@/content/vocab-n5.json";
import kanji from "@/content/kanji-n5.json";

export interface MistakeItem {
  id: string;
  itemType: string;
  jp: string;
  reading: string;
  meaning: string;
  context: string | null;
  href: string;
  lapses: number;
  practiced: boolean;
  distractors: string[];
}

export function distinctDistractors(answer: string, candidates: string[]) {
  return [...new Set(candidates)].filter((value) => value && value !== answer).slice(0, 3);
}

export async function loadMistakeItems(userId: string, ids?: string[], pendingOnly = false): Promise<MistakeItem[]> {
  const sb = await createClient();
  let query = sb.from("srs_cards").select("id,item_type,item_id,lapses,last_practice_correct")
    .eq("user_id", userId).gte("lapses", 2).order("lapses", { ascending: false }).order("id").limit(100);
  if (ids) query = query.in("id", ids);
  if (pendingOnly) query = query.or("last_practice_correct.is.null,last_practice_correct.eq.false");
  const { data: cards, error } = await query;
  if (error) throw new Error("Chưa tải được sổ từ. Bạn thử lại nhé.");
  const idsFor = (type: string) => (cards ?? []).filter((card) => card.item_type === type).map((card) => card.item_id);
  const [words, characters, savedWords] = await Promise.all([
    idsFor("vocab").length ? sb.from("vocab").select("id,kana,kanji,romaji,meaning_vi,unit_id,example_jp").in("id", idsFor("vocab")) : { data: [], error: null },
    idsFor("kanji").length ? sb.from("kanji").select("id,char,meaning_vi,on_reading,kun_reading").in("id", idsFor("kanji")) : { data: [], error: null },
    idsFor("reading_word").length ? sb.from("reading_words").select("id,jp,reading,meaning,context,lesson_id").eq("user_id", userId).in("id", idsFor("reading_word")) : { data: [], error: null },
  ]);
  if (words.error || characters.error || savedWords.error) throw new Error("Chưa tải được nội dung từ. Bạn thử lại nhé.");
  const wordMap = new Map((words.data ?? []).map((word) => [word.id, word]));
  const kanjiMap = new Map((characters.data ?? []).map((word) => [word.id, word]));
  const readingMap = new Map((savedWords.data ?? []).map((word) => [word.id, word]));
  return (cards ?? []).flatMap((card): MistakeItem[] => {
    const k = kana.items.find((k) => k.char === card.item_id);
    const v = wordMap.get(card.item_id);
    const c = kanjiMap.get(card.item_id);
    const r = readingMap.get(card.item_id);
    const jp = card.item_type === "kana" ? k?.char : card.item_type === "kanji" ? c?.char : card.item_type === "reading_word" ? r?.jp : v?.kanji || v?.kana;
    const meaning = card.item_type === "kana" ? k?.romaji : card.item_type === "kanji" ? c?.meaning_vi : card.item_type === "reading_word" ? r?.meaning : v?.meaning_vi;
    if (!jp || !meaning) return [];
    const candidates = card.item_type === "kana" ? kana.items.map((item) => item.romaji) : card.item_type === "kanji" ? kanji.items.map((item) => item.meaning_vi) : vocab.words.map((word) => word.meaning_vi);
    const distractors = distinctDistractors(meaning, candidates);
    if (distractors.length !== 3) return [];
    return [{ id: card.id, itemType: card.item_type, jp, meaning, reading: r?.reading || v?.kana || c?.kun_reading?.[0] || k?.romaji || "", context: r?.context || v?.example_jp || null,
      href: r ? `/doc/${r.lesson_id}` : c ? "/kanji" : k ? `/hoc/${k.unit_id}` : `/hoc/${v?.unit_id}`,
      lapses: card.lapses, practiced: card.last_practice_correct === true, distractors }];
  });
}
