import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/ocr", { recursive: true });
function copy(path, file = path.split("/").at(-1)) {
  copyFileSync("node_modules/" + path, "public/ocr/" + file);
}
copy("tesseract.js/dist/worker.min.js");
copy("tesseract.js/dist/worker.min.js.LICENSE.txt");
for (const variant of ["", "-simd", "-relaxedsimd"])
  copy("tesseract.js-core/tesseract-core" + variant + "-lstm.wasm.js");
copy("tesseract.js-core/LICENSE", "core-LICENSE.txt");
copy("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz");
