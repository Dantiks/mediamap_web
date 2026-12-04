"use client";

import { useRef, useState } from "react";

import { rerunRedaction, saveRedaction } from "@/server/moderation-actions";

/*
  Редактор размытия снимка.

  Красные прямоугольники — что будет размыто на сайте. Их сначала ставит
  автоматика (имена, ники, аватарки, лица, телефоны), проверяющий правит:
    * провести мышью по снимку — добавить прямоугольник;
    * нажать на прямоугольник — убрать его.
  «Как увидит посетитель» показывает готовую размытую копию — её и
  получит сайт, оригинал наружу не уходит.

  Координаты хранятся в пикселях самого снимка, а рисуются в процентах —
  так рамки стоят на месте при любой ширине окна.
*/

type Box = [number, number, number, number];

export default function RedactEditor({
  id,
  name,
  boxes: initial,
  by,
}: {
  id: string;
  name: string;
  boxes: Box[] | null;
  by: string | null;
}) {
  const [boxes, setBoxes] = useState<Box[]>(initial ?? []);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [draft, setDraft] = useState<Box | null>(null);
  const [preview, setPreview] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  const changed = JSON.stringify(boxes) !== JSON.stringify(initial ?? []);

  /** Точка мыши — в пикселях снимка. */
  const point = (event: React.PointerEvent) => {
    const rect = frame.current!.getBoundingClientRect();
    const scale = natural ? natural.w / rect.width : 1;
    return {
      x: Math.round((event.clientX - rect.left) * scale),
      y: Math.round((event.clientY - rect.top) * scale),
    };
  };

  const box = (a: { x: number; y: number }, b: { x: number; y: number }): Box => [
    Math.min(a.x, b.x),
    Math.min(a.y, b.y),
    Math.abs(a.x - b.x),
    Math.abs(a.y - b.y),
  ];

  const pct = ([x, y, w, h]: Box) =>
    natural
      ? {
          left: `${(x / natural.w) * 100}%`,
          top: `${(y / natural.h) * 100}%`,
          width: `${(w / natural.w) * 100}%`,
          height: `${(h / natural.h) * 100}%`,
        }
      : { display: "none" };

  const status =
    initial === null
      ? "Ещё не разобран на личные данные — на сайте не покажется, пока не сохраните размытие."
      : by === "manual"
        ? `Поправлено вручную: ${initial.length} обл.`
        : `Автоматика нашла: ${initial.length} обл. Проверьте и поправьте.`;

  return (
    <div className="redact">
      <p className="note">{status}</p>

      <div
        ref={frame}
        className={`redact-frame${preview ? " preview" : ""}`}
        onPointerDown={(event) => {
          if (preview || (event.target as HTMLElement).dataset.box) return;
          event.preventDefault();
          (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
          start.current = point(event);
          setDraft(null);
        }}
        onPointerMove={(event) => {
          if (!start.current) return;
          setDraft(box(start.current, point(event)));
        }}
        onPointerUp={(event) => {
          if (!start.current) return;
          const made = box(start.current, point(event));
          start.current = null;
          setDraft(null);
          if (made[2] > 4 && made[3] > 4) setBoxes((list) => [...list, made]);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview ? `/api/attachments/${id}?v=public&r=${Date.now()}` : `/api/attachments/${id}`}
          alt={name}
          draggable={false}
          onLoad={(event) => {
            const img = event.currentTarget;
            if (!preview) setNatural({ w: img.naturalWidth, h: img.naturalHeight });
          }}
        />
        {preview
          ? null
          : boxes.map((item, index) => (
              <button
                key={`${item.join("-")}-${index}`}
                type="button"
                data-box="1"
                className="redact-box"
                style={pct(item)}
                title="Убрать это размытие"
                aria-label="Убрать это размытие"
                onClick={() => setBoxes((list) => list.filter((_, i) => i !== index))}
              />
            ))}
        {draft && !preview ? <span className="redact-box draft" style={pct(draft)} /> : null}
      </div>

      <p className="note">
        Проведите мышью по снимку, чтобы закрыть ещё что-то. Нажмите на красный
        прямоугольник, чтобы убрать его.
      </p>

      <div className="actions">
        <form action={saveRedaction}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="boxes" value={JSON.stringify(boxes)} />
          <button type="submit" className={changed || initial === null ? "primary" : undefined}>
            Сохранить размытие
          </button>
        </form>
        <button type="button" onClick={() => setPreview((value) => !value)} disabled={changed}>
          {preview ? "Вернуться к правке" : "Как увидит посетитель"}
        </button>
        <form action={rerunRedaction}>
          <input type="hidden" name="id" value={id} />
          <button type="submit" className="danger">
            Найти заново автоматически
          </button>
        </form>
        {changed ? <span className="note">Есть несохранённые изменения</span> : null}
      </div>
    </div>
  );
}
