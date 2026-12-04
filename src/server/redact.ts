import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

import { db } from "@/lib/db";
import { ATTACHMENT_KIND } from "@/lib/enums";
import { mlServiceUrl } from "./ml-service";
import { filePath, put, remove } from "./storage";

/*
  Размытие личных данных на приложенных снимках.

  Правило редакции (декабрь 2026): на сайте у снимков закрыты имена, ники,
  аватарки, лица, телефоны и почты ВСЕХ людей и аккаунтов — авторов,
  комментаторов, лайкнувших, страниц мошенников. Открыты названия СМИ и
  госорганов и лица известных на всю страну людей, когда пост о них.

  Как это делается:
    1. scripts/redact/detect.py находит строки текста (Tesseract) и лица
       (OpenCV) с точными координатами;
    2. ML-сервис (/redact) смотрит на снимок и решает, что из найденного —
       личные данные, и добавляет то, что распознавание пропустило;
    3. здесь из этого собираются прямоугольники и рисуется размытая копия.

  Автоматика — черновик: в панели проверяющий видит прямоугольники, правит
  их и только потом открывает снимок. Посетитель получает только копию,
  оригинал остаётся сотрудникам и самому заявителю.
*/

export type Box = [number, number, number, number];

type Detected = {
  width: number;
  height: number;
  lines: { id: number; text: string; box: Box; words: { text: string; box: Box }[] }[];
  faces: Box[];
  missing: string[];
  error?: string;
};

type Decision = {
  lines: { id: number; text: string }[];
  faces: number[];
  extra: { text: string; box: Box }[];
};

const DETECT = path.join(process.cwd(), "scripts", "redact", "detect.py");

/** Запуск поиска. null — скрипта, python или картинки нет. */
function detect(file: string): Promise<Detected | null> {
  return new Promise((done) => {
    let out = "";
    const child = spawn("python3", [DETECT, file], { stdio: ["ignore", "pipe", "ignore"] });
    const timer = setTimeout(() => child.kill("SIGKILL"), 120_000);
    child.stdout.on("data", (chunk) => (out += chunk));
    child.on("error", () => {
      clearTimeout(timer);
      done(null);
    });
    child.on("close", () => {
      clearTimeout(timer);
      try {
        const parsed = JSON.parse(out) as Detected;
        done(parsed.error || !parsed.width ? null : parsed);
      } catch {
        done(null);
      }
    });
  });
}

async function decide(data: Buffer, mime: string, found: Detected): Promise<Decision | null> {
  const base = mlServiceUrl();
  if (!base) return null;
  try {
    const response = await fetch(`${base}/redact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_base64: data.toString("base64"),
        image_mime: mime,
        width: found.width,
        height: found.height,
        lines: found.lines.map((line) => ({ id: line.id, text: line.text })),
        faces: found.faces.map((box, id) => ({ id, box })),
      }),
      signal: AbortSignal.timeout(150_000),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as Decision;
  } catch {
    return null;
  }
}

const clean = (word: string) => word.toLowerCase().replace(/^[^\p{L}\p{N}@+]+|[^\p{L}\p{N}]+$/gu, "");

/** Из ответа модели — прямоугольники на снимке. */
export function boxesFrom(found: Detected, decision: Decision): Box[] {
  const boxes: Box[] = [];
  const byId = new Map(found.lines.map((line) => [line.id, line]));

  for (const part of decision.lines) {
    const line = byId.get(part.id);
    if (!line) continue;

    // Только сами имена внутри строки, а не всю строку: текст поста
    // размывать незачем. Не нашли слов — закрываем строку целиком.
    const wanted = new Set(part.text.split(/\s+/).map(clean).filter(Boolean));
    const words = line.words.filter((word) => wanted.has(clean(word.text)));
    const hits = words.length ? words.map((word) => word.box) : [line.box];
    boxes.push(...hits);

    // Аватарка: круглая картинка слева от имени. Ставим квадрат с запасом
    // левее первого закрытого слова — если там вообще есть место.
    const first = hits.reduce((a, b) => (b[0] < a[0] ? b : a));
    const side = Math.max(28, Math.round(first[3] * 3.4));
    const left = first[0] - side - Math.round(first[3] * 0.4);
    if (left >= 0 && first[0] < found.width * 0.4) {
      const centre = first[1] + first[3] / 2 + first[3] * 0.4;
      boxes.push([left, Math.max(0, Math.round(centre - side / 2)), side, side]);
    }
  }

  for (const index of decision.faces) {
    const face = found.faces[index];
    if (face) boxes.push(face);
  }

  // Что модель увидела сама. Её координаты приблизительные — запас щедрый.
  for (const item of decision.extra) {
    const [x, y, w, h] = item.box;
    const padX = Math.round(w * 0.15) + 6;
    const padY = Math.round(h * 0.35) + 4;
    boxes.push([x - padX, y - padY, w + padX * 2, h + padY * 2]);
  }

  return boxes.map((box) => fit(box, found.width, found.height)).filter((box) => box[2] > 2 && box[3] > 2);
}

/** Прямоугольник с небольшим запасом и в пределах снимка. */
function fit([x, y, w, h]: Box, width: number, height: number): Box {
  const pad = Math.max(2, Math.round(Math.min(w, h) * 0.2));
  const x0 = Math.max(0, Math.round(x - pad));
  const y0 = Math.max(0, Math.round(y - pad));
  const x1 = Math.min(width, Math.round(x + w + pad));
  const y1 = Math.min(height, Math.round(y + h + pad));
  return [x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
}

/*
  Размытая копия: каждый прямоугольник сначала крупно пикселизуется, потом
  размывается. Одно размытие по Гауссу при желании частично обращают, а
  после пикселизации восстанавливать нечего.
*/
export async function render(source: string, boxes: Box[]): Promise<Buffer> {
  // failOn: "none" — снимки с телефона бывают недописаны в конце («Premature
  // end of JPEG»); браузер их показывает, и мы должны уметь их размыть.
  const image = sharp(source, { failOn: "none" }).rotate();
  const { width = 0, height = 0 } = await image.metadata();
  const base = await image.toBuffer();

  const patches = await Promise.all(
    boxes.map(async ([x, y, w, h]) => {
      const left = Math.max(0, Math.min(x, width - 1));
      const top = Math.max(0, Math.min(y, height - 1));
      const bw = Math.max(1, Math.min(w, width - left));
      const bh = Math.max(1, Math.min(h, height - top));
      const cell = Math.max(6, Math.round(Math.min(bw, bh) / 6));
      const tiny = await sharp(base)
        .extract({ left, top, width: bw, height: bh })
        .resize(Math.max(1, Math.round(bw / cell)), Math.max(1, Math.round(bh / cell)), { kernel: "nearest" })
        .toBuffer();
      const input = await sharp(tiny).resize(bw, bh, { kernel: "nearest" }).blur(Math.max(2, cell / 2)).toBuffer();
      return { input, left, top };
    }),
  );

  return sharp(base).composite(patches).jpeg({ quality: 88 }).toBuffer();
}

/** Сохраняет прямоугольники и копию. Пустой список — копия не нужна. */
export async function applyBoxes(id: string, boxes: Box[], by: "auto" | "manual"): Promise<void> {
  const file = await db.attachment.findUnique({ where: { id }, select: { key: true, redactKey: true } });
  if (!file) return;

  const key = boxes.length ? await put(await render(filePath(file.key), boxes), "jpg") : null;
  await db.attachment.update({
    where: { id },
    data: {
      redactBoxes: JSON.stringify(boxes),
      redactKey: key,
      redactedAt: new Date(),
      redactBy: by,
    },
  });
  if (file.redactKey) await remove(file.redactKey);
}

export type RedactResult = "done" | "skipped" | "failed";

/**
 * Полный автопрогон для одного файла.
 *
 * Ручную правку не затирает: если проверяющий уже поправил прямоугольники,
 * автоматика молчит, пока её не попросят явно (force).
 */
export async function redactAttachment(id: string, { force = false } = {}): Promise<RedactResult> {
  const file = await db.attachment.findUnique({
    where: { id },
    select: { key: true, kind: true, mime: true, redactBy: true },
  });
  if (!file || file.kind !== ATTACHMENT_KIND.IMAGE) return "skipped";
  if (file.redactBy === "manual" && !force) return "skipped";

  const source = filePath(file.key);
  const found = await detect(source);
  if (!found) return "failed";

  const decision = await decide(await readFile(source), file.mime, found);
  if (!decision) return "failed";

  await applyBoxes(id, boxesFrom(found, decision), "auto");
  return "done";
}

/** Все снимки сообщения — после подачи, в фоне. */
export async function redactReport(reportId: number): Promise<void> {
  const files = await db.attachment.findMany({
    where: { reportId, kind: ATTACHMENT_KIND.IMAGE, redactBoxes: null },
    select: { id: true },
  });
  for (const file of files) {
    const result = await redactAttachment(file.id).catch(() => "failed" as const);
    if (result === "failed") console.warn(`размытие: не вышло для файла ${file.id}`);
  }
}

export const parseBoxes = (raw: string | null): Box[] | null => {
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (box): box is Box => Array.isArray(box) && box.length === 4 && box.every((n) => Number.isFinite(n)),
    );
  } catch {
    return [];
  }
};
