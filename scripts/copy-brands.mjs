import fs from "node:fs";
import path from "node:path";

const brands = [
  ["toyota","Toyota"],["lexus","Lexus"],["mercedes","Mercedes-Benz"],["bmw","BMW"],
  ["audi","Audi"],["volkswagen","Volkswagen"],["porsche","Porsche"],["ford","Ford"],
  ["honda","Honda"],["hyundai","Hyundai"],["kia","Kia"],["nissan","Nissan"],
  ["mazda","Mazda"],["landrover","Land Rover"],["jaguar","Jaguar"],["tesla","Tesla"],
  ["ferrari","Ferrari"],["lamborghini","Lamborghini"],["bentley","Bentley"],
  ["rollsroyce","Rolls-Royce"],["volvo","Volvo"],["peugeot","Peugeot"],
  ["mitsubishi","Mitsubishi"],["subaru","Subaru"],["jeep","Jeep"],["chevrolet","Chevrolet"],
  ["suzuki","Suzuki"],["maserati","Maserati"],["astonmartin","Aston Martin"],["mclaren","McLaren"]
];

const src = path.join("node_modules", "simple-icons", "icons");
const out = path.join("public", "brands");
fs.mkdirSync(out, { recursive: true });

const ok = [];
const missing = [];
for (const [slug, name] of brands) {
  const file = path.join(src, slug + ".svg");
  if (fs.existsSync(file)) {
    fs.copyFileSync(file, path.join(out, slug + ".svg"));
    ok.push({ slug, name });
  } else {
    missing.push(slug);
  }
}

fs.mkdirSync("config", { recursive: true });
fs.writeFileSync(path.join("config", "brands.json"), JSON.stringify(ok, null, 2));
console.log("Copied " + ok.length + " logos");
if (missing.length) console.log("Missing (skipped): " + missing.join(", "));
