// score.js — every number on a badge, worked out from the two prices.
//
// Nothing here is typed in by hand per deal: the discount, the dollars
// saved, the overnight move, the cheapest-store line and the 5–100 worth
// score all come out of the prices and the log in drops.js. That way a
// badge printed next to a price can never disagree with that price.
//
// The worth score is fresh-weighted on purpose. A cut that landed this
// morning outranks an equally deep cut that has sat there since last
// week, and that is what the default sort leans on.

const VERDICT_TABLE = [
  ["new-low", "NEW LOW", "#0a6b2d", "#dcf1e2", "Never this cheap before", 25],
  ["strong", "STRONG DEAL", "#0a4d9e", "#dbe8fb", "A serious cut, worth buying", 15],
  ["routine", "ROUTINE", "#7d5700", "#fbeec2", "This price shows up again and again", 5],
  ["inflated", "INFLATED", "#a31616", "#fbd9d9", "Much the same as it cost last month", -15],
];

export const VERDICT_INFO = {};
export const VERDICT_ORDER = {};
const VERDICT_SCORE = {};
VERDICT_TABLE.forEach(([key, label, colour, tint, blurb, pts], i) => {
  VERDICT_INFO[key] = { label, colour, tint, blurb };
  VERDICT_ORDER[key] = i;
  VERDICT_SCORE[key] = pts;
});

// Promo codes in the log: "" is an open cut, "P" needs Prime, "F" is a
// doorbuster or flash deal, "C<code>" needs a coupon code at checkout.
export function promoOf(d) {
  const p = d.promo || "";
  if (p === "P") {
    return { kind: "P", label: "PRIME-GATED", hint: "Prime needed for this price", code: null };
  }
  if (p === "F") {
    return { kind: "F", label: "DOORBUSTER", hint: "Ends tonight, while stock lasts", code: null };
  }
  if (p[0] === "C") {
    return { kind: "C", label: "COUPON", hint: "Enter the code at checkout", code: p.slice(1) };
  }
  return { kind: "", label: "OPEN CUT", hint: "No code, no membership, no rush", code: null };
}

export function gatePenalty(d) {
  const kind = promoOf(d).kind;
  if (kind === "P") return -8;
  if (kind === "C") return -4;
  if (kind === "F") return -2;
  return 0;
}

export function discountPercent(d) {
  if (!d.usual || d.usual <= 0) return 0;
  return Math.round(((d.usual - d.sale) / d.usual) * 1000) / 10;
}

export function dollarsSaved(d) {
  return Math.round((d.usual - d.sale) * 100) / 100;
}

// How the price moved between last night's check and this morning's.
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
  const mine = d.compare.find((row) => row.store === d.store);
  if (!mine) return 0;
  let beaten = 0;
  for (const row of d.compare) {
    if (row.price > mine.price) beaten += 1;
  }
  return beaten;
}

export function cheapestLine(d) {
  if (!d.compare || d.compare.length < 2) return null;
  const ordered = [...d.compare].sort((a, b) => a.price - b.price);
  const floor = ordered[0].price;
  const winners = ordered.filter((row) => row.price === floor).map((row) => row.store);
  const next = ordered.find((row) => row.price > floor);
  const mineCheapest = winners.includes(d.store);
  if (winners.length > 1) {
    return "Cheapest at " + winners.join(" + ") + " — dead heat at " + money(floor);
  }
  if (!next) return "Cheapest at " + winners[0] + " — only store checked";
  const suffix = mineCheapest ? "" : " (not this store)";
  return (
    "Cheapest at " + winners[0] + " — beats " + next.store +
    " by " + money(next.price - floor) + suffix
  );
}

export function scoreParts(d) {
  const pct = discountPercent(d);
  const cut = Math.min(50, Math.round(pct * 1.1));
  const verdict = VERDICT_SCORE[d.verdict] ?? 0;
  const war = Math.min(10, storesBeaten(d) * 5);
  let fresh = 0;
  if (dropToday(d) > 0) fresh = 10;
  else if (d.fresh === 1) fresh = 8;
  else if (d.fresh === 2) fresh = 4;
  const gate = gatePenalty(d);
  return { cut, verdict, war, fresh, gate, pct };
}

export function worthScore(d) {
  const parts = scoreParts(d);
  const total = parts.cut + parts.verdict + parts.war + parts.fresh + parts.gate;
  return Math.max(5, Math.min(100, total));
}

export function money(n) {
  const value = Number(n);
  const decimals = value % 1 === 0 ? 0 : 2;
  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 2,
  });
}

export function newLowSavings(list) {
  let sum = 0;
  for (const d of list) {
    if (d.verdict === "new-low") sum += dollarsSaved(d);
  }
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
  const tally = {};
  for (const d of list) {
    if (!tally[d.store]) tally[d.store] = { n: 0, lows: 0 };
    tally[d.store].n += 1;
    if (d.verdict === "new-low") tally[d.store].lows += 1;
  }
  return Object.entries(tally)
    .filter(([, v]) => v.n >= 2)
    .map(([store, v]) => ({
      store,
      n: v.n,
      lows: v.lows,
      pct: Math.round((v.lows / v.n) * 100),
    }))
    .sort((a, b) => b.pct - a.pct || b.n - a.n);
}

export function countByVerdict(list) {
  const counts = { "new-low": 0, strong: 0, routine: 0, inflated: 0 };
  for (const d of list) counts[d.verdict] += 1;
  return counts;
}
