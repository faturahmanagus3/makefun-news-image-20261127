// The World in One Day: 27 November 2026 — make.fun news-image-20261127 entry.
// Node 22, standard library only, fully offline and deterministic.
// The poster image ships in this repository as poster.png, beside this file.
// The harness contract (program/v1): write the entry image to
// <output dir>/entry.png, where the output dir is $MAKEFUN_OUTPUT_DIR when
// set and /output otherwise. The same bytes are written on every run.

import { copyFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the shipped image from this file's own directory, never from the
// process working directory, so the program behaves the same wherever the
// harness invokes it from.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "poster.png");

// The gate accepts at most 1 MiB; refuse to emit anything else so a bad
// asset fails loudly here instead of silently at grading time.
const MAX_BYTES = 1_048_576;
let size: number;
try {
  size = statSync(source).size;
} catch {
  throw new Error(`poster image missing beside main.ts: ${source}`);
}
if (size === 0 || size > MAX_BYTES) {
  throw new Error(`poster image size ${size} outside allowed range 1..${MAX_BYTES}`);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destination = join(outputDir, "entry.png");

copyFileSync(source, destination);

// Byte-length sanity check: the output must be exactly the shipped image.
const written = statSync(destination).size;
if (written !== size) {
  throw new Error(`output size mismatch: wrote ${written}, expected ${size}`);
}
