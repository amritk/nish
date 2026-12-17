// The par-json-lines kernel (bench/par-json-lines.ts) timed as the loop
// (`seq`) and as the caller's `parallelFrom` (`par`), interleaved, with an
// A-vs-A pair for the noise band (docs/BENCHMARKS.md, "Data parallelism").
//
//   node bench/par-json-lines/run.mjs [--compiler <nish>] [--rounds <n>]
//
// bench/run.mjs times every `seq` run of a kernel before its `par` runs, so a
// drift in the machine lands on one side only. Here one binary is built and
// copied byte for byte, and each round runs seq, par, the copy's seq and the
// copy's par once each, the order rotated by one place a round so that no
// side always runs first. The first round is a warm-up and is not kept. Each
// side reports its min, median and spread (max less min) of process wall
// time in ms; the band is each mode's gap between the binary's median and its
// copy's. Every run must print the same checksum. After the rounds, one more
// run of each mode under bench/rss.c gives its peak resident set in KB.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { compileArgv, compilerFrom } from "../compiler.mjs";

const root = path.resolve(import.meta.dirname, "..", "..");
const entry = path.join(root, "bench", "par-json-lines.ts");
const outDir = path.join(root, "build", "bench", "par-json-lines-interleaved");
const TIMEOUT_MS = 300_000;
/** Timed rounds when --rounds is not given; the repository's rule asks for 5 or more. */
const DEFAULT_ROUNDS = 11;

const fail = (msg) => {
  console.error(`bench/par-json-lines/run.mjs: ${msg}`);
  process.exit(2);
};

const nishc = compilerFrom(process.argv);
let rounds = DEFAULT_ROUNDS;
const argv = nishc.rest;
for (let i = 2; i < argv.length; i++) {
  if (argv[i] === "--rounds") {
    rounds = Number(argv[++i]);
    if (!Number.isInteger(rounds) || rounds < 1) {
      fail("--rounds needs a positive whole number");
    }
  } else {
    fail(`unknown option ${argv[i]}`);
  }
}

fs.mkdirSync(outDir, { recursive: true });
const bin = path.join(outDir, "main");
const built = spawnSync(
  nishc.cmd,
  compileArgv(nishc, [
    entry,
    "-o",
    `${outDir}/`,
    "--link",
    bin,
    "--profile",
    "speed",
  ]),
  { cwd: root, encoding: "utf8", timeout: TIMEOUT_MS },
);
if (built.status !== 0) {
  fail(
    `building bench/par-json-lines.ts failed\n${built.stdout}${built.stderr}`,
  );
}
const copy = path.join(outDir, "main-copy");
fs.copyFileSync(bin, copy);
fs.chmodSync(copy, 0o755);

const rssHelper = path.join(outDir, "rss");
const rssBuilt = spawnSync(
  process.env.CC || "clang",
  ["-O2", path.join(root, "bench", "rss.c"), "-o", rssHelper],
  {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
  },
);
if (rssBuilt.status !== 0) {
  fail(`building bench/rss.c failed\n${rssBuilt.stderr}`);
}

const sides = [
  { label: "seq", exe: bin, mode: "seq" },
  { label: "par", exe: bin, mode: "par" },
  { label: "seq (copy)", exe: copy, mode: "seq" },
  { label: "par (copy)", exe: copy, mode: "par" },
];

let checksum = null;
/** Process wall time in ms of one run of `side`. */
const timeOnce = (side) => {
  const t0 = process.hrtime.bigint();
  const r = spawnSync(side.exe, [side.mode], {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
  });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  if (r.status !== 0) {
    fail(
      `${side.label} exited ${r.status ?? r.signal}\n${r.stdout}${r.stderr}`,
    );
  }
  const out = r.stdout.trim();
  checksum ??= out;
  if (out !== checksum) {
    fail(`${side.label} printed ${out}; the first run printed ${checksum}`);
  }
  return ms;
};

// times[j][k]: side j's wall time in timed round k.
const times = sides.map(() => []);
for (let k = 0; k <= rounds; k++) {
  for (let s = 0; s < sides.length; s++) {
    const j = (s + k) % sides.length;
    const ms = timeOnce(sides[j]);
    if (k > 0) {
      times[j].push(ms);
    }
  }
}

/** The median of `xs`. */
const median = (xs) => {
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
};
const fmt = (n) => n.toFixed(1);

const cpu = os.cpus()[0]?.model ?? "unknown CPU";
const head = spawnSync("git", ["rev-parse", "HEAD"], {
  cwd: root,
  encoding: "utf8",
  timeout: TIMEOUT_MS,
});
console.log(
  `par-json-lines: ${rounds} interleaved rounds after 1 warm-up, ${cpu}, ${os.availableParallelism()} logical cores, commit ${head.stdout.trim()}`,
);
console.log(`checksum: ${checksum}`);
console.log("");
console.log("| Side | Min | Median | Spread (max - min) | Rounds (ms) |");
console.log("| --- | ---: | ---: | ---: | --- |");
const stats = times.map((xs) => ({
  min: Math.min(...xs),
  median: median(xs),
  max: Math.max(...xs),
}));
for (const [j, side] of sides.entries()) {
  const s = stats[j];
  console.log(
    `| ${side.label} | ${fmt(s.min)} | ${fmt(s.median)} | ${fmt(s.max - s.min)} | ${times[j].map(fmt).join(", ")} |`,
  );
}
console.log("");
for (const mode of [0, 1]) {
  const a = stats[mode].median;
  const b = stats[mode + 2].median;
  console.log(
    `band (${sides[mode].mode}, A-vs-A medians): ${fmt(a)} vs ${fmt(b)}, ${((Math.abs(a - b) / Math.min(a, b)) * 100).toFixed(1)}%`,
  );
}
/** Peak resident set in KB of one run of `bin mode` (bench/rss.c). */
const peakRssKb = (mode) => {
  const r = spawnSync(rssHelper, [bin, mode], {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
  });
  const kb = r.stdout.trim();
  if (r.status !== 0 || !/^\d+$/.test(kb)) {
    fail(`bench/rss.c on ${mode} exited ${r.status ?? r.signal}: ${kb}`);
  }
  return Number(kb);
};
console.log(`peak RSS (KB): seq ${peakRssKb("seq")}, par ${peakRssKb("par")}`);
console.log(
  `speedup: ${(stats[0].median / stats[1].median).toFixed(2)}x on medians, ${(stats[0].min / stats[1].min).toFixed(2)}x on minima`,
);
