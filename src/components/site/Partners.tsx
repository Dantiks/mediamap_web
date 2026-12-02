import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { PARTNER_ROWS, type Partner } from "@/lib/partners";
import type { Dictionary, Lang } from "@/lib/i18n";

/*
  Место под баннеры доноров и партнёров.

  Логотипы, а у кого файла нет — подпись: рисовать чужие товарные знаки
  самим нельзя. Как только logo появится в src/lib/partners.ts, подпись
  сменится на картинку, и трогать этот файл не придётся.

  Ряд не карточки, а строка имён: на карточках пустое место под логотип
  читалось бы как незагрузившаяся картинка.
*/

function Plate({
  item,
  external,
  lang,
}: {
  item: Partner;
  external: string;
  lang: Lang;
}) {
  const body = item.logo ? (
    // Высота фиксированная, ширина по картинке: логотипы приходят разных
    // пропорций, и по ширине они разъезжались бы по вертикали.
    // Подпись рядом видна, только когда картинки выключены в версии для
    // слабовидящих: иначе на месте логотипа оставалась бы пустота.
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.logo} alt={item.name} className={`${item.square ? "h-14" : "h-8"} w-auto`} />
      <span className="a11y-image-alt">{item.name}</span>
    </>
  ) : (
    <span>{item.name}</span>
  );

  if (!item.url) {
    return <li className="flex min-h-11 items-center text-sm text-muted">{body}</li>;
  }

  // Внутренние ссылки (например, у фонда — на /media-consult) — Link без
  // target=_blank и без значка «уходит на другой сайт»: значок там
  // соврал бы, а новая вкладка посетителю не нужна. Внешние остаются
  // как были — через <a> с target=_blank.
  const internal = item.url.startsWith("/");
  const classes = "flex min-h-11 items-center gap-1 text-sm text-muted transition-colors hover:text-signal";

  if (internal) {
    return (
      <li>
        <Link href={`/${lang}${item.url}`} className={classes}>
          {body}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <a href={item.url} target="_blank" rel="noopener noreferrer" className={classes}>
        {body}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="sr-only">{external}</span>
      </a>
    </li>
  );
}

export default function Partners({ dict, lang }: { dict: Dictionary; lang: Lang }) {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
        <h2 className="eyebrow">{dict.partners.title}</h2>

        {/* Группы стоят в строку, у каждой подпись сверху и логотипы под ней
            (ноябрь 2026, по просьбе проекта). Раньше подпись стояла слева от
            логотипов, и три группы шли столбиком на всю высоту блока.

            justify-between разводит группы по ширине блока: иначе Доноры и
            Партнёры жмутся слева, а справа остаётся пустая половина. На
            узких экранах flex-wrap переносит группы на новую строку, и
            там место распределять уже не нужно. */}
        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-10 gap-y-8">
          {PARTNER_ROWS.map((row) => (
            <div key={row.id}>
              <p className="text-sm text-muted">{dict.partners[row.id]}</p>
              <ul className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-1">
                {row.items.map((item) => (
                  <Plate
                    key={item.name}
                    item={item}
                    external={dict.a11y.externalLink}
                    lang={lang}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
