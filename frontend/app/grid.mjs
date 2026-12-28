// Locate long, slightly tilted rules on a page normalized to 600 pixels wide.
// Work on the small grayscale image, then crop from the full resolution scan.
export function grid(gray) {
  const w = 600,
    h = gray.length / w;
  function rules(vertical) {
    const length = vertical ? h : w,
      depth = vertical ? w : h;
    const lines = [];
    for (let n = 5; n < depth - 5; n++) {
      let best = 0,
        tilt = 0;
      for (let slope = -0.045; slope < 0.046; slope += 0.005) {
        let score = 0;
        for (
          let i = vertical ? 10 : 60;
          i < length - (vertical ? 10 : 60);
          i += 2
        ) {
          const k = n + Math.round((i - length / 2) * slope);
          const index = vertical ? i * w + k : k * w + i;
          if (gray[index] < 205 || gray[index + (vertical ? 1 : w)] < 200)
            score++;
        }
        if (score > best) {
          best = score;
          tilt = slope;
        }
      }
      if (best < (vertical ? Math.min(h * 0.09, 70) : 186)) continue;
      const prev = lines.at(-1);
      if (prev && n - prev.n < 9) {
        if (prev.best < best) Object.assign(prev, { n, best, tilt });
      } else lines.push({ n, best, tilt });
    }
    return lines;
  }
  const rows = rules(false),
    cols = rules(true);
  const peak = (low, high) =>
    cols
      .filter((c) => c.n >= low && c.n <= high)
      .sort((a, b) => b.best - a.best)[0];
  const right = cols.find(
    (c) => c.n >= 435 && c.n < 510 && c.best >= peak(435, 514).best * 0.8,
  );
  const left = cols
    .filter((c) => c.n > 70 && c.n < 150 && c.best >= (right?.best || 0) * 0.6)
    .sort((a, b) => b.best - a.best)
    .slice(0, 2)
    .sort((a, b) => b.n - a.n)[0];
  const marks = cols.find((c) => c.n > right?.n + 12 && c.n < right.n + 44);
  // Text baselines and tables embedded in a question may resemble a row.
  // A real divider also crosses the grading columns to the right.
  const dividers = rows.filter((row) => {
    if (!right) return true;
    let hits = 0;
    for (let x = right.n + 3; x < right.n + 48; x++) {
      const y = Math.round(row.n + (x - 300) * row.tilt);
      for (let dy = -2; dy <= 3; dy++) {
        if (gray[(y + dy) * w + x] < 215) {
          hits++;
          break;
        }
      }
    }
    return hits >= 21;
  });
  return { rows: dividers, left, right, marks };
}
