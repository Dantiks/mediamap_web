/**
 * Разобрать на личные данные все снимки, которые ещё не разбирали.
 *
 * Запуск на сервере, один раз после выкладки размытия (декабрь 2026) и
 * по необходимости потом:
 *   npx tsx scripts/redact-all.ts            — только не разобранные
 *   npx tsx scripts/redact-all.ts --force    — все, кроме ручной правки
 */
// Настройки сайта (адрес ML-сервиса, база) — сам скрипт их не видит:
// сервис получает их из systemd, а здесь читаем .env явно.
import "dotenv/config";

import { db } from "../src/lib/db";
import { ATTACHMENT_KIND } from "../src/lib/enums";
import { redactAttachment } from "../src/server/redact";

async function main() {
  const force = process.argv.includes("--force");
  const files = await db.attachment.findMany({
    where: {
      kind: ATTACHMENT_KIND.IMAGE,
      ...(force ? { NOT: { redactBy: "manual" } } : { redactBoxes: null }),
    },
    select: { id: true, report: { select: { publicId: true } } },
    orderBy: { createdAt: "asc" },
  });

  console.log(`снимков: ${files.length}`);
  let done = 0;
  let failed = 0;
  for (const file of files) {
    const result = await redactAttachment(file.id, { force: false }).catch(() => "failed" as const);
    if (result === "done") done += 1;
    if (result === "failed") failed += 1;
    console.log(`${file.report.publicId} ${file.id} → ${result}`);
  }
  console.log(`готово: ${done}, не вышло: ${failed}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
