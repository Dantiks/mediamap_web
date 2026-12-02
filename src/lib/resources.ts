/*
  Полезные ресурсы: название и ссылка.

  Пояснения к каждому лежат в словаре (resourcesPage.notes.<id>) — их правят
  через панель, а адреса и порядок здесь: адрес не текст, и переводить его
  на два языка незачем.

  Международные ресурсы подобраны мной, это черновик. Кыргызстанские
  (последние восемь в группе freedom) прислала редакция в ноябре 2026: ссылки и порядок её, а
  пояснения написаны по тому, что сказано на самих сайтах. У ресурса без
  пояснения (ca-mediators.net — сайт не открылся) строки под названием нет.
*/

export type Resource = {
  /** Ключ пояснения в словаре. */
  id: string;
  name: string;
  url: string;
};

export type ResourceGroup = {
  id: "verify" | "factcheck" | "freedom";
  items: Resource[];
};

export const RESOURCE_GROUPS: ResourceGroup[] = [
  {
    id: "verify",
    items: [
      {
        id: "factCheckExplorer",
        name: "Google Fact Check Explorer",
        url: "https://toolbox.google.com/factcheck/explorer",
      },
      { id: "tineye", name: "TinEye", url: "https://tineye.com" },
      { id: "bellingcat", name: "Bellingcat", url: "https://www.bellingcat.com" },
      { id: "haveIBeenPwned", name: "Have I Been Pwned", url: "https://haveibeenpwned.com" },
    ],
  },
  {
    id: "factcheck",
    items: [
      {
        id: "ifcn",
        name: "International Fact-Checking Network",
        url: "https://www.poynter.org/ifcn/",
      },
      { id: "factcheckOrg", name: "FactCheck.org", url: "https://www.factcheck.org" },
      { id: "snopes", name: "Snopes", url: "https://www.snopes.com" },
    ],
  },
  {
    id: "freedom",
    items: [
      {
        id: "cpj",
        name: "Committee to Protect Journalists",
        url: "https://cpj.org",
      },
      { id: "article19", name: "ARTICLE 19", url: "https://www.article19.org" },
      { id: "internews", name: "Internews", url: "https://internews.org" },
      { id: "mediaPolicy", name: "Институт Медиа Полиси", url: "https://media.kg" },
      { id: "journalists", name: "Журналисты", url: "https://journalist.kg" },
      { id: "mediaSabak", name: "Медиасабак", url: "https://mediasabak.org" },
      { id: "communityMedia", name: "Жамааттык медиа", url: "https://kyrgyzmedia.kg" },
      { id: "aikyn", name: "Коалиция «Айкын Санарип»", url: "https://aikyn.org" },
      {
        id: "caMediators",
        // Настоящее имя лежит в словаре (resourcesPage.titles): название у
        // организации по-русски, по-английски и по-кыргызски разные. Здесь
        // стоит нейтральный запасной вариант на случай, если словарь не
        // ответил.
        name: "Школа миротворчества и медиатехнологий",
        url: "https://www.ca-mediators.net",
      },
      {
        id: "cybertor",
        name: "Cybertor.kg — МВД, кибербезопасность",
        url: "https://www.instagram.com/cybertor.kg/",
      },
      { id: "ombudsman", name: "Акыйкатчы (Омбудсмен)", url: "https://ombudsman.kg" },
    ],
  },
];
