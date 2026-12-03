import fs from "node:fs";
const f = ".cache/progress-wm.json";
const p = JSON.parse(fs.readFileSync(f, "utf8"));
let cleared = 0;
for (const [k, v] of Object.entries(p.vehicles)) {
  if (!v.images || v.images.length === 0) { delete p.vehicles[k]; cleared++; }
}
fs.writeFileSync(f, JSON.stringify(p));
console.log("Cleared " + cleared + " failed entries");
