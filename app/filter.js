// filter.js — the finder's working state: one search box, category
// chips, store and discount selects, and the sorts. The default sort is
// the fresh-weighted score, so this morning's drops sit at the top
// without the shopper having to ask for them. "Dropped today" is a
// proper filter, not a sort tacked on afterwards: it keeps only deals
// that are new this morning, were re-checked live, or fell in price
// overnight.

import { deals } from "./drops.js";
import {
  discountPercent,
  VERDICT_ORDER,
  worthScore,
  dropToday,
  isFreshToday,
} from "./score.js";

export const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  maxPrice: 0,
  sort: "fresh",
  droppedToday: false,
  newLowsOnly: false,
  noStrings: false,
};

export const SORTS = [
  { id: "fresh", label: "Fresh drops first" },
  { id: "biggest-drop", label: "Biggest drop today" },
  { id: "score", label: "Highest score" },
  { id: "biggest-off", label: "Biggest discount" },
  { id: "biggest-save", label: "Biggest saving ($)" },
  { id: "lowest-price", label: "Lowest price" },
];

export const MISSIONS = [
  {
    id: "dropped",
    label: "Dropped today",
    run: () => {
      state.droppedToday = true;
    },
  },
  {
    id: "under-50",
    label: "Under $50",
    run: () => {
      state.maxPrice = 50;
    },
  },
  {
    id: "under-100",
    label: "Under $100",
    run: () => {
      state.maxPrice = 100;
    },
  },
  {
    id: "gaming-300",
    label: "Gaming setup under $300",
    run: () => {
      state.maxPrice = 300;
      state.category = "Gaming";
    },
  },
  {
    id: "no-strings",
    label: "Buy now, no strings attached",
    run: () => {
      state.noStrings = true;
    },
  },
];

function matches(d) {
  const q = state.query.trim().toLowerCase();
  if (
    q &&
    !(
      d.name.toLowerCase().includes(q) ||
      d.store.toLowerCase().includes(q) ||
      d.cat.toLowerCase().includes(q)
    )
  ) {
    return false;
  }
  if (state.category !== "All" && d.cat !== state.category) return false;
  if (state.store !== "All" && d.store !== state.store) return false;
  if (discountPercent(d) < state.minDiscount) return false;
  if (state.maxPrice > 0 && d.sale > state.maxPrice) return false;
  if (state.droppedToday && !isFreshToday(d)) return false;
  if (state.newLowsOnly && d.verdict !== "new-low") return false;
  if (state.noStrings && d.promo !== "") return false;
  return true;
}

export function applyFilters() {
  const list = deals.filter(matches);
  const byScore = (a, b) => worthScore(b) - worthScore(a);
  if (state.sort === "biggest-drop") {
    return list.sort((a, b) => dropToday(b) - dropToday(a) || byScore(a, b));
  }
  if (state.sort === "score") return list.sort(byScore);
  if (state.sort === "biggest-off") {
    return list.sort(
      (a, b) => discountPercent(b) - discountPercent(a) || byScore(a, b),
    );
  }
  if (state.sort === "biggest-save") {
    return list.sort(
      (a, b) => b.usual - b.sale - (a.usual - a.sale) || byScore(a, b),
    );
  }
  if (state.sort === "lowest-price") {
    return list.sort((a, b) => a.sale - b.sale || byScore(a, b));
  }
  return list.sort(
    (a, b) => byScore(a, b) || VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict],
  );
}

export function resetFilters() {
  state.query = "";
  state.category = "All";
  state.store = "All";
  state.minDiscount = 0;
  state.maxPrice = 0;
  state.sort = "fresh";
  state.droppedToday = false;
  state.newLowsOnly = false;
  state.noStrings = false;
}
