// receipt.js — the full receipt for one deal: every fact behind the
// verdict, in one place, as a checklist a shopper can tick off. Price,
// usual price, the overnight move, the floor, the cheapest-store line,
// the promo kind and its condition, the source and its quote, and the
// score split into its parts, so the number at the top is never a black
// box. The Condition row only shows when the deal actually has one.

import { CK1, CK2 } from "./drops.js";
import {
  VERDICT_INFO,
  promoOf,
  discountPercent,
  dollarsSaved,
  money,
  worthScore,
  scoreParts,
  cheapestLine,
  dropToday,
  freshLabel,
} from "./score.js";

export function detailHtml(d, chartSvg) {
  const info = VERDICT_INFO[d.verdict];
  const promo = promoOf(d);
  const parts = scoreParts(d);
  const cheap = cheapestLine(d);
  const when = d.fresh === 0 ? CK1 : CK2;
  const drop = dropToday(d);
  const checks = [];
  checks.push(["Price today", money(d.sale) + " at " + d.store]);
  checks.push([
    "Usual price",
    money(d.usual) +
      " — " +
      discountPercent(d) +
      "% off, save " +
      money(dollarsSaved(d)),
  ]);
  if (drop > 0) {
    checks.push([
      "Overnight move",
      "Fell " +
        money(drop) +
        " since last night (" +
        money(d.lastNight) +
        " → " +
        money(d.sale) +
        ")",
    ]);
  } else {
    checks.push([
      "Overnight move",
      d.fresh === 1
        ? "New listing this morning — no last-night price"
        : "No move since last night's check",
    ]);
  }
  if (d.floor != null) {
    let floorText = money(d.floor);
    if (d.verdict === "new-low") floorText += " — this price is the floor";
    else if (d.floor < d.sale) {
      floorText += " — " + money(d.sale - d.floor) + " above it";
    }
    checks.push(["90-day floor", floorText]);
  }
  if (cheap) checks.push(["Cheapest store", cheap]);
  checks.push([
    "Promo kind",
    promo.label + " — " + promo.hint + (promo.code ? " (code " + promo.code + ")" : ""),
  ]);
  const condText = (d.note || "").trim() || (d.cond || "").trim();
  if (condText) checks.push(["Condition", condText]);
  checks.push(["Source", d.source + ' — "' + d.evidence + '"']);
  checks.push(["Checked", when + " · " + freshLabel(d)]);
  const rows = checks
    .map(
      ([k, v]) =>
        '<div class="check-row"><span class="check-key">' +
        k +
        '</span><span class="check-val">' +
        v +
        "</span></div>",
    )
    .join("");
  const breakdown =
    "<p class=\"score-break\">Score " +
    worthScore(d) +
    "/100 = cut " +
    parts.cut +
    " + verdict " +
    parts.verdict +
    " + war " +
    parts.war +
    " + fresh " +
    parts.fresh +
    " + gate " +
    parts.gate +
    "</p>";
  const badgeHtml =
    '<span class="badge" style="background:' +
    info.tint +
    ";color:" +
    info.colour +
    ";border-color:" +
    info.colour +
    '">' +
    info.label +
    "</span>";
  return (
    '<section class="receipt"><p><a href="#/">&larr; Back to the ledger</a></p>' +
    "<h2>" +
    d.name +
    "</h2>" +
    "<p>" +
    badgeHtml +
    ' <span class="receipt-blurb">' +
    info.blurb +
    "</span></p>" +
    '<p class="price-line big"><span class="sale">' +
    money(d.sale) +
    '</span><span class="usual"><s>' +
    money(d.usual) +
    '</s></span><span class="off">-' +
    discountPercent(d) +
    '%</span><span class="save">save ' +
    money(dollarsSaved(d)) +
    "</span></p>" +
    breakdown +
    '<div class="checklist">' +
    rows +
    "</div>" +
    '<div class="chart-box">' +
    chartSvg +
    "</div>" +
    '<p class="card-actions"><a class="btn" href="' +
    d.url +
    '" target="_blank" rel="noopener">Buy at ' +
    d.store +
    " &nearr;</a>" +
    (cheap ? ' <a class="btn ghost" href="#/war">See the Price War</a>' : "") +
    "</p>" +
    '<p class="checked">Checked ' +
    when +
    " &middot; Source: " +
    d.source +
    ". Prices move during Black Friday — confirm at checkout.</p></section>"
  );
}
