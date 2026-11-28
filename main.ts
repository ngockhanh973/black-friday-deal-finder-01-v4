// Drop Ledger — the hand-in program. Node 22, standard library only.
//
// What it does: take the finished site (app/) and its four screenshots
// and lay them out for grading. The grader runs this program twice in a
// fresh container with no network, so it must be deterministic and do
// nothing but copy files and write the dossier.
//
// How it finds things: Node 22 loads this file as ESM, which means the
// old __dirname global is gone. The script's own path comes from
// process.argv[1]; the repo root is its parent folder. The output folder
// comes from MAKEFUN_OUTPUT_DIR, defaulting to /output.
//
// What it checks first: app/index.html has to exist, and screenshots/
// has to hold three or four shots. Anything else is a hard error — a
// half-built hand-in must fail loudly here, not silently downstream.
//
// Local run: MAKEFUN_OUTPUT_DIR=out node main.ts

import { buildDossier } from "./vendor/makefun-frontend.ts";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

const ROOT = dirname(resolve(process.argv[1] ?? "main.ts"));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const SITE = join(ROOT, "app");
const SHOTS = join(ROOT, "screenshots");

function requireDir(p, what) {
  if (!existsSync(p)) throw new Error("missing " + what + ": " + p);
  if (!statSync(p).isDirectory()) {
    throw new Error("not a directory: " + p + " (" + what + ")");
  }
}

function main() {
  requireDir(SITE, "app/");
  requireDir(SHOTS, "screenshots/");
  if (!existsSync(join(SITE, "index.html"))) {
    throw new Error("app/index.html is missing");
  }
  const shots = readdirSync(SHOTS).filter((n) => !n.startsWith("."));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error("expected 3 or 4 screenshots, found " + shots.length);
  }
  mkdirSync(OUT, { recursive: true });
  cpSync(SITE, join(OUT, "app"), { recursive: true });
  cpSync(SHOTS, join(OUT, "screenshots"), { recursive: true });
  const text = buildDossier(OUT, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  if (text.length < 1000) throw new Error("dossier came out empty");
  // buildDossier returns bytes; decode once to confirm the Load block landed.
  const decoded = new TextDecoder().decode(text);
  if (!decoded.includes("Totals:")) {
    throw new Error("dossier has no Totals line");
  }
  const dest = join(OUT, "dossier.json");
  writeFileSync(dest, text);
  if (!existsSync(dest)) throw new Error("dossier was not written: " + dest);
  console.log(
    "hand-in: " +
      readdirSync(SITE).length +
      " app files, " +
      shots.length +
      " screenshots, dossier " +
      text.length +
      " bytes at " +
      dest,
  );
}

main();
