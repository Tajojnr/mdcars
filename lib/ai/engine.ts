import { getPublishedVehicles } from "@/lib/data/vehicles";
import { categories } from "@/config/categories";
import { formatNaira, formatMileage, conditionLabel } from "@/lib/utilities/format";
import type { Vehicle } from "@/types/vehicle";

export type Criteria = {
  category?: string;
  make?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  fuel?: string;
  transmission?: string;
  city?: string;
  sort?: "price_asc" | "price_desc" | "mileage_asc";
  page: number;
};
export type CarCard = { slug: string; title: string; price: string; meta: string; image?: string };
export type Reply = { text: string; cars?: CarCard[]; whatsapp?: string };

export const emptyCriteria = (): Criteria => ({ page: 0 });

const PAGE = 3;

const CATEGORY_WORDS: [string, RegExp][] = [
  ["supercars-exotics", /\b(supercars?|exotics?|hypercars?)\b/],
  ["suvs-crossovers", /\b(suvs?|crossovers?|family)\b/],
  ["sedans", /\b(sedans?|saloon)\b/],
  ["luxury-executive", /\b(luxury|executive|chauffeur|vip|prestige)\b/],
  ["sports-performance", /\b(sports?|performance|muscle)\b/],
  ["pickup-trucks", /\b(pick-?ups?|trucks?)\b/],
  ["buses-vans", /\b(buses|bus|vans?|minibus|shuttle)\b/],
  ["hatchbacks", /\b(hatch(back)?s?|compact|small car|city car)\b/],
  ["electric-hybrid", /\b(electric|hybrids?|evs?|fuel[- ]efficient|fuel economy|economical)\b/],
  ["off-road-4x4", /\b(off-?road|4x4|4wd|rugged)\b/],
];

const MAKE_ALIASES: [RegExp, string][] = [
  [/\b(mercedes|benz|merc|amg)\b/, "mercedes"],
  [/\bmaybach\b/, "mercedes-maybach"],
  [/\b(rolls[- ]?royce|rolls)\b/, "rolls-royce"],
  [/\b(vw|volkswagen)\b/, "volkswagen"],
  [/\b(land rover|range rover)\b/, "land rover"],
  [/\baston martin\b/, "aston martin"],
  [/\balfa romeo\b/, "alfa romeo"],
  [/\bmini cooper\b/, "mini"],
];

const MAKE_SKIP = new Set(["mini", "ram"]);
const FIRST_WORD_BLOCK = new Set(["land", "range", "grand", "flying", "model"]);
const STEM_SKIP = new Set(["fit", "note", "leaf"]);

type Vocab = { makes: string[]; stems: { pattern: string; stem: string }[] };
let vocabCache: Vocab | null = null;

function getVocab(vs: Vehicle[]): Vocab {
  if (vocabCache) return vocabCache;
  const makes = new Set<string>();
  const stems = new Map<string, string>();
  const addStem = (stem: string) => {
    if (stem.length < 2 || /^\d+$/.test(stem) || STEM_SKIP.has(stem)) return;
    stems.set(stem, stem);
    if (stem.includes("-")) stems.set(stem.replace(/-/g, ""), stem);
  };
  for (const v of vs) {
    const make = v.make.toLowerCase();
    if (!/[\s-]/.test(make) && !MAKE_SKIP.has(make)) makes.add(make);
    const words = v.model.toLowerCase().split(/\s+/);
    addStem(words.slice(0, 2).join(" "));
    const first = words[0];
    const okFirst =
      (first.length >= 4 && !FIRST_WORD_BLOCK.has(first)) || (/\d/.test(first) && first.length >= 2 && !/^\d+$/.test(first));
    if (words.length > 1 && okFirst) addStem(first);
  }
  vocabCache = {
    makes: [...makes],
    stems: [...stems.entries()].map(([pattern, stem]) => ({ pattern, stem })).sort((a, b) => b.pattern.length - a.pattern.length),
  };
  return vocabCache;
}

function findMake(t: string, vocab: Vocab): string | undefined {
  for (const [re, make] of MAKE_ALIASES) if (re.test(t)) return make;
  for (const m of vocab.makes) if (new RegExp(`\\b${m}\\b`).test(t)) return m;
  return undefined;
}

function findModels(t: string, vocab: Vocab): string[] {
  const padded = " " + t.replace(/[^a-z0-9\-\s]/g, " ").replace(/\s+/g, " ") + " ";
  const matched: string[] = [];
  for (const { pattern, stem } of vocab.stems) {
    if (!padded.includes(" " + pattern + " ")) continue;
    if (matched.some((m) => m.includes(stem))) continue;
    matched.push(stem);
  }
  return matched;
}

const UNIT: Record<string, number> = {
  k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, mil: 1e6, million: 1e6, millions: 1e6, b: 1e9, bn: 1e9, billion: 1e9,
};

function parseBudget(raw: string): { minPrice?: number; maxPrice?: number } {
  const t = raw.replace(/₦|ngn|naira/g, " ").replace(/\b4x4\b|\b4wd\b|\b4matic\b/g, " ");
  const tokens = t.split(/\s+/).map((x) => x.replace(/^[^\w.]+|[^\w.]+$/g, "")).filter(Boolean);
  const explicit: number[] = [];
  const bare: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const m = tokens[i].match(/^(\d+(?:\.\d+)?)([a-z]+)?$/);
    if (!m) continue;
    const n = parseFloat(m[1]);
    const next = tokens[i + 1] ?? "";
    if (/^(km|kms|kilomet|miles?|seater|seats?)/.test(next)) continue;
    let unit = m[2];
    if (!unit && UNIT[next]) unit = next;
    if (unit) {
      if (UNIT[unit]) explicit.push(n * UNIT[unit]);
      continue;
    }
    if (n >= 100000) explicit.push(n);
    else if (n >= 3 && n <= 999) bare.push(n);
  }
  const hasBudgetWord = /\b(budget|under|below|within|up to|around|about|max|maximum|less than|not more than|afford|roughly)\b/.test(t);
  const source = explicit.length ? explicit : hasBudgetWord ? bare.map((x) => x * 1e6) : [];
  const amounts = source.filter((x) => x >= 500000);
  if (!amounts.length) return {};
  if (amounts.length >= 2) return { minPrice: Math.min(amounts[0], amounts[1]), maxPrice: Math.max(amounts[0], amounts[1]) };
  const a = amounts[0];
  if (/\b(around|about|approximately|roughly|circa|near)\b/.test(t)) return { minPrice: a * 0.8, maxPrice: a * 1.2 };
  if (/\b(above|over|more than|at least|minimum|starting from)\b/.test(t) && !/\b(under|below|within|up to|less than)\b/.test(t)) {
    return { minPrice: a };
  }
  return { maxPrice: a };
}

function parse(t: string, vocab: Vocab): Partial<Criteria> {
  const out: Partial<Criteria> = {};

  if (/\bhybrids?\b/.test(t)) out.fuel = "Hybrid";
  else if (/\b(electric|evs?)\b/.test(t)) out.fuel = "Electric";
  else if (/\bdiesel\b/.test(t)) out.fuel = "Diesel";
  else if (/\b(petrol|gasoline)\b/.test(t)) out.fuel = "Petrol";

  for (const [slug, re] of CATEGORY_WORDS) {
    if (slug === "electric-hybrid" && (out.fuel === "Hybrid" || out.fuel === "Electric")) continue;
    if (re.test(t)) { out.category = slug; break; }
  }

  if (/\b(brand[- ]?new|zero[- ]?km|factory new)\b/.test(t)) out.condition = "brand_new";
  else if (/\b(foreign[- ]?used|tokunbo|tokumbo|uk[- ]?used|us[- ]?used)\b/.test(t)) out.condition = "foreign_used";
  else if (/\b(nigerian[- ]?used|nigeria[- ]?used|naija[- ]?used|local(ly)?[- ]?used)\b/.test(t)) out.condition = "nigerian_used";
  else if (/\bnew\b/.test(t) && !/\bnewest\b/.test(t)) out.condition = "brand_new";

  if (/\b(automatic|auto)\b/.test(t)) out.transmission = "Automatic";
  else if (/\b(manual|stick)\b/.test(t)) out.transmission = "Manual";

  for (const city of ["port harcourt", "lagos", "abuja", "kano", "kaduna"]) {
    if (t.includes(city)) { out.city = city; break; }
  }

  const make = findMake(t, vocab);
  if (make) out.make = make;
  const models = findModels(t, vocab);
  if (models.length) out.model = models[0];

  if (/\b(cheapest|lowest price|most affordable|cheaper|less expensive|budget[- ]friendly|affordable)\b/.test(t)) out.sort = "price_asc";
  else if (/\b(most expensive|priciest|top[- ]end|flagship|best you have|your best)\b/.test(t)) out.sort = "price_desc";
  else if (/\b(low(est)? mileage|least mileage|barely used)\b/.test(t)) out.sort = "mileage_asc";

  Object.assign(out, parseBudget(t));
  return out;
}

const hasCriteria = (c: Criteria) => Object.entries(c).some(([k, v]) => k !== "page" && v !== undefined);

const matches = (v: Vehicle, c: Criteria) =>
  (!c.category || v.categoryId === c.category) &&
  (!c.make || v.make.toLowerCase().includes(c.make)) &&
  (!c.model || v.model.toLowerCase().includes(c.model)) &&
  (!c.condition || v.condition === c.condition) &&
  (!c.fuel || v.fuelType === c.fuel) &&
  (!c.transmission || v.transmission === c.transmission) &&
  (!c.city || v.location.city.toLowerCase() === c.city) &&
  (c.minPrice === undefined || v.price >= c.minPrice) &&
  (c.maxPrice === undefined || v.price <= c.maxPrice);

function runSearch(c: Criteria, vs: Vehicle[]) {
  const avail = vs.filter((v) => v.availability === "available");
  let cur: Criteria = { ...c };
  let list = avail.filter((v) => matches(v, cur));
  const relaxed: string[] = [];
  const steps: [string, keyof Criteria][] = [
    ["condition", "condition"], ["transmission", "transmission"], ["location", "city"],
    ["category", "category"], ["fuel", "fuel"], ["model", "model"], ["brand", "make"],
  ];
  for (const [label, key] of steps) {
    if (list.length) break;
    if (cur[key] === undefined) continue;
    relaxed.push(label);
    cur = { ...cur, [key]: undefined };
    list = avail.filter((v) => matches(v, cur));
  }
  if (!list.length && (cur.maxPrice !== undefined || cur.minPrice !== undefined)) {
    relaxed.push("budget");
    cur = { ...cur, minPrice: undefined, maxPrice: cur.maxPrice ? cur.maxPrice * 1.3 : undefined };
    list = avail.filter((v) => matches(v, cur));
  }
  const sorted = [...list];
  if (c.sort === "price_asc") sorted.sort((a, b) => a.price - b.price);
  else if (c.sort === "price_desc") sorted.sort((a, b) => b.price - a.price);
  else if (c.sort === "mileage_asc") sorted.sort((a, b) => (a.mileage ?? Infinity) - (b.mileage ?? Infinity));
  else if (c.maxPrice !== undefined) sorted.sort((a, b) => b.price - a.price);
  else sorted.sort((a, b) => b.year - a.year || b.price - a.price);
  return { list: sorted, relaxed };
}

const card = (v: Vehicle): CarCard => ({
  slug: v.slug,
  title: v.title,
  price: formatNaira(v.price),
  meta: `${conditionLabel[v.condition]} · ${formatMileage(v.mileage)} · ${v.transmission} · ${v.location.city}`,
  image: v.images[0]?.thumbnailUrl,
});

const joinList = (a: string[]) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

function compareReply(t: string, vocab: Vocab, vs: Vehicle[]): Reply {
  const picks: Vehicle[] = [];
  for (const s of findModels(t, vocab)) {
    const found = vs
      .filter((v) => v.availability === "available" && v.model.toLowerCase().includes(s))
      .sort((a, b) => b.year - a.year);
    if (found[0] && !picks.includes(found[0])) picks.push(found[0]);
    if (picks.length === 3) break;
  }
  if (picks.length < 2) {
    return { text: "Tell me two models and I'll compare them from our current stock, for example “compare RAV4 and CR-V”." };
  }
  const lines = picks.map((v) => `• ${v.title}: ${formatNaira(v.price)}, ${formatMileage(v.mileage)}, ${v.fuelType}, ${v.transmission}`);
  const cheapest = [...picks].sort((a, b) => a.price - b.price)[0];
  const lowest = [...picks].filter((v) => v.mileage !== null).sort((a, b) => (a.mileage ?? 0) - (b.mileage ?? 0))[0];
  const newest = [...picks].sort((a, b) => b.year - a.year)[0];
  const summary = `Lowest price: ${cheapest.title}.` + (lowest ? ` Lowest mileage: ${lowest.title}.` : "") + ` Newest: ${newest.title}.`;
  return {
    text: ["Here's how they compare in our current stock:", ...lines, "", summary, "Tap a car for the full specifications."].join("\n"),
    cars: picks.map(card),
  };
}

const ESCALATE = /discount|negotiat|last price|best price|reduce (the )?price|bargain|instal+ment|financ|loan|trade[- ]?in|swap|deliver|shipping|warrant|insur|payment plan/;
const BUY = /\b(inspect|inspection|test[- ]?drive|visit|showroom|buy|purchase|reserve|book|appointment)\b/;
const MORE = /\b(more|others?|another|else|different|next)\b/;

export function respond(input: string, prev: Criteria): { reply: Reply; criteria: Criteria } {
  const vs = getPublishedVehicles();
  const vocab = getVocab(vs);
  const t = input.toLowerCase().trim().replace(/(\d),(?=\d{3})/g, "$1");
  const keep = (reply: Reply) => ({ reply, criteria: prev });

  if (/\b(start over|reset|new search|start again|clear (all|everything|filters))\b/.test(t)) {
    return {
      reply: { text: "Done, we're starting fresh. What kind of car are you looking for, and what budget do you have in mind?" },
      criteria: emptyCriteria(),
    };
  }

  if (ESCALATE.test(t)) {
    return keep({
      text: "Discounts, financing, trade-ins, delivery and warranty are agreed directly with our sales team, so I can't quote those here. Tap below and they'll help you.",
      whatsapp: "Hello MD CARS, I'd like to discuss pricing and payment options for a car.",
    });
  }

  if (BUY.test(t)) {
    return keep({
      text: "The quickest way to confirm availability, reserve a car or book an inspection is to message our team directly. Tap below to start the chat.",
      whatsapp: "Hello MD CARS, I'd like to book an inspection or confirm availability of a car.",
    });
  }

  if (/\b(compare|versus|vs|difference between|which is better|better than)\b/.test(t)) {
    return keep(compareReply(t, vocab, vs));
  }

  const found = parse(t, vocab);
  const foundKeys = Object.keys(found);

  if (!foundKeys.length) {
    if (/^(hi|hello|hey|hiya|salam|assalam\w*|good (morning|afternoon|evening)|how far|howdy)\b/.test(t)) {
      return keep({
        text: "Hello, welcome to MD CARS. Tell me what you're looking for, for example “family SUV under ₦40m” or “automatic Toyota”, and I'll search our current stock.",
      });
    }
    if (/\b(thanks|thank you|thx|appreciate)\b/.test(t)) {
      return keep({ text: "You're welcome. Ask me anything else about our cars, or say “start over” for a new search." });
    }
    if (/\b(categories|what cars|what do you (have|sell|stock)|what kind of cars|inventory|your stock)\b/.test(t)) {
      const lines = categories.map((c) => `• ${c.name} (${vs.filter((v) => v.categoryId === c.slug).length})`);
      return keep({ text: ["We carry cars in these categories:", ...lines, "", "Which one interests you?"].join("\n") });
    }
    if (MORE.test(t) && hasCriteria(prev)) {
      return respondWith({ ...prev, page: prev.page + 1 }, vs);
    }
    if (hasCriteria(prev)) {
      return keep({
        text: "I didn't catch a new detail there. You can say things like “under ₦30m”, “automatic petrol”, “brand new”, “cheaper”, “more”, or “start over”.",
      });
    }
    return keep({
      text: "I can search our stock by type, brand, budget, condition, fuel and city. For example: “a family SUV under ₦40m”, “foreign used Toyota” or “luxury sedan in Abuja”. What are you looking for?",
    });
  }

  const next: Criteria = { ...prev, ...found, page: 0 };
  if (found.model !== undefined) {
    if (found.category === undefined) next.category = undefined;
    if (found.make === undefined) next.make = undefined;
  } else if (found.make !== undefined) {
    next.model = undefined;
  }
  if (found.category !== undefined && found.model === undefined) next.model = undefined;
  if ((found.category !== undefined || found.make !== undefined || found.model !== undefined) && found.sort === undefined) {
    next.sort = undefined;
  }
  if (found.maxPrice !== undefined && found.minPrice === undefined && next.minPrice !== undefined && next.minPrice > found.maxPrice) next.minPrice = undefined;
  if (found.minPrice !== undefined && found.maxPrice === undefined && next.maxPrice !== undefined && next.maxPrice < found.minPrice) next.maxPrice = undefined;

  return respondWith(next, vs);
}

function respondWith(next: Criteria, vs: Vehicle[]): { reply: Reply; criteria: Criteria } {
  const { list, relaxed } = runSearch(next, vs);

  if (!list.length) {
    return {
      reply: {
        text: "I don't have anything in stock that matches that right now. Try a higher budget or a different type, or message the team to ask what is arriving soon.",
        whatsapp: "Hello MD CARS, I couldn't find a match on the website. Can you help me find a car?",
      },
      criteria: { ...next, page: 0 },
    };
  }

  const start = next.page * PAGE;
  if (start >= list.length) {
    return {
      reply: { text: `That's everything I have for those filters (${list.length} in stock). Want to try a different budget or type?` },
      criteria: { ...next, page: 0 },
    };
  }

  const total = list.length;
  const shown = list.slice(start, start + PAGE);
  let lead: string;
  if (relaxed.length) {
    const what = relaxed.map((r) => (r === "budget" ? "your budget slightly" : `the ${r} preference`));
    lead = `I don't have an exact match for everything, so I loosened ${joinList(what)}. Closest options (${total} in stock):`;
  } else if (start === 0) {
    lead = `I found ${total} ${total === 1 ? "car" : "cars"} that fit. Top picks:`;
  } else {
    lead = "More options:";
  }

  let question = "";
  if (start === 0) {
    if (next.maxPrice === undefined && next.minPrice === undefined) question = "What budget should I stay within?";
    else if (!next.category && !next.make && !next.model) question = "Do you prefer an SUV, sedan, luxury car or something else?";
    else if (!next.condition) question = "Do you prefer brand new, foreign used or Nigerian used?";
  }
  const tail = question || (total > start + PAGE ? "Say “more” for other options." : "Tap a car for full details.");

  return { reply: { text: `${lead}\n\n${tail}`, cars: shown.map(card) }, criteria: next };
}
