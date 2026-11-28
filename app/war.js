// war.js — the Evidence Grid. Eight products shoppers are hunting
// hardest, priced at every store we could verify this morning. Each cell
// carries its price and the store; the cheapest cell is green, and the
// line under the row says by how much the cheapest beats the next store
// and what the street price (the median of the stores shown) is. A
// product only makes this grid when we verified at least two store
// prices for it — a single-store row is a listing, not a war.

import { WAR_IDS, CK2, deals } from "./drops.js";
import { discountPercent, money, VERDICT_INFO, worthScore } from "./score.js";

function middleValue(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function warRow(deal) {
  const rows = [...deal.compare].sort((a, b) => a.price - b.price);
  const floor = rows[0].price;
  const tied = rows.filter((r) => r.price === floor).map((r) => r.store);
  const next = rows.find((r) => r.price > floor);
  const beatBy = next ? next.price - floor : 0;
  const street = middleValue(rows.map((r) => r.price));
  const info = VERDICT_INFO[deal.verdict];
  const cells = rows
    .map((r) => {
      const best = r.price === floor;
      const over = r.price - floor;
      const sub = best ? "Best price" : "+" + money(over).slice(1) + " more";
      return (
        '<td class="' +
        (best ? "war-best" : "") +
        '">' +
        '<span class="war-store">' +
        r.store +
        (best ? " ★ cheapest" : "") +
        '</span><span class="war-price">' +
        money(r.price) +
        '</span><span class="war-over">' +
        sub +
        "</span></td>"
      );
    })
    .join("");
  const tieNote =
    tied.length > 1
      ? " — a dead heat, every cheapest cell is green"
      : " — every store matches";
  const head =
    '<div class="war-head"><h3><a href="#/deal/' +
    deal.id +
    '">' +
    deal.name +
    "</a></h3>" +
    '<span class="badge" style="background:' +
    info.tint +
    ";color:" +
    info.colour +
    ";border-color:" +
    info.colour +
    '">' +
    info.label +
    '</span><span class="war-score">Score ' +
    worthScore(deal) +
    "/100 &middot; " +
    discountPercent(deal) +
    "% off at " +
    deal.store +
    "</span></div>";
  const line =
    '<p class="war-line">Cheapest is <strong>' +
    tied.join(" and ") +
    " at " +
    money(floor) +
    "</strong>" +
    (beatBy > 0
      ? " — beats the next store by <strong>" + money(beatBy) + "</strong>"
      : tieNote) +
    '. Median street price: <strong>' +
    money(street) +
    '</strong>. <a href="#/deal/' +
    deal.id +
    '">Full receipt &rarr;</a></p>';
  return (
    '<article class="war-row">' +
    head +
    '<table class="war-table"><tbody><tr>' +
    cells +
    "</tr></tbody></table>" +
    line +
    "</article>"
  );
}

export function warHtml() {
  const picked = WAR_IDS.map((id) => deals.find((d) => d.id === id)).filter(
    Boolean,
  );
  const rows = picked.map(warRow).join("");
  return (
    '<section class="war-intro"><h2>Price War — the Evidence Grid</h2>' +
    "<p>Eight products, priced at every store we could verify. The green cell is the cheapest right now; " +
    'the street price is the median of the stores shown, so a "sale" above it is not a sale at all. ' +
    "MacBook Air M5 is a dead heat at $999; the Switch 2 bundle ties at $499.99. Re-checked " +
    CK2 +
    ".</p></section>" +
    rows +
    '<p class="war-note">Prices re-checked ' +
    CK2 +
    ". Stores change prices during Black Friday — confirm at checkout.</p>"
  );
}
