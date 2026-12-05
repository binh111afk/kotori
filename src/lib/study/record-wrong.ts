"use client";

import { createClient } from "@/lib/supabase/client";

export interface WrongItem {
  itemType: "kana" | "vocab" | "kanji";
  itemId: string;
}

/** One lapse per item per practice session. Preserve SRS scheduling fields. */
export async function recordWrongAnswers(userId: string, items: WrongItem[]) {
  const sb = createClient();
  const unique = [...new Map(items.map((item) => [`${item.itemType}:${item.itemId}`, item])).values()];
  await Promise.all(unique.map(async (item) => {
    const { error: insertError } = await sb.from("srs_cards").upsert({
      user_id: userId, item_type: item.itemType, item_id: item.itemId,
    }, { onConflict: "user_id,item_type,item_id", ignoreDuplicates: true });
    if (insertError) { console.warn("Không lưu được từ vừa sai."); return; }
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: card, error } = await sb.from("srs_cards").select("id,lapses,due_at")
        .eq("user_id", userId).eq("item_type", item.itemType).eq("item_id", item.itemId).single();
      if (error || !card) break;
      const dueSoon = new Date(Date.now() + 10 * 60_000).toISOString();
      const { data, error: updateError } = await sb.from("srs_cards")
        .update({ last_practice_correct: false, lapses: card.lapses + 1, due_at: card.due_at < dueSoon ? card.due_at : dueSoon })
        .eq("id", card.id).eq("user_id", userId).eq("lapses", card.lapses).select("id");
      if (!updateError && data?.length) return;
      if (updateError) break;
    }
    console.warn("Chưa cập nhật được số lần sai. Thử lại sau nhé.");
  }));
}
