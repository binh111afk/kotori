import { describe, expect, it } from "vitest";
import { conjugate, DRILL_VERBS } from "@/lib/study/conjugation";

const byId = (id: string) => DRILL_VERBS.find((v) => v.id === id)!;

describe("conjugate", () => {
  it("chia đúng động từ nhóm 1 (Godan) các đuôi phổ biến", () => {
    expect(conjugate(byId("kaku"), "te").kanji).toBe("書いて");
    expect(conjugate(byId("oyogu"), "te").kanji).toBe("泳いで");
    expect(conjugate(byId("yomu"), "te").kanji).toBe("読んで");
    expect(conjugate(byId("matsu"), "te").kanji).toBe("待って");
    expect(conjugate(byId("hanasu"), "te").kanji).toBe("話して");
    expect(conjugate(byId("kau"), "nai").kanji).toBe("買わない");
    expect(conjugate(byId("kaku"), "potential").kanji).toBe("書ける");
    expect(conjugate(byId("kaku"), "passive").kanji).toBe("書かれる");
  });

  it("xử lý đúng ngoại lệ 行く → 行って / 行った", () => {
    expect(conjugate(byId("iku"), "te").kanji).toBe("行って");
    expect(conjugate(byId("iku"), "ta").kanji).toBe("行った");
    expect(conjugate(byId("iku"), "masu").kanji).toBe("行きます");
  });

  it("chia đúng động từ nhóm 2 (Ichidan)", () => {
    expect(conjugate(byId("taberu"), "masu").kanji).toBe("食べます");
    expect(conjugate(byId("taberu"), "te").kanji).toBe("食べて");
    expect(conjugate(byId("taberu"), "nai").kanji).toBe("食べない");
    expect(conjugate(byId("taberu"), "ta").kanji).toBe("食べた");
    expect(conjugate(byId("taberu"), "potential").kanji).toBe("食べられる");
  });

  it("chia đúng động từ bất quy tắc する và 来る", () => {
    expect(conjugate(byId("suru"), "masu").kanji).toBe("します");
    expect(conjugate(byId("benkyou"), "te").kanji).toBe("勉強して");
    expect(conjugate(byId("suru"), "potential").kanji).toBe("できる");
    expect(conjugate(byId("kuru"), "nai").kana).toBe("こない");
    expect(conjugate(byId("kuru"), "te").kana).toBe("きて");
    expect(conjugate(byId("kuru"), "masu").kana).toBe("きます");
  });
});
