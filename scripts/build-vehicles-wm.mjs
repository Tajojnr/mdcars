import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { catalogue } from "./vehicle-catalogue.mjs";

const UA = "MDCarsDemo/1.0 (demo build)";
const IMAGES_PER_CAR = 3;
const CACHE_FILE = ".cache/progress-wm.json";
fs.mkdirSync(".cache", { recursive: true });
fs.mkdirSync("data", { recursive: true });
fs.mkdirSync("public/vehicles", { recursive: true });

const progress = fs.existsSync(CACHE_FILE)
  ? JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"))
  : { vehicles: {}, usedTitles: [] };
const used = new Set(progress.usedTitles);
const save = () => {
  progress.usedTitles = [...used];
  fs.writeFileSync(CACHE_FILE, JSON.stringify(progress));
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const strip = (s) => (s || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 80);
const BAD = /\b(logo|badge|emblem|interior|engine|dashboard|steering|seat|wheel|drawing|diagram|crash|accident|wreck|police|taxi|ambulance|lego|brochure|cutaway|cockpit|detail|details|model car)\b/i;

async function getWithRetry(url, asJson) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return asJson ? res.json() : Buffer.from(await res.arrayBuffer());
    if (res.status === 429 || res.status >= 500) {
      console.log(`  waiting (HTTP ${res.status})...`);
      await sleep(20000 * attempt);
      continue;
    }
    throw new Error("HTTP " + res.status);
  }
  throw new Error("too many retries");
}

async function search(q) {
  await sleep(600);
  const url =
    "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=40" +
    "&gsrsearch=" + encodeURIComponent(q + " filetype:bitmap") +
    "&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400";
  const data = await getWithRetry(url, true);
  return Object.values(data.query?.pages || {})
    .sort((a, b) => (a.index || 0) - (b.index || 0))
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter((x) => x.info && x.info.mime === "image/jpeg" && x.info.width >= 1600 && x.info.width > x.info.height && !BAD.test(x.title));
}

async function findPhotos(make, model) {
  const picked = [];
  const brandKey = norm(make.split(/[ -]/)[0]);
  const modelFull = norm(model);
  const modelFirst = norm(model.split(" ")[0]);

  const take = (results, test) => {
    for (const r of results) {
      if (picked.length >= IMAGES_PER_CAR) break;
      if (used.has(r.title) || picked.some((p) => p.title === r.title)) continue;
      const t = norm(r.title);
      if (!t.includes(brandKey)) continue;
      if (test && !test(t)) continue;
      picked.push(r);
    }
  };

  const specific = await search(`${make} ${model}`);
  take(specific, (t) => t.includes(modelFull));
  if (picked.length < IMAGES_PER_CAR && modelFirst.length >= 2) take(specific, (t) => t.includes(modelFirst));
  if (picked.length < IMAGES_PER_CAR) take(await search(make), null);
  return picked;
}

async function saveImage(photo, slug, n) {
  const dir = path.join("public", "vehicles", slug);
  fs.mkdirSync(dir, { recursive: true });
  const buf = await getWithRetry(photo.info.thumburl || photo.info.url, false);
  await sharp(buf).resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 75 }).toFile(path.join(dir, `${n}.webp`));
  await sharp(buf).resize({ width: 520, withoutEnlargement: true }).webp({ quality: 70 }).toFile(path.join(dir, `${n}-thumb.webp`));
}

/* ---------- deterministic spec generation ---------- */
function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const drivetrains = {
  "suvs-crossovers": ["AWD", "FWD"], "sedans": ["FWD"], "luxury-executive": ["RWD", "AWD"],
  "sports-performance": ["RWD", "AWD"], "pickup-trucks": ["4WD"], "buses-vans": ["RWD", "FWD"],
  "hatchbacks": ["FWD"], "supercars-exotics": ["RWD", "AWD"], "electric-hybrid": ["AWD", "FWD", "RWD"],
  "off-road-4x4": ["4WD"],
};
const features = {
  "suvs-crossovers": ["Panoramic roof", "Third-row seating", "Leather seats", "360 camera", "Adaptive cruise control", "Power tailgate", "Apple CarPlay and Android Auto"],
  "sedans": ["Push-button start", "Reverse camera", "Dual-zone climate control", "Alloy wheels", "Lane keep assist", "Touchscreen infotainment", "Keyless entry"],
  "luxury-executive": ["Massaging seats", "Ambient lighting", "Premium sound system", "Air suspension", "Head-up display", "Rear entertainment", "Soft-close doors"],
  "sports-performance": ["Sport exhaust", "Performance brakes", "Launch control", "Sport seats", "Adaptive dampers", "Paddle shifters", "Track-tuned suspension"],
  "pickup-trucks": ["Locking differential", "Tow package", "Bed liner", "Skid plates", "Crew cab", "Hill descent control", "Roof rails"],
  "buses-vans": ["Passenger air conditioning", "Sliding doors", "High roof", "Comfort seating", "Rear parking sensors", "Large luggage space", "Reinforced suspension"],
  "hatchbacks": ["Fuel-efficient engine", "Bluetooth", "Reverse sensors", "Alloy wheels", "Easy city parking", "Rear camera", "Touchscreen display"],
  "supercars-exotics": ["Carbon fibre trim", "Launch control", "Sport exhaust", "Carbon ceramic brakes", "Bespoke interior", "Lift system", "Track modes"],
  "electric-hybrid": ["Regenerative braking", "Fast-charging support", "Over-the-air updates", "Driver assistance suite", "Heat pump", "Large touchscreen", "Low running costs"],
  "off-road-4x4": ["Low-range gearbox", "Locking differentials", "All-terrain tyres", "Snorkel-ready", "Skid plates", "Terrain modes", "Roof rack"],
};
const bodyColours = ["Black", "White", "Silver", "Grey", "Blue", "Red", "Pearl White", "Midnight Blue"];
const interiorColours = ["Black", "Beige", "Brown", "Grey", "Cream"];
const locations = [
  ["Lagos", "Lagos"], ["Lagos", "Lagos"], ["Lagos", "Lagos"], ["Lagos", "Lagos"],
  ["Abuja", "FCT"], ["Abuja", "FCT"], ["Abuja", "FCT"],
  ["Kano", "Kano"], ["Kano", "Kano"], ["Port Harcourt", "Rivers"], ["Kaduna", "Kaduna"],
];

function buildSpec(catSlug, make, model, baseM, seedNum, listIndex) {
  const r = rng(seedNum * 7919 + 13);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const w = catSlug === "supercars-exotics" ? [0.35, 0.65] : catSlug === "luxury-executive" ? [0.2, 0.7] : [0.2, 0.58];
  const roll = r();
  const condition = roll < w[0] ? "brand_new" : roll < w[0] + w[1] ? "foreign_used" : "nigerian_used";
  let year;
  if (condition === "brand_new") year = r() < 0.5 ? 2025 : 2026;
  else if (condition === "foreign_used") year = 2016 + Math.floor(r() * 9);
  else year = 2013 + Math.floor(r() * 8);

  const factor = condition === "brand_new" ? 1.45 : condition === "nigerian_used" ? 0.8 : Math.max(0.75, 1 + (year - 2021) * 0.035);
  const price = Math.round((baseM * 1e6 * factor) / 50000) * 50000;
  const age = Math.max(1, 2026 - year);
  const mileage = condition === "brand_new" ? Math.round(r() * 180)
    : Math.round((age * (7000 + r() * 9000) * (condition === "nigerian_used" ? 1.25 : 1)) / 100) * 100;

  const isEV = /Tesla|Leaf|Ioniq 5|EV6|e-tron|Taycan|Mach-E|\bi4\b|\bi7\b|EQE/.test(`${make} ${model}`);
  let fuelType = "Petrol";
  if (catSlug === "electric-hybrid") fuelType = isEV ? "Electric" : "Hybrid";
  else if (["pickup-trucks", "buses-vans", "off-road-4x4"].includes(catSlug) && r() < 0.55) fuelType = "Diesel";

  const manualChance = ["hatchbacks", "pickup-trucks", "buses-vans"].includes(catSlug) ? 0.25 : 0.05;
  const transmission = !isEV && r() < manualChance ? "Manual" : "Automatic";
  const [city, state] = pick(locations);
  const a = r();
  const availability = a < 0.85 ? "available" : a < 0.95 ? "reserved" : "sold";
  const title = `${year} ${make} ${model}`;
  const slug = `${slugify(title)}-${listIndex}`;
  const feats = [...features[catSlug]].sort(() => r() - 0.5).slice(0, 4);

  const conditionText = condition === "brand_new"
    ? "Brand new and delivered with full manufacturer documentation."
    : condition === "foreign_used"
    ? "Foreign used with a clean history and customs duty paid."
    : "Nigerian used, well maintained and registered with complete papers.";

  return {
    slug, title, make, model, year, categoryId: catSlug, price, currency: "NGN",
    mileage, transmission, fuelType, drivetrain: pick(drivetrains[catSlug]),
    bodyColour: pick(bodyColours), interiorColour: pick(interiorColours),
    condition, location: { city, state },
    description: `${title}. ${conditionText} Finished in {BODY} with a {INT} interior. Highlights include ${feats.join(", ")}. Available for inspection at our ${city} showroom.`,
    documentation: {
      customs: condition === "foreign_used" ? "Duty paid" : condition === "brand_new" ? "Cleared" : "Not applicable",
      registration: condition === "nigerian_used" ? "Registered" : "Ready for registration",
    },
    inspection: { inspected: true, summary: "Multi-point inspection completed" },
    availability, published: true, featured: listIndex <= 2, isSample: true,
    createdAt: new Date(Date.UTC(2026, 10, 1 + (seedNum % 28))).toISOString(),
  };
}

/* ---------- main ---------- */
const vehicles = [];
const skipped = [];
let seed = 0;
for (const [catSlug, list] of Object.entries(catalogue)) {
  for (let i = 0; i < list.length; i++) {
    seed++;
    const [make, model, baseM] = list[i];
    const spec = buildSpec(catSlug, make, model, baseM, seed, i + 1);
    spec.description = spec.description.replace("{BODY}", spec.bodyColour.toLowerCase()).replace("{INT}", spec.interiorColour.toLowerCase());
    const key = `${catSlug}:${make}:${model}`;

    if (!progress.vehicles[key]) {
      let images = [];
      try {
        const photos = await findPhotos(make, model);
        for (let n = 0; n < photos.length; n++) {
          try {
            await saveImage(photos[n], spec.slug, n + 1);
            used.add(photos[n].title);
            const em = photos[n].info.extmetadata || {};
            images.push({
              url: `/vehicles/${spec.slug}/${n + 1}.webp`,
              thumbnailUrl: `/vehicles/${spec.slug}/${n + 1}-thumb.webp`,
              alt: `${spec.title} - view ${n + 1}`,
              order: n + 1,
              credit: {
                author: strip(em.Artist?.value) || "Wikimedia Commons contributor",
                license: em.LicenseShortName?.value || "CC",
                sourceUrl: photos[n].info.descriptionurl,
              },
            });
          } catch (e) { console.log("  image failed:", e.message); }
        }
      } catch (e) { console.log("  search failed:", e.message); }
      progress.vehicles[key] = { slug: spec.slug, images };
      save();
      console.log(`[${seed}/200] ${spec.title} - ${images.length} images`);
    }
    const done = progress.vehicles[key];
    if (done.images.length > 0) vehicles.push({ id: `veh_${String(seed).padStart(3, "0")}`, ...spec, slug: done.slug, images: done.images });
    else skipped.push(`${make} ${model}`);
  }
}

fs.writeFileSync("data/vehicles.json", JSON.stringify(vehicles, null, 2));
const counts = {};
for (const v of vehicles) counts[v.categoryId] = (counts[v.categoryId] || 0) + 1;
console.log("\nDONE:", vehicles.length, "vehicles");
console.table(counts);
if (skipped.length) console.log("No photos found for:", skipped.join(", "));
