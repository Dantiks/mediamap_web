import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Phone } from "lucide-react";

import { CRISIS_CENTERS, EMERGENCY_TEXT, STATE_LINES, telHref, type Line } from "@/lib/emergency";
import { isReadyLanguage, type Lang } from "@/lib/i18n";
import { RESOURCE_GROUPS } from "@/lib/resources";
import { getContent } from "@/server/content";

/*
  Полезные ресурсы: перечень названий и ссылок.

  Все ссылки уводят на чужие сайты, и это сказано и в подводке, и стрелкой
  у каждой. Ставим rel="nofollow": мы за эти сайты не ручаемся, и наш вес в
  поиске им передавать не за что.

  Блок «Экстренная помощь» справа — только на русской и английской версиях
  (просьба проекта, ноябрь 2026). На кыргызской его нет: страница одной
  колонкой, как было раньше.
*/

export const revalidate = 3600;

type Params = { lang: string };

/** Показывать ли блок с телефонами на этом языке. */
const HAS_EMERGENCY = (lang: Lang) => lang !== "ky";

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isReadyLanguage(lang)) return {};
  const dict = await getContent(lang);
  return {
    title: dict.resourcesPage.title,
    description: dict.resourcesPage.lead,
  };
}

export default async function ResourcesPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { lang } = await params;
  if (!isReadyLanguage(lang)) notFound();

  const dict = await getContent(lang);
  const words = dict.resourcesPage;

  const heading = {
    verify: words.groupVerify,
    factcheck: words.groupFactcheck,
    freedom: words.groupFreedom,
  };

  const groups = (
    <div className="max-w-3xl">
      {RESOURCE_GROUPS.map((group) => (
        <section key={group.id} className="mt-10 border-t border-line pt-8 first:mt-0 first:border-t-0 first:pt-0">
          <h2 className="text-2xl">{heading[group.id]}</h2>

          <ul className="mt-5">
            {group.items.map((item) => (
              <li key={item.id} className="border-b border-line py-4">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="group block"
                >
                  <span className="text-lg group-hover:text-signal">
                    {item.name}
                    <ArrowUpRight
                      className="ml-1 inline h-4 w-4 align-baseline text-muted"
                      aria-hidden="true"
                    />
                    <span className="sr-only">{dict.a11y.externalLink}</span>
                  </span>
                </a>
                {words.notes[item.id as keyof typeof words.notes] ? (
                  <p className="mt-1 text-muted">
                    {words.notes[item.id as keyof typeof words.notes]}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="mt-10 border-t border-line pt-8">
        <h2 className="text-xl">{words.localTitle}</h2>
        <p className="mt-2 text-muted">{words.localBody}</p>
      </section>
    </div>
  );

  // На кыргызском блока нет — страница одной колонкой, как раньше.
  if (!HAS_EMERGENCY(lang)) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <h1 className="text-3xl sm:text-4xl">{words.title}</h1>
          <p className="mt-4 text-lg text-muted">{words.lead}</p>
          <div className="mt-10 border-t border-line pt-8">{groups}</div>
        </div>
      </div>
    );
  }

  /*
    Две колонки на ru и en: слева ресурсы, справа — красная плашка с
    телефонами. Номер важнее ссылки, поэтому он на видном месте; на
    телефоне блок идёт сразу под заголовком, не в конце страницы.
  */
  const emergency = EMERGENCY_TEXT[lang];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-10">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_28rem] xl:grid-cols-[minmax(0,1fr)_32rem]">
        <header className="max-w-3xl lg:col-start-1">
          <h1 className="text-3xl sm:text-4xl">{words.title}</h1>
          <p className="mt-4 text-lg text-muted">{words.lead}</p>
        </header>

        <aside
          id="help"
          aria-labelledby="help-title"
          className="scroll-mt-24 self-start rounded-xs bg-signal p-5 text-surface sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <h2 id="help-title" className="flex items-center gap-2 text-2xl text-surface">
            <Phone className="h-5 w-5" aria-hidden="true" />
            {words.helpTitle}
          </h2>
          <p className="mt-3 text-lg font-medium">{emergency.lead}</p>

          <h3 className="eyebrow mt-6 !text-surface/85">{emergency.state}</h3>
          <LineList lines={STATE_LINES} lang={lang} />

          <h3 className="eyebrow mt-8 !text-surface/85">{emergency.crisis}</h3>
          <LineList lines={CRISIS_CENTERS} lang={lang} />

          <p className="mt-6 border-t border-surface/40 pt-4">{emergency.closing}</p>
        </aside>

        <div className="lg:col-start-1">{groups}</div>
      </div>
    </div>
  );
}

/*
  Список служб: название, пояснение и номера.

  Номер — ссылка tel: на телефоне набирается нажатием; обёрнут в nowrap,
  чтобы «(0312) 51-26-40» не рвалось посередине.
*/
function LineList({ lines, lang }: { lines: Line[]; lang: Lang }) {
  return (
    <ul className="mt-2 divide-y divide-surface/30 border-y border-surface/30">
      {lines.map((line) => (
        <li key={line.name.ru} className="flex flex-col gap-1 py-3">
          <p className="font-medium">{line.name[lang]}</p>
          {line.what ? <p className="text-sm text-surface/90">{line.what[lang]}</p> : null}
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            {line.phones.map((phone) => (
              <a
                key={phone.label}
                href={telHref(phone.label)}
                className="inline-flex min-h-11 items-center whitespace-nowrap font-mono text-xl font-medium underline-offset-4 hover:underline sm:min-h-8"
              >
                {phone.label}
                {phone.note ? (
                  <span className="ml-1.5 font-sans text-sm font-normal text-surface/90">{phone.note[lang]}</span>
                ) : null}
              </a>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
