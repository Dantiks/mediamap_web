#!/usr/bin/env python3
"""
Что есть на снимке: строки текста и лица — с координатами.

Сайт зовёт этот скрипт перед размытием личных данных (src/server/redact.ts).
Решать, что из найденного личное, здесь не надо — это делает модель в
ML-сервисе (/redact), глядя на сам снимок. Здесь только то, что модель не
умеет делать точно: где на картинке лежит каждая строка и каждое лицо.

  python3 scripts/redact/detect.py <снимок>   → JSON в stdout

Нужны tesseract (с языками rus, kir, eng) и python3-opencv с opencv-data.
Нет чего-то — отдаём что нашли и пишем в "missing": сайт тогда честно
скажет проверяющему, что автопоиск не сработал.
"""

import json
import os
import subprocess
import sys
import tempfile

CASCADES = "/usr/share/opencv4/haarcascades"


def main(path: str) -> None:
    out = {"width": 0, "height": 0, "lines": [], "faces": [], "missing": []}
    try:
        import cv2  # noqa: PLC0415
    except ImportError:
        out["missing"].append("opencv")
        cv2 = None

    if cv2 is not None:
        image = cv2.imread(path)
        if image is None:
            print(json.dumps({**out, "error": "не читается как картинка"}))
            return
        out["height"], out["width"] = image.shape[:2]
        out["faces"] = faces(cv2, image)
        out["lines"] = ocr(cv2, image, out)
    print(json.dumps(out, ensure_ascii=False))


def faces(cv2, image) -> list:
    """Лица анфас и в профиль. Аватарки в соцсетях мелкие — порог низкий."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)
    found = []
    for name in ("haarcascade_frontalface_default.xml", "haarcascade_frontalface_alt2.xml", "haarcascade_profileface.xml"):
        cascade = cv2.CascadeClassifier(os.path.join(CASCADES, name))
        if cascade.empty():
            continue
        for (x, y, w, h) in cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=6, minSize=(18, 18)):
            found.append([int(x), int(y), int(w), int(h)])
    return merge(found)


def merge(boxes: list) -> list:
    """Одно лицо находят два-три каскада — оставляем один, общий."""
    result = []
    for box in sorted(boxes, key=lambda b: -b[2] * b[3]):
        x, y, w, h = box
        for kept in result:
            kx, ky, kw, kh = kept
            ix = max(0, min(x + w, kx + kw) - max(x, kx))
            iy = max(0, min(y + h, ky + kh) - max(y, ky))
            if ix * iy > 0.3 * min(w * h, kw * kh):
                break
        else:
            result.append(box)
    return result


def ocr(cv2, image, out) -> list:
    """
    Строки текста через tesseract — в два прохода.

    Первый — по снимку как есть. Второй — по инвертированному серому: белый
    текст на цветной плашке (имя на агитационном баннере, подпись на
    обложке ролика) в первом проходе часто не читается вовсе. Мелкий
    снимок увеличиваем вдвое: ники в соцсетях набраны мелко.
    """
    scale = 2.0 if image.shape[1] < 1200 else 1.0
    work = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC) if scale != 1 else image
    gray = cv2.cvtColor(work, cv2.COLOR_BGR2GRAY)
    # Третий проход — адаптивный порог: им читается светлый текст на светлом
    # фоне (подпись на бирюзовой плашке), который не берут первые два.
    adaptive = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 10)
    passes = [work, cv2.bitwise_not(gray), adaptive]

    lines: list = []
    for picture in passes:
        found = tesseract(cv2, picture, scale, out)
        if found is None:
            return []
        for line in found:
            # Тот же кусок текста из второго прохода — не дублируем.
            if not any(overlap(line["box"], kept["box"]) > 0.5 for kept in lines):
                lines.append(line)

    for index, line in enumerate(lines):
        line["id"] = index
    return lines


def tesseract(cv2, picture, scale, out):
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
        cv2.imwrite(tmp.name, picture)
        name = tmp.name
    try:
        tsv = subprocess.run(
            ["tesseract", name, "stdout", "-l", "rus+kir+eng", "--psm", "11", "tsv"],
            capture_output=True, text=True, timeout=90,
        ).stdout
    except (FileNotFoundError, subprocess.TimeoutExpired):
        out["missing"].append("tesseract")
        return None
    finally:
        os.unlink(name)

    grouped: dict = {}
    for row in tsv.splitlines()[1:]:
        cols = row.split("\t")
        if len(cols) < 12 or not cols[11].strip():
            continue
        try:
            conf = float(cols[10])
        except ValueError:
            continue
        if conf < 25:
            continue
        key = (cols[2], cols[3], cols[4])  # блок, абзац, строка
        x, y, w, h = (int(int(v) / scale) for v in cols[6:10])
        grouped.setdefault(key, []).append({"text": cols[11], "box": [x, y, w, h]})

    result = []
    for words in grouped.values():
        x1 = min(w["box"][0] for w in words)
        y1 = min(w["box"][1] for w in words)
        x2 = max(w["box"][0] + w["box"][2] for w in words)
        y2 = max(w["box"][1] + w["box"][3] for w in words)
        result.append({
            "text": " ".join(w["text"] for w in words),
            "box": [x1, y1, x2 - x1, y2 - y1],
            "words": words,
        })
    return result


def overlap(a: list, b: list) -> float:
    """Доля пересечения от меньшего из двух прямоугольников."""
    ix = max(0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))
    smaller = min(a[2] * a[3], b[2] * b[3]) or 1
    return ix * iy / smaller


if __name__ == "__main__":
    main(sys.argv[1])
