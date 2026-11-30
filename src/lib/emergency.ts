import type { Lang } from "./i18n/languages";

/*
  Экстренная помощь: телефоны служб и кризисных центров.

  Список прислала редакция (ноябрь 2026). Номера — данные, а не текст, поэтому
  лежат здесь, а не в словаре: правка номера не должна зависеть от того, на
  каком языке её делали. Подписи — на трёх языках рядом с номером.

  Стоит наверху «Полезных ресурсов» (/resources#help): страница о том, куда
  идти, а человеку в опасности нужен не разбор фейка, а номер.
*/

type Words = Record<Lang, string>;

export type Phone = {
  /** Как написано: «102», «(0312) 51-26-40». */
  label: string;
  /** Пометка рядом с номером: WhatsApp. */
  note?: Words;
};

export type Line = {
  phones: Phone[];
  name: Words;
  what?: Words;
};

/** tel: для номера — короткие как есть, местные с кодом страны. */
export function telHref(label: string): string {
  const digits = label.replace(/\D/g, "");
  if (digits.length <= 4) return `tel:${digits}`;
  if (digits.startsWith("996")) return `tel:+${digits}`;
  return `tel:+996${digits.replace(/^0/, "")}`;
}

const WA: Words = { ru: "WhatsApp", ky: "WhatsApp", en: "WhatsApp" };

export const STATE_LINES: Line[] = [
  {
    phones: [{ label: "102" }],
    name: { ru: "Милиция", ky: "Милиция", en: "Police" },
    what: {
      ru: "Выезд на место, фиксация правонарушения и выдача охранного ордера.",
      ky: "Окуя болгон жерге чыгат, укук бузууну катталат жана коргоо ордерин берет.",
      en: "Comes to the scene, records the offence and issues a protection order.",
    },
  },
  {
    phones: [{ label: "112" }],
    name: {
      ru: "Единая служба экстренного реагирования МЧС",
      ky: "ӨКМнин (Өзгөчө кырдаалдар министрлиги) бирдиктүү шашылыш жооп кайтаруу кызматы",
      en: "Unified emergency service (Ministry of Emergency Situations)",
    },
  },
  {
    phones: [{ label: "5200" }],
    name: {
      ru: "Горячая линия Минтруда",
      ky: "Эмгек министрлигинин кайгуул линиясы",
      en: "Ministry of Labour hotline",
    },
    what: {
      ru: "Круглосуточная, бесплатная и анонимная линия для пострадавших от семейного насилия и торговли людьми: психологи, консультации по убежищам, медпомощи и защите прав.",
      ky: "Үй-бүлөлүк зордук-зомбулуктан жана адам сатуудан жабыркагандар үчүн тынымсыз иштеген, акысыз жана анонимдүү линия: психологдор, жашыруун пана жай, медициналык жардам жана укукту коргоо боюнча кеңештер.",
      en: "For survivors of domestic violence and human trafficking: psychologists, shelters, medical help, legal protection. 24/7, free and anonymous.",
    },
  },
  {
    phones: [{ label: "111" }],
    name: {
      ru: "Телефон доверия для детей и подростков",
      ky: "Балдар жана өспүрүмдөр үчүн ишеним телефону",
      en: "Helpline for children and teenagers",
    },
    what: {
      ru: "Круглосуточно и бесплатно.",
      ky: "Тынымсыз иштейт, акысыз.",
      en: "24/7 and free.",
    },
  },
  {
    phones: [{ label: "114" }],
    name: {
      ru: "Горячая линия бесплатной юридической помощи",
      ky: "Акысыз юридикалык жардам берүүчү кайгуул линиясы",
      en: "Free legal aid",
    },
  },
  {
    phones: [{ label: "115" }, { label: "0999-000-115", note: WA }, { label: "0554-999-222", note: WA }],
    name: {
      ru: "Горячая линия Омбудсмена (Акыйкатчы)",
      ky: "Акыйкатчынын (Омбудсмендин) кайгуул линиясы",
      en: "Ombudsman (Akyikatchy) hotline",
    },
  },
];

const BISHKEK: Words = { ru: "Бишкек", ky: "Бишкек", en: "Bishkek" };

export const CRISIS_CENTERS: Line[] = [
  {
    phones: [{ label: "(0312) 51-26-40" }, { label: "(0501) 51-26-40" }, { label: "(0551) 31-64-66" }],
    name: { ru: "Кризисный центр «Сезим»", ky: "«Сезим» кризистик борбору", en: "Sezim crisis centre" },
    what: BISHKEK,
  },
  {
    phones: [{ label: "(0312) 65-37-38" }, { label: "(0707) 65-37-38", note: WA }],
    name: {
      ru: "Муниципальный кризисный центр «Аялзат»",
      ky: "«Аялзат» муниципалдык кризистик борбору",
      en: "Ayalzat municipal crisis centre",
    },
    what: BISHKEK,
  },
  {
    phones: [{ label: "(0709) 71-03-20" }, { label: "(0555) 90-06-98" }],
    name: { ru: "Кризисный центр «Шанс»", ky: "«Шанс» кризистик борбору", en: "Shans crisis centre" },
    what: BISHKEK,
  },
  {
    phones: [{ label: "(0312) 44-25-10" }, { label: "(0312) 54-29-34" }],
    name: {
      ru: "Центр помощи детям, пострадавшим от насилия",
      ky: "Зордук-зомбулуктан жабыркаган балдарга жардам берүү борбору",
      en: "Centre for children affected by violence",
    },
    what: BISHKEK,
  },
  {
    phones: [{ label: "(0550) 23-13-29" }],
    name: { ru: "«Ак-Журок»", ky: "«Ак-Жүрөк»", en: "Ak-Zhurok" },
    what: { ru: "Ош", ky: "Ош", en: "Osh" },
  },
  {
    phones: [{ label: "(0776) 38-07-77" }],
    name: { ru: "«Аруулан»", ky: "«Аруулан»", en: "Aruulan" },
    what: { ru: "Ош", ky: "Ош", en: "Osh" },
  },
  {
    phones: [{ label: "(0772) 32-89-60" }],
    name: { ru: "«Энсан — Диамонд»", ky: "«Энсан — Диамонд»", en: "Ensan — Diamond" },
    what: { ru: "Ош", ky: "Ош", en: "Osh" },
  },
  {
    phones: [{ label: "(0706) 38-36-37" }],
    name: { ru: "«Мээрман»", ky: "«Мээрман»", en: "Meerman" },
    what: { ru: "Каракол, Иссык-Куль", ky: "Каракол, Ысык-Көл", en: "Karakol, Issyk-Kul" },
  },
  {
    phones: [{ label: "(0709) 69-45-50" }],
    name: { ru: "«Алтынай»", ky: "«Алтынай»", en: "Altynai" },
    what: { ru: "Чолпон-Ата, Иссык-Куль", ky: "Чолпон-Ата, Ысык-Көл", en: "Cholpon-Ata, Issyk-Kul" },
  },
];

/** Подписи блока: вступление и названия двух списков. */
export const EMERGENCY_TEXT: Record<
  Lang,
  { lead: string; state: string; crisis: string; closing: string }
> = {
  ru: {
    lead: "В Кыргызстане в случае угрозы жизни и здоровью немедленно звоните по следующим номерам:",
    state: "Государственные и экстренные линии",
    crisis: "Кризисные центры (убежище, психологи и юристы)",
    closing:
      "Если вам или вашим близким причинили физический вред, обязательно вызовите скорую помощь (103) или обратитесь в травмпункт, чтобы оказать помощь и официально зафиксировать побои.",
  },
  ky: {
    lead: "Кыргызстанда өмүргө жана ден соолукка коркунуч жаралганда, төмөнкү номерлерге дароо чалыңыз:",
    state: "Мамлекеттик жана өзгөчө кырдаалдагы линиялар",
    crisis: "Кризистик борборлор (пана жай, психологдор жана юристтер)",
    closing:
      "Эгер сизге же жакындарыңызга физикалык зыян келтирилсе, сөзсүз түрдө тез жардам (103) чакырыңыз же травмпунктка кайрылыңыз, ошондо жардам көрсөтүлөт жана денеге келтирилген зыян расмий түрдө катталат.",
  },
  en: {
    lead: "In Kyrgyzstan, if your life or health is in danger, call these numbers immediately:",
    state: "State and emergency lines",
    crisis: "Crisis centres (shelter, psychologists and lawyers)",
    closing:
      "If you or your loved ones have been physically harmed, call an ambulance (103) or go to an emergency clinic to get treatment and have the injuries officially recorded.",
  },
};
