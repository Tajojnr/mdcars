import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = "public/vehicles";
let before = 0, after = 0, n = 0;

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (p.endsWith(".webp")) yield p;
  }
}

for (const file of walk(root)) {
  const thumb = file.endsWith("-thumb.webp");
  const input = fs.readFileSync(file);
  const out = await sharp(input)
    .resize({ width: thumb ? 480 : 1280, withoutEnlargement: true })
    .webp({ quality: thumb ? 60 : 65, effort: 5 })
    .toBuffer();
  before += input.length;
  if (out.length < input.length) { fs.writeFileSync(file, out); after += out.length; }
  else after += input.length;
  if (++n % 100 === 0) console.log(n + " files done...");
}

console.log(`\nDone: ${n} files`);
console.log(`Before: ${(before / 1048576).toFixed(1)} MB`);
console.log(`After:  ${(after / 1048576).toFixed(1)} MB`);
