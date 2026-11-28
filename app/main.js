// main.js — boot and router. Wires the controls, reads the hash (views:
// ledger, dropped-today, war, shame, one deal's receipt), and draws. The
// heavier views — war, shame, receipt, chart — load lazily with import(),
// so the first load stays the ledger alone.

import { CK2, CATS, STORES, deals } from "./drops.js";
import {
  SORTS,
  MISSIONS,
  state,
  applyFilters,
  resetFilters,
} from "./filter.js";
import { ledgerHtml, gridHtml, findDeal } from "./ledger.js";

const el = {};
const SLOTS = [
  ["root", "app"],
  ["search", "search"],
  ["cats", "category-chips"],
  ["missions", "mission-chips"],
  ["store", "store-filter"],
  ["discount", "discount-filter"],
  ["sort", "sort-select"],
  ["clear", "clear-filters"],
  ["count", "deal-count"],
  ["checked", "checked-day"],
];
for (const [key, id] of SLOTS) el[key] = document.getElementById(id);
const tabLinks = Array.from(document.querySelectorAll(".tab"));

function chipHtml(label, on) {
  const cls = "chip" + (on ? " active" : "");
  const pressed = on ? "true" : "false";
  return (
    '<button type="button" class="' +
    cls +
    '" aria-pressed="' +
    pressed +
    '">' +
    label +
    "</button>"
  );
}

function missionOn(m) {
  if (m.id === "dropped") return state.droppedToday;
  if (m.id === "under-50") return state.maxPrice === 50;
  if (m.id === "under-100") return state.maxPrice === 100;
  if (m.id === "gaming-300") {
    return state.maxPrice === 300 && state.category === "Gaming";
  }
  if (m.id === "no-strings") return state.noStrings;
  return false;
}

function paintControls() {
  el.cats.innerHTML = ["All", ...CATS]
    .map((c) => chipHtml(c, state.category === c))
    .join("");
  el.missions.innerHTML = MISSIONS.map((m) => chipHtml(m.label, missionOn(m))).join("");
  el.store.innerHTML =
    '<option value="All">All stores</option>' +
    STORES.map((s) => '<option value="' + s[0] + '">' + s[0] + "</option>").join("");
  el.store.value = state.store;
  el.discount.value = String(state.minDiscount);
  el.sort.innerHTML = SORTS.map(
    (s) => '<option value="' + s.id + '">' + s.label + "</option>",
  ).join("");
  el.sort.value = state.sort;
  const groups = [
    [el.cats, ["All", ...CATS]],
    [el.missions, MISSIONS],
  ];
  for (const [box, list] of groups) {
    Array.from(box.children).forEach((b, i) => {
      b.addEventListener("click", () => {
        if (box === el.cats) {
          state.category = list[i];
          draw();
        } else {
          resetFilters();
          list[i].run();
          draw();
        }
      });
    });
  }
}

function syncFromControls() {
  state.query = el.search.value.trim();
  if (el.store.value) state.store = el.store.value;
  if (el.discount.value !== "") state.minDiscount = Number(el.discount.value);
  if (el.sort.value) state.sort = el.sort.value;
}

function applyHashParams() {
  const rawHash = location.hash || "#/";
  const qm = rawHash.indexOf("?");
  if (qm < 0) return;
  const qp = new URLSearchParams(rawHash.slice(qm + 1));
  const catQ = qp.get("cat");
  if (catQ && (catQ === "All" || CATS.includes(catQ))) state.category = catQ;
  const storeQ = qp.get("store");
  if (storeQ && (storeQ === "All" || STORES.some((s) => s[0] === storeQ))) {
    state.store = storeQ;
  }
  const minQ = Number(qp.get("min"));
  if (minQ === 30 || minQ === 50) state.minDiscount = minQ;
  const maxQ = Number(qp.get("max"));
  if (maxQ === 50 || maxQ === 100 || maxQ === 300) state.maxPrice = maxQ;
  const sortQ = qp.get("sort");
  if (sortQ && SORTS.some((s) => s.id === sortQ)) state.sort = sortQ;
  if (qp.get("dropped") === "1") state.droppedToday = true;
  const queryQ = qp.get("q");
  if (queryQ) {
    state.query = queryQ;
    el.search.value = queryQ;
  }
}

function highlightTab(h) {
  let view = "grid";
  if (h.startsWith("#/deal/")) view = "deal";
  else if (h.startsWith("#/war")) view = "war";
  else if (h.startsWith("#/shame")) view = "shame";
  for (const t of tabLinks) {
    t.classList.toggle("active", t.dataset.view === view);
  }
}

function onGridView(hash) {
  return (
    hash.startsWith("#/") &&
    !hash.startsWith("#/deal") &&
    !hash.startsWith("#/war") &&
    !hash.startsWith("#/shame")
  );
}

async function draw() {
  paintControls();
  syncFromControls();
  applyHashParams();
  paintControls();
  const hash = location.hash || "#/";
  highlightTab(hash);
  if (hash.startsWith("#/deal/")) {
    const deal = findDeal(hash.slice(7).split("?")[0]);
    if (deal) {
      const [pc, rc] = await Promise.all([
        import("./chart.js"),
        import("./receipt.js"),
      ]);
      el.root.innerHTML = rc.detailHtml(deal, pc.elevatorChart(deal, 560, 220));
    } else {
      el.root.innerHTML =
        '<p class="empty">No deal with that id. <a href="#/">Back to the ledger</a>.</p>';
    }
  } else if (hash.startsWith("#/war")) {
    const w = await import("./war.js");
    el.root.innerHTML = w.warHtml();
  } else if (hash.startsWith("#/shame")) {
    const s = await import("./shame.js");
    el.root.innerHTML = s.shameHtml();
  } else if (hash.startsWith("#/?dropped=1") || hash === "#/drops") {
    state.droppedToday = true;
    el.root.innerHTML = gridHtml();
  } else {
    el.root.innerHTML = ledgerHtml();
  }
  const shown = onGridView(hash) ? applyFilters().length : deals.length;
  el.count.textContent = shown + " of " + deals.length + " deals";
  window.scrollTo(0, 0);
}

document.addEventListener("click", (ev) => {
  const btn = ev.target.closest ? ev.target.closest(".copy-code") : null;
  if (!btn) return;
  const code = btn.getAttribute("data-code") || "";
  const done = () => {
    btn.textContent = "Copied!";
    setTimeout(() => {
      btn.textContent = "Copy code";
    }, 1500);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(done, () => {
      btn.textContent = code;
    });
  } else {
    btn.textContent = code;
  }
});

el.search.addEventListener("input", draw);
el.store.addEventListener("change", draw);
el.discount.addEventListener("change", draw);
el.sort.addEventListener("change", draw);
el.clear.addEventListener("click", () => {
  resetFilters();
  el.search.value = "";
  el.discount.value = "0";
  draw();
});
window.addEventListener("hashchange", draw);

el.checked.textContent =
  "All prices checked 27 Nov evening, re-checked " + CK2;
draw();
