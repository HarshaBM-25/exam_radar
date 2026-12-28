import { grid } from "./grid.mjs";

function canvas(width, height) {
  const el = document.createElement("canvas");
  el.width = Math.ceil(width);
  el.height = Math.ceil(height);
  return el.getContext("2d", { willReadFrequently: true });
}
export async function startOCR() {
  const { createWorker } = await import("tesseract.js");
  const base = location.origin + "/ocr";
  return createWorker("eng", 1, {
    workerPath: base + "/worker.min.js",
    corePath: base,
    langPath: base,
    workerBlobURL: false,
  });
}

// Stretch a sloping row back onto a horizontal baseline before recognition.
function crop(source, start, end, top, bottom, scale) {
  const ctx = canvas((end - start) * scale + 20, (bottom - top.n) * scale + 20);
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.beginPath();
  ctx.rect(10, 10, ctx.canvas.width - 20, ctx.canvas.height - 20);
  ctx.clip();
  ctx.setTransform(
    scale / 3,
    (-top.tilt * scale) / 3,
    0,
    scale,
    10 - start * scale,
    10 - (top.n - 300 * top.tilt) * scale,
  );
  ctx.drawImage(source, 0, 0, source.width, source.height / 3);
  return ctx.canvas;
}
export async function scan(page, worker, report) {
  const original = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: Math.min(1800 / original.width, 3200 / original.height),
  });
  const ctx = canvas(viewport.width, viewport.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  const small = canvas(
    600,
    Math.min(1200, (600 * viewport.height) / viewport.width),
  );
  small.imageSmoothingQuality = "high";
  small.drawImage(ctx.canvas, 0, 0, 600, small.canvas.height);
  const pixels = small.getImageData(0, 0, 600, small.canvas.height).data;
  const gray = Uint8Array.from(
    { length: pixels.length / 4 },
    (_, i) => pixels[4 * i + 1],
  );
  const { rows, left, right, marks } = grid(gray);
  const results = [];
  if (left && right && marks && rows.length >= 3 && ctx.canvas.width === 1800) {
    const h = small.canvas.height;
    if (rows.at(-1).n < h - 80) rows.push({ n: h - 14, tilt: 0 });
    for (let i = 0; i < rows.length - 1; i++) {
      const top = rows[i],
        bottom = rows[i + 1].n;
      if (bottom - top.n < 10 || top.n < 8) continue;
      report(i + 1, rows.length - 1);
      const at = (c) => c.n + (top.n - h / 2) * c.tilt;
      const start = at(left) + 2,
        end = at(right) - 2;
      const line = { n: top.n + 1.4, tilt: top.tilt };
      const cell = crop(ctx.canvas, start, end, line, bottom - 1, 3);
      const { data } = await worker.recognize(cell, {
        tessedit_pageseg_mode: "6",
      });
      const text = data.text
        .replace(/\s+/g, " ")
        .replace(/^[^a-z0-9]+/i, "")
        .replace(/^.{0,9}\bOR\W+(?=Explain|Describe|Discuss|Define|Write)/i, "")
        .trim();
      if (
        text.length < 12 ||
        (text.match(/[a-z]{3,}/gi) || []).length < 2 ||
        (text.length < 32 && /module|\bOR\b|\d\s*of\s*\d/i.test(text))
      )
        continue;
      const digit = crop(
        ctx.canvas,
        at(right) + 2,
        at(marks) - 1,
        line,
        Math.min(bottom - 1, top.n + 15),
        5,
      );
      const raw = (
        await worker.recognize(digit, {
          tessedit_pageseg_mode: "7",
          tessedit_char_whitelist: "0123456789",
        })
      ).data.text.trim();
      results.push({
        text,
        marks: /^(0?[1-9]|1[0-9]|20)$/.test(raw) ? Number(raw) : null,
      });
    }
  }
  if (results.length) return { results };
  return {
    text: (await worker.recognize(ctx.canvas, { tessedit_pageseg_mode: "6" }))
      .data.text,
  };
}
