// Loopback-only static preview of the exact Vercel output.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const root = resolve("out");
const types = {
  ".mjs": "text/javascript",
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".txt": "text/plain",
  ".wasm": "application/wasm",
};
const port = Number(process.argv[2] || 8000);
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    const file = resolve(root, path === "/" ? "index.html" : "." + path);
    if (!file.startsWith(root + sep) || !["GET", "HEAD"].includes(req.method))
      throw Error();
    const bytes = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Exam Radar at http://127.0.0.1:" + port),
);
