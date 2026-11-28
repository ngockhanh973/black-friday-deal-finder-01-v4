// ledger.js — the main board: the at-a-glance strip, the "dropped
// today" rail, and the deal cards. A card is a ledger entry, not a
// poster: the verdict, the drop, the floor and the evidence all sit on
// the card itself, so the grid alone answers "is this really a deal, and
// did it move today".

import { deals, CK1, CK2, DOOR_END } from "./drops.js";
import { applyFilters, state } from "./filter.js";
import {
  VERDICT_INFO,
  promoOf,
  discountPercent,
  dollarsSaved,
  money,
  worthScore,
  cheapestLine,
  dropToday,
  isFreshToday,
  newLowSavings,
  biggestNewLow,
  storeTrust,
  countByVerdict,
} from "./score.js";

export function findDeal(id) {
  return deals.find((d) => d.id === id);
}

function badge(d) {
  const info = VERDICT_INFO[d.verdict];
  return (
    '<span class="badge" style="background:' +
    info.tint +
    ";color:" +
    info.colour +
    ";border-color:" +
    info.colour +
    '">' +
    info.label +
    "</span>"
  );
}

function dropLine(d) {
  const drop = dropToday(d);
  if (drop > 0) {
    return (
      '<p class="drop-line down">&darr; $' +
      drop.toFixed(2).replace(/\.00$/, "") +
      " since last night ($" +
      Number(d.lastNight).toLocaleString("en-US") +
      " &rarr; " +
      money(d.sale) +
      ")</p>"
    );
  }
  if (d.fresh === 1) {
    return (
      '<p class="drop-line new">NEW this morning &middot; first seen ' +
      CK2 +
      "</p>"
    );
  }
  if (d.fresh === 2) {
    return '<p class="drop-line live">Re-checked live this morning</p>';
  }
  return "";
}

function floorLine(d) {
  if (d.floor == null) return "";
  if (d.verdict === "new-low") {
    return (
      '<p class="floor-line">90-day floor: <strong>' +
      money(d.floor) +
      "</strong> — this price IS the floor</p>"
    );
  }
  if (d.floor < d.sale) {
    return (
      '<p class="floor-line warn">90-day floor: <strong>' +
      money(d.floor) +
      "</strong> — " +
      money(d.sale - d.floor) +
      " above the floor</p>"
    );
  }
  return (
    '<p class="floor-line">90-day floor: <strong>' +
    money(d.floor) +
    "</strong></p>"
  );
}

export function cardHtml(d) {
  const info = VERDICT_INFO[d.verdict];
  const promo = promoOf(d);
  const cheap = cheapestLine(d);
  const when = d.fresh === 0 ? CK1 : CK2;
  const copyBtn = promo.code
    ? ' &middot; code <button type="button" class="copy-code" data-code="' +
      promo.code +
      '">Copy code</button>'
    : "";
  return (
    '<article class="card" data-id="' +
    d.id +
    '">' +
    '<div class="card-top">' +
    badge(d) +
    '<span class="cat">' +
    d.cat +
    "</span></div>" +
    '<h3><a href="#/deal/' +
    d.id +
    '">' +
    d.name +
    "</a></h3>" +
    '<p class="store-line">' +
    d.store +
    ' &middot; <a class="store-link" href="' +
    d.url +
    '" target="_blank" rel="noopener">View at ' +
    d.store +
    " &nearr;</a></p>" +
    '<p class="price-line"><span class="sale">' +
    money(d.sale) +
    '</span><span class="usual"><s>' +
    money(d.usual) +
    '</s></span><span class="off">-' +
    discountPercent(d) +
    '%</span><span class="save">save ' +
    money(dollarsSaved(d)) +
    "</span></p>" +
    dropLine(d) +
    floorLine(d) +
    '<p class="evidence"><strong>Why ' +
    info.label.toLowerCase() +
    ":</strong> " +
    d.evidence +
    "</p>" +
    (cheap ? '<p class="cheap-line">' + cheap + "</p>" : "") +
    '<p class="promo-line"><span class="promo-chip">' +
    promo.label +
    "</span> " +
    promo.hint +
    copyBtn +
    (d.cond ? " &middot; " + d.cond : "") +
    "</p>" +
    '<p class="checked">Checked ' +
    when +
    " &middot; Source: " +
    d.source +
    " &middot; Score " +
    worthScore(d) +
    "/100</p>" +
    '<p class="card-actions"><a class="btn" href="#/deal/' +
    d.id +
    '">Full receipt</a><a class="btn ghost" href="' +
    d.url +
    '" target="_blank" rel="noopener">Buy at ' +
    d.store +
    "</a></p></article>"
  );
}

export function glanceHtml() {
  const counts = countByVerdict(deals);
  const fresh = deals.filter(isFreshToday).length;
  const lows = newLowSavings(deals);
  const big = biggestNewLow(deals);
  const named = new Set(deals.map((d) => d.store));
  for (const d of deals) {
    if (d.compare) for (const r of d.compare) named.add(r.store);
  }
  const trust = storeTrust(deals);
  const bars = trust
    .map(
      (t) =>
        '<span class="trust-bar"><strong>' +
        t.store +
        "</strong> " +
        t.n +
        " deals &middot; " +
        t.lows +
        " new low" +
        (t.lows === 1 ? "" : "s") +
        " (" +
        t.pct +
        "%)</span>",
    )
    .join("");
  const biggest = big ? big.name + " — " + money(dollarsSaved(big)) : "—";
  return (
    '<section class="glance" aria-label="At a glance">' +
    '<div class="glance-nums">' +
    "<span><strong>" +
    deals.length +
    "</strong> deals</span>" +
    "<span><strong>" +
    counts["new-low"] +
    "</strong> new lows</span>" +
    "<span><strong>" +
    fresh +
    "</strong> fresh this morning</span>" +
    "<span><strong>" +
    money(lows) +
    "</strong> saved on the new lows</span>" +
    "<span><strong>" +
    named.size +
    "</strong> stores</span>" +
    "<span>checked " +
    CK2 +
    "</span></div>" +
    '<p class="glance-big">Buy the ' +
    counts["new-low"] +
    " new lows instead of list: save <strong>" +
    money(lows) +
    "</strong>. Biggest single saving: <strong>" +
    biggest +
    "</strong>. Best Buy doorbusters end tonight, " +
    DOOR_END +
    ".</p>" +
    '<p class="trust-line">Top five stores by deal count: ' +
    bars +
    "</p></section>"
  );
}

export function dropRailHtml() {
  const fresh = deals
    .filter(isFreshToday)
    .sort(
      (a, b) => dropToday(b) - dropToday(a) || worthScore(b) - worthScore(a),
    );
  const items = fresh
    .slice(0, 8)
    .map((d) => {
      const drop = dropToday(d);
      const tag =
        drop > 0
          ? "&darr;$" + drop.toFixed(0) + " overnight"
          : d.fresh === 1
            ? "NEW today"
            : "re-checked";
      return (
        '<a class="rail-item" href="#/deal/' +
        d.id +
        '"><strong>' +
        d.name +
        "</strong><span>" +
        money(d.sale) +
        " <s>" +
        money(d.usual) +
        "</s> &middot; " +
        tag +
        "</span></a>"
      );
    })
    .join("");
  return (
    '<section class="rail"><h2>Dropped today — the fresh rail</h2>' +
    "<p>" +
    fresh.length +
    " of " +
    deals.length +
    " deals moved this morning: new listings, live re-checks, and one overnight cut. " +
    "Best Buy doorbusters end tonight, " +
    DOOR_END +
    "; Walmart and Target run through Sunday 29 Nov.</p>" +
    '<div class="rail-row">' +
    items +
    "</div>" +
    '<p><a class="btn" href="#/?dropped=1">Show all ' +
    fresh.length +
    " fresh deals &rarr;</a></p></section>"
  );
}

export function gridHtml() {
  const list = applyFilters();
  const shown = list.length;
  const head =
    '<p class="count-line">Showing <strong>' +
    shown +
    " of " +
    deals.length +
    " deals</strong>" +
    (state.droppedToday ? " &middot; dropped today only" : "") +
    (state.query ? ' &middot; matching &ldquo;' + state.query + "&rdquo;" : "") +
    "</p>";
  if (shown === 0) {
    return (
      head +
      '<p class="empty">Nothing matches those filters. Clear them and try a wider net — the ledger still holds ' +
      deals.length +
      " deals.</p>"
    );
  }
  return head + '<div class="grid">' + list.map(cardHtml).join("") + "</div>";
}

export function ledgerHtml() {
  return glanceHtml() + dropRailHtml() + gridHtml();
}
