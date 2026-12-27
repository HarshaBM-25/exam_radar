// Public builds use a stateless parser. Each browser owns its question library.
const origin = process.env.NEXT_PUBLIC_RADAR_API?.replace(/\/$/, "");
export const hosted = Boolean(origin);
const key = "exam-radar.papers.v1";

async function request(url, options) {
  const response = await fetch(url, options);
  if (response.status === 413) throw Error("This paper is too large.");
  const body = await response.json();
  if (!response.ok)
    throw Error(
      typeof body.detail === "string" ? body.detail : "Check your input.",
    );
  return body;
}
const library = () => JSON.parse(localStorage.getItem(key) || "[]");
export async function api(path = "", options = {}) {
  if (!hosted) return request("/api/papers" + path, options);
  if (!options.method) return library();
  const parsed =
    options.method === "POST"
      ? await request(origin + "/parse", options)
      : null;
  const saved = library();
  if (parsed) {
    if (saved.some((p) => p.id === parsed.id))
      throw Error("This paper is already in your library.");
    saved.push(parsed);
  } else {
    const [, id, index] = path.split("/");
    const i = saved.findIndex((p) => p.id === id);
    if (i < 0) throw Error("This paper is no longer available.");
    if (options.method === "DELETE") saved.splice(i, 1);
    else Object.assign(saved[i].questions[index], JSON.parse(options.body));
  }
  try {
    localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    throw Error(
      "Browser storage is unavailable or full. Check your storage settings.",
    );
  }
  return parsed;
}
