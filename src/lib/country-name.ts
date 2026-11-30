/*
  Название страны в текстах, которые пишет машина.

  Модель и машинный перевод то и дело пишут «Киргизия», «Киргизстан»,
  «Kirghizia» — устаревшие или неверные названия. Редакция решила (ноябрь
  2026): в ответах ИИ на сайте страна всегда «Кыргызстан» или «Кыргызская
  Республика». Исключение — цитаты: если в посте написано «Киргизия», в
  кавычках оно так и остаётся, иначе мы бы переписали чужие слова.

  Правило стоит и в подсказке для модели, а здесь — страховка на выходе:
  модель правило иногда забывает, а машинный перевод его не знает вовсе.

  Только тексты, написанные машиной: разбор, заголовок-черновик, перевод,
  ответ ассистента. Слова людей — заявителя, модератора — не трогаем.

  «Киргизская ССР» — историческое название, оно не меняется: правим только
  «Киргизская Республика» и названия страны, а не прилагательное вообще.
*/

const LETTER = "\\p{L}";

/** «в Киргизии» → предложный, «к Киргизии» → дательный, остальное → родительный. */
const PREPOSITIONAL = new Set(["в", "во", "о", "об", "обо", "при", "на"]);
const DATIVE = new Set(["к", "ко", "по"]);

// Киргизия, Киргизии, Киргизию, Киргизией; заодно «Кыргызия» и «Киргизия»
// через «с». Перед словом — необязательный предлог: от него зависит падеж.
const COUNTRY_IA = new RegExp(
  `(?<![${LETTER}])(?:([${LETTER}]+)(\\s+))?([КK])([иы])рги[зс]и(я|и|ю|ей|ею)(?![${LETTER}])`,
  "giu",
);

// Киргизстан, Киргистан, Киргизстана… — стем меняем, окончание оставляем.
const COUNTRY_STAN = new RegExp(`(?<![${LETTER}])([К])иргиз?стан(?=[${LETTER}]*)`, "giu");

// Киргизская Республика во всех падежах.
const REPUBLIC = new RegExp(`(?<![${LETTER}])([К])иргизск(ая|ой|ую|ою)(\\s+)(Республик)`, "giu");

const ENGLISH = /(?<![A-Za-z])(Kirghizia|Kirgizia|Kyrgyzia|Kirghizstan|Kirgizstan|Kirgistan|Kirgyzstan|Kyrgystan)(?![A-Za-z])/gi;

const upper = (sample: string, word: string) =>
  sample.length > 1 && sample === sample.toUpperCase() ? word.toUpperCase() : word;

function fixPlain(text: string): string {
  return text
    .replace(COUNTRY_IA, (whole, before: string | undefined, gap: string | undefined, k: string, _vowel: string, ending: string) => {
      const prep = before?.toLowerCase();
      let word: string;
      const tail = ending.toLowerCase();
      if (tail === "я" || tail === "ю") word = "Кыргызстан";
      else if (tail === "ей" || tail === "ею") word = "Кыргызстаном";
      else if (prep && PREPOSITIONAL.has(prep)) word = "Кыргызстане";
      else if (prep && DATIVE.has(prep)) word = "Кыргызстану";
      else word = "Кыргызстана";

      const original = whole.slice((before ?? "").length + (gap ?? "").length);
      const fixed = upper(original, k === k.toLowerCase() ? word.toLowerCase() : word);
      return `${before ?? ""}${gap ?? ""}${fixed}`;
    })
    .replace(COUNTRY_STAN, (whole: string) => upper(whole, "Кыргызстан"))
    .replace(REPUBLIC, (_whole, k: string, ending: string, gap: string, republic: string) =>
      `${k === "К" ? "Кыргызск" : "кыргызск"}${ending}${gap}${republic}`,
    )
    .replace(ENGLISH, (whole: string) => upper(whole, "Kyrgyzstan"));
}

/*
  Цитаты — в «ёлочках», “лапках”, „немецких“ и "прямых" кавычках. Текст
  внутри не трогаем. Незакрытая кавычка тянется до конца текста: лучше не
  поправить хвост, чем переписать чужую цитату.
*/
const QUOTES: Record<string, string> = { "«": "»", "“": "”", "„": "“", '"': '"' };

/** Делит текст на куски: [текст, цитата, текст, …]. Нечётные — цитаты. */
function splitQuotes(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let i = 0;
  while (i < text.length) {
    const close = QUOTES[text[i]];
    if (!close) {
      i += 1;
      continue;
    }
    parts.push(text.slice(start, i));
    // «„…“» и «“…”»: закрывающая „немецкой“ совпадает с открывающей “лапкой”.
    const alt = text[i] === "„" ? "”" : null;
    let end = i + 1;
    while (end < text.length && text[end] !== close && text[end] !== alt) end += 1;
    parts.push(text.slice(i, Math.min(end + 1, text.length)));
    i = end + 1;
    start = i;
  }
  parts.push(text.slice(start));
  return parts;
}

/** Правит название страны во всём тексте, кроме цитат. */
export function fixCountryName(text: string): string;
export function fixCountryName(text: string | null): string | null;
export function fixCountryName(text: string | null | undefined): string | null | undefined;
export function fixCountryName(text: string | null | undefined): string | null | undefined {
  if (!text) return text;
  // Быстрый выход: в подавляющем большинстве текстов править нечего.
  if (!/[КK][иы]рги|Kirg|Kirgh|Kyrgyzia|Kyrgystan|Kirgy/i.test(text)) return text;
  return splitQuotes(text)
    .map((part, index) => (index % 2 === 1 ? part : fixPlain(part)))
    .join("");
}

/*
  То же для текста, который приходит кусками (ответ ассистента в потоке).

  Отдаём только до последнего пробела: слово «Киргизии» может разрезаться
  посередине, а падеж зависит от слова перед ним — оно уже позади, поэтому
  обработанное начало при дописывании не меняется.
*/
export function countryNameStream(): TransformStream<string, string> {
  let raw = "";
  let sent = 0;
  const emit = (text: string, controller: TransformStreamDefaultController<string>) => {
    const fixed = fixCountryName(text);
    if (fixed.length > sent) controller.enqueue(fixed.slice(sent));
    sent = fixed.length;
  };

  return new TransformStream<string, string>({
    transform(chunk, controller) {
      raw += chunk;
      const cut = Math.max(raw.lastIndexOf(" "), raw.lastIndexOf("\n"));
      if (cut > 0) emit(raw.slice(0, cut), controller);
    },
    flush(controller) {
      emit(raw, controller);
    },
  });
}
