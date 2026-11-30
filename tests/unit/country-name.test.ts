import { describe, expect, it } from "vitest";

import { countryNameStream, fixCountryName } from "@/lib/country-name";

describe("название страны в ответах ИИ", () => {
  it("Киргизия во всех падежах", () => {
    expect(fixCountryName("Киргизия — горная страна.")).toBe("Кыргызстан — горная страна.");
    expect(fixCountryName("Мошенники в Киргизии звонят чаще.")).toBe("Мошенники в Кыргызстане звонят чаще.");
    expect(fixCountryName("Президент Киргизии заявил")).toBe("Президент Кыргызстана заявил");
    expect(fixCountryName("из Киргизии в Казахстан")).toBe("из Кыргызстана в Казахстан");
    expect(fixCountryName("поездки по Киргизии")).toBe("поездки по Кыргызстану");
    expect(fixCountryName("Посетить Киргизию")).toBe("Посетить Кыргызстан");
    expect(fixCountryName("граница с Киргизией")).toBe("граница с Кыргызстаном");
    expect(fixCountryName("о Киргизии")).toBe("о Кыргызстане");
  });

  it("Киргизстан и Киргистан", () => {
    expect(fixCountryName("в Киргизстане и Киргистана")).toBe("в Кыргызстане и Кыргызстана");
    expect(fixCountryName("КИРГИЗИЯ")).toBe("КЫРГЫЗСТАН");
  });

  it("Киргизская Республика, но не Киргизская ССР", () => {
    expect(fixCountryName("законы Киргизской Республики")).toBe("законы Кыргызской Республики");
    expect(fixCountryName("в Киргизской ССР в 1980 году")).toBe("в Киргизской ССР в 1980 году");
  });

  it("английский", () => {
    expect(fixCountryName("Scams in Kirghizia and Kirgizstan.")).toBe("Scams in Kyrgyzstan and Kyrgyzstan.");
    expect(fixCountryName("Kyrgyzstan is fine")).toBe("Kyrgyzstan is fine");
  });

  it("цитаты не трогает", () => {
    expect(fixCountryName("В посте сказано «вся Киргизия знает», но в Киргизии это не так.")).toBe(
      "В посте сказано «вся Киргизия знает», но в Кыргызстане это не так.",
    );
    expect(fixCountryName('Автор пишет "Киргизия" — Киргизия')).toBe('Автор пишет "Киргизия" — Кыргызстан');
    expect(fixCountryName("Цитата „Киргизии“ осталась")).toBe("Цитата „Киргизии“ осталась");
  });

  it("правильное не меняет", () => {
    const ok = "Кыргызстан, Кыргызская Республика, кыргызский язык, Бишкек.";
    expect(fixCountryName(ok)).toBe(ok);
    expect(fixCountryName(null)).toBeNull();
  });

  it("поток кусками даёт то же, что целый текст", async () => {
    const text = "Мошенники в Кирги" + "зии звонят. Президент Кирг" + "изии и «Киргизия» в цитате, по Киргизии.";
    const pieces = ["Мошенники в Кирги", "зии звонят. Президент Кирг", "изии и «Киргиз", "ия» в цитате, по Киргизии."];
    const stream = new ReadableStream<string>({
      start(controller) {
        pieces.forEach((piece) => controller.enqueue(piece));
        controller.close();
      },
    }).pipeThrough(countryNameStream());
    let out = "";
    for await (const chunk of stream as unknown as AsyncIterable<string>) out += chunk;
    expect(out).toBe(fixCountryName(text));
    expect(out).toBe("Мошенники в Кыргызстане звонят. Президент Кыргызстана и «Киргизия» в цитате, по Кыргызстану.");
  });
});
