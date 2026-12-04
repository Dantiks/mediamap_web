import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({ db: {} }));

import { boxesFrom, parseBoxes } from "@/server/redact";

const found = {
  width: 540,
  height: 840,
  missing: [],
  faces: [[300, 150, 160, 160]] as [number, number, number, number][],
  lines: [
    {
      id: 0,
      text: "Salkyn Talantbekova » Садыр Жапаров",
      box: [53, 12, 213, 12] as [number, number, number, number],
      words: [
        { text: "Salkyn", box: [53, 12, 50, 12] as [number, number, number, number] },
        { text: "Talantbekova", box: [106, 12, 80, 12] as [number, number, number, number] },
        { text: "»", box: [190, 12, 6, 12] as [number, number, number, number] },
        { text: "Садыр", box: [200, 12, 30, 12] as [number, number, number, number] },
        { text: "Жапаров", box: [233, 12, 33, 12] as [number, number, number, number] },
      ],
    },
  ],
};

describe("прямоугольники размытия", () => {
  it("закрывает только имя, а не всю строку, и аватарку слева", () => {
    const boxes = boxesFrom(found, {
      lines: [{ id: 0, text: "Salkyn Talantbekova" }],
      faces: [],
      extra: [],
    });
    // два слова + аватарка
    expect(boxes).toHaveLength(3);
    // ни один прямоугольник не заходит на «Садыр Жапаров»
    expect(boxes.every(([x, , w]) => x + w <= 200)).toBe(true);
    // аватарка — левее имени
    expect(boxes.some(([x, , w]) => x < 20 && w >= 28)).toBe(true);
  });

  it("лица и области от модели — с запасом и в пределах снимка", () => {
    const boxes = boxesFrom(found, {
      lines: [],
      faces: [0],
      extra: [{ text: "Ажибекова", box: [500, 820, 100, 40] }],
    });
    expect(boxes).toHaveLength(2);
    for (const [x, y, w, h] of boxes) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(540);
      expect(y + h).toBeLessThanOrEqual(840);
    }
  });

  it("не нашли слов — закрывает строку целиком", () => {
    const boxes = boxesFrom(found, { lines: [{ id: 0, text: "Kundu" }], faces: [], extra: [] });
    expect(boxes[0][2]).toBeGreaterThanOrEqual(213);
  });

  it("разбор сохранённого списка", () => {
    expect(parseBoxes(null)).toBeNull();
    expect(parseBoxes("[]")).toEqual([]);
    expect(parseBoxes("[[1,2,3,4],[\"x\"],[5,6,7]]")).toEqual([[1, 2, 3, 4]]);
    expect(parseBoxes("мусор")).toEqual([]);
  });
});
