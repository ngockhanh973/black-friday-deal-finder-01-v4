// chart.js — the price trail: one small SVG per deal that draws the
// price from the list price down to today's sale, with a dashed line at
// the 90-day floor when a tracker low is known. The trail comes straight
// from the deal's own trail in drops.js — list, any midpoints, sale —
// so the chart can never show a price the log does not hold.

import { money } from "./score.js";

export function elevatorChart(d, w, h) {
  const pts = d.trail;
  const lo = Math.min(...pts) * 0.97;
  const hi = Math.max(...pts) * 1.02;
  const padL = 52;
  const padR = 10;
  const padT = 14;
  const padB = 26;
  const xAt = (i) =>
    padL + ((w - padL - padR) * i) / Math.max(1, pts.length - 1);
  const yAt = (v) => padT + ((h - padT - padB) * (hi - v)) / (hi - lo);
  const path = pts
    .map((v, i) => (i === 0 ? "M" : "L") + xAt(i).toFixed(1) + "," + yAt(v).toFixed(1))
    .join(" ");
  const dots = pts
    .map((v, i) => {
      const anchor =
        i === 0 ? "start" : i === pts.length - 1 ? "end" : "middle";
      const lx =
        i === 0 ? xAt(i) + 2 : i === pts.length - 1 ? xAt(i) - 2 : xAt(i);
      const fill = i === pts.length - 1 ? "#0a6b2d" : "#33415c";
      return (
        '<circle cx="' +
        xAt(i).toFixed(1) +
        '" cy="' +
        yAt(v).toFixed(1) +
        '" r="4" fill="' +
        fill +
        '"/>' +
        '<text x="' +
        xAt(i).toFixed(1) +
        '" y="' +
        (yAt(v) - 8).toFixed(1) +
        '" text-anchor="' +
        anchor +
        '" font-size="11" fill="#1d2b45">' +
        money(v) +
        "</text>" +
        '<text x="' +
        lx.toFixed(1) +
        '" y="' +
        (h - 8) +
        '" text-anchor="' +
        anchor +
        '" font-size="10" fill="#5a6b85">' +
        d.labels[i] +
        "</text>"
      );
    })
    .join("");
  const floorY = d.floor != null ? yAt(d.floor) : null;
  const floorMark =
    floorY != null
      ? '<line x1="' +
        padL +
        '" y1="' +
        floorY.toFixed(1) +
        '" x2="' +
        (w - padR) +
        '" y2="' +
        floorY.toFixed(1) +
        '" stroke="#0a6b2d" stroke-dasharray="5 4" stroke-width="1.5"/>' +
        '<text x="' +
        (padL + 4) +
        '" y="' +
        (floorY - 5).toFixed(1) +
        '" text-anchor="start" font-size="10" fill="#0a6b2d">90-day floor ' +
        money(d.floor) +
        "</text>"
      : "";
  const axis =
    '<line x1="' +
    padL +
    '" y1="' +
    padT +
    '" x2="' +
    padL +
    '" y2="' +
    (h - padB) +
    '" stroke="#c3ccd9"/>' +
    '<text x="6" y="' +
    (padT + 4) +
    '" font-size="10" fill="#5a6b85">' +
    money(hi) +
    "</text>" +
    '<text x="6" y="' +
    (h - padB) +
    '" font-size="10" fill="#5a6b85">' +
    money(lo) +
    "</text>";
  return (
    '<svg viewBox="0 0 ' +
    w +
    " " +
    h +
    '" width="100%" role="img" aria-label="Price trail for ' +
    d.name +
    '">' +
    axis +
    floorMark +
    '<path d="' +
    path +
    '" fill="none" stroke="#b3202e" stroke-width="2.5"/>' +
    dots +
    "</svg>"
  );
}
