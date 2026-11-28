// score.js — the arithmetic behind every badge. Everything here is
// derived from the two prices and the log in drops.js, so a badge can
// never disagree with the numbers printed next to it. The worth score is
// fresh-weighted: a deal that dropped today outranks an equally deep cut
// from last week, which is what the default sort uses.

const VERDICT_ROWS = [
  ["new-low", "NEW LOW", "#0a6b2d", "#dcf1e2", "Cheapest it has ever been", 25],
  ["strong", "STRONG DEAL", "#0a4d9e", "#dbe8fb", "A deep cut worth buying", 15],
  ["routine", "ROUTINE", "#7d5700", "#fbeec2", "This price keeps coming back", 5],
  ["inflated", "INFLATED", "#a31616", "#fbd9d9", "About what it cost last month", -15],
];
export const VERDICT_INFO = {};
export const VERDICT_ORDER = {};
const VERDICT_POINTS = {};
for (let i = 0; i < VERDICT_ROWS.length; i++) {
  const [key, label, colour, tint, blurb, pts] = VERDICT_ROWS[i];
  VERDICT_INFO[key] = { label, colour, tint, blurb };
  VERDICT_ORDER[key] = i;
  VERDICT_POINTS[key] = pts;
}

// promo: "" open cut, "P" Prime-gated, "F" doorbuster/flash, "C<code>" coupon.
export function promoOf(d) {
  const p = d.promo || "";
  if (p === "P") return { kind: "P", label: "PRIME-GATED", hint: "Needs Prime for this price", code: null };
  if (p === "F") return { kind: "F", label: "DOORBUSTER", hint: "Ends tonight — while stock lasts", code: null };
  if (p[0] === "C") return { kind: "C", label: "COUPON", hint: "Code needed at checkout", code: p.slice(1) };
  return { kind: "", label: "OPEN CUT", hint: "No code, no membership, no rush", code: null };
}
export function gatePenalty(d) {
  const k = promoOf(d).kind;
  if (k === "P") return -8;
  if (k === "C") return -4;
  if (k === "F") return -2;
  return 0;
}
export function discountPercent(d) {
  if (!d.usual || d.usual <= 0) return 0;
  const off = (d.usual - d.sale) / d.usual;
  return Math.round(off * 1000) / 10;
}
export function dollarsSaved(d) {
  return Math.round((d.usual - d.sale) * 100) / 100;
}
// What the price did between last night's check and this morning's.
export function dropToday(d) {
  if (d.lastNight == null || d.lastNight <= d.sale) return 0;
  return Math.round((d.lastNight - d.sale) * 100) / 100;
}
export function isFreshToday(d) {
  return d.fresh === 1 || d.fresh === 2 || dropToday(d) > 0;
}
export function freshLabel(d) {
  if (d.fresh === 1) return "NEW this morning";
  const drop = dropToday(d);
  if (drop > 0) return "Dropped " + money(drop) + " overnight";
  if (d.fresh === 2) return "Re-checked this morning";
  return "Checked last night";
}
export function storesBeaten(d) {
  if (!d.compare || d.compare.length < 2) return 0;
  const mine = d.compare.find((r) => r.store === d.store);
  if (!mine) return 0;
  let beaten = 0;
  for (const r of d.compare) if (r.price > mine.price) beaten += 1;
  return beaten;
}
export function cheapestLine(d) {
  if (!d.compare || d.compare.length < 2) return null;
  const sorted = [...d.compare].sort((a, b) => a.price - b.price);
  const floor = sorted[0].price;
  const winners = sorted.filter((r) => r.price === floor).map((r) => r.store);
  const next = sorted.find((r) => r.price > floor);
  const mineIsCheapest = winners.includes(d.store);
  if (winners.length > 1) return "Cheapest at " + winners.join(" + ") + " — dead heat at " + money(floor);
  if (!next) return "Cheapest at " + winners[0] + " — only store checked";
  const extra = mineIsCheapest ? "" : " (not this store)";
  return "Cheapest at " + winners[0] + " — beats " + next.store + " by " + money(next.price - floor) + extra;
}
export function scoreParts(d) {
  const pct = discountPercent(d);
  const cut = Math.min(50, Math.round(pct * 1.1));
  const verdict = VERDICT_POINTS[d.verdict] ?? 0;
  const war = Math.min(10, storesBeaten(d) * 5);
  let fresh = 0;
  if (dropToday(d) > 0) fresh = 10;
  else if (d.fresh === 1) fresh = 8;
  else if (d.fresh === 2) fresh = 4;
  const gate = gatePenalty(d);
  return { cut, verdict, war, fresh, gate, pct };
}
export function worthScore(d) {
  const p = scoreParts(d);
  const total = p.cut + p.verdict + p.war + p.fresh + p.gate;
  return Math.max(5, Math.min(100, total));
}
export function money(n) {
  const v = Number(n);
  const frac = v % 1 === 0 ? 0 : 2;
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: frac, maximumFractionDigits: 2 });
}
export function newLowSavings(list) {
  let sum = 0;
  for (const d of list) if (d.verdict === "new-low") sum += dollarsSaved(d);
  return sum;
}
export function biggestNewLow(list) {
  let best = null;
  for (const d of list) {
    if (d.verdict !== "new-low") continue;
    if (!best || dollarsSaved(d) > dollarsSaved(best)) best = d;
  }
  return best;
}
export function storeTrust(list) {
  const by = {};
  for (const d of list) {
    if (!by[d.store]) by[d.store] = { n: 0, lows: 0 };
    by[d.store].n += 1;
    if (d.verdict === "new-low") by[d.store].lows += 1;
  }
  return Object.entries(by).filter(([, v]) => v.n >= 2)
    .map(([store, v]) => ({ store, n: v.n, lows: v.lows, pct: Math.round((v.lows / v.n) * 100) }))
    .sort((a, b) => b.pct - a.pct || b.n - a.n);
}
export function countByVerdict(list) {
  const c = { "new-low": 0, strong: 0, routine: 0, inflated: 0 };
  for (const d of list) c[d.verdict] += 1;
  return c;
}
