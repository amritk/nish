// Parsing takes time in proportion to the text, whatever the text holds. Each
// shape below is parsed eight times at one size and once at eight times that
// size, the same number of bytes either way, and the two times are compared: a
// parse that is linear in its text gives about 1, and one that is quadratic
// gives about 8. A ratio needs no absolute time, so a slow or loaded machine
// moves both sides. The run's own time limit in tests/run.js ends a hang.
import {
  YamlOptions,
  YamlStream,
  parseYaml,
  parseYamlWith,
  yamlErrorName
} from "nish/yaml";

/** Halfway, in proportion, between the ratio of a linear parse and that of a quadratic one. */
const MOST_RATIO: f64 = 3.0;
/** Rounds of each measurement; the fastest one counts. */
const ROUNDS: i32 = 3;

/** The fastest of `ROUNDS` runs of parsing `text` `times` times, in nanoseconds. */
const parseNanos = (text: string, times: i32): f64 => {
  let best: f64 = 1.0e18;
  let seen: i64 = 0;
  for (let round: i32 = 0; round < ROUNDS; round += 1) {
    const start: i64 = monotonicNanos();
    for (let i: i32 = 0; i < times; i += 1) {
      seen += toI64(parseYaml(text).diagnosticCount());
    }
    const took: f64 = toF64(monotonicNanos() - start);
    if (took < best) {
      best = took;
    }
  }
  // Reads what every parse answered, so none of them can be dropped.
  return seen >= 0 ? best : 0.0;
};

/** Whether `large`, eight times the size of `small`, takes no more than its share. Prints the times only when it does not. */
const linear = (shape: string, small: string, large: string): boolean => {
  const eight: f64 = parseNanos(small, 8);
  const one: f64 = parseNanos(large, 1);
  const held: boolean = one <= eight * MOST_RATIO;
  console.log(held ? `${shape}: linear` : `${shape}: ${one / eight} times its share`);
  return held;
};

/**
 * A map of `2 ** pairs` different keys that share one unseeded 32-bit FNV-1a
 * hash. Each pair of blocks takes that hash from one state to one other, so
 * either choice at each place leaves the whole key's hash the same.
 */
const collidingKeys = (pairs: i32): string => {
  const lines: string[] = [];
  const count: i32 = 1 << pairs;
  for (let n: i32 = 0; n < count; n += 1) {
    lines.push((n & 1) === 0 ? "glbvs" : "yacxa");
    for (let bit: i32 = 1; bit < pairs; bit += 1) {
      lines.push(((n >> bit) & 1) === 0 ? "mlbvs" : "sacxa");
    }
    lines.push(": 0\n");
  }
  return lines.join("");
};

/** `length` bytes of plain scalar. */
const longWord = (length: i32): string => {
  const bytes: string[] = [];
  for (let i: i32 = 0; i < length; i += 1) {
    bytes.push("x");
  }
  return bytes.join("");
};

/** A map whose `n` collection keys each hold an alias to one scalar of `n * 10` bytes. */
const aliasInKeys = (n: i32): string => {
  const lines: string[] = [`? &long ${longWord(n * 10)}\n: 0\n`];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push(`? [${i}, *long]\n: 0\n`);
  }
  return lines.join("");
};

/** A map whose last `n` keys are aliases to its first, a scalar of `n * 10` bytes. */
const aliasAsKeys = (n: i32): string => {
  const lines: string[] = [`? &long ${longWord(n * 10)}\n: 0\n`];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("*long : 0\n");
  }
  return lines.join("");
};

/** A scalar of `n * 20` bytes, then `n` small maps that each have it as a key before their scalar ones. */
const aliasThenScalars = (n: i32): string => {
  const lines: string[] = [`- &long ${longWord(n * 20)}\n`];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("- {*long : 0, a, b, c, d, e, f, g, h, i, j, k, l, m, n}\n");
  }
  return lines.join("");
};

/** One map of a thousand aliases to a scalar of `n * 10` bytes, then one of `n` and a scalar key. */
const aliasesPastLimit = (n: i32): string => {
  const lines: string[] = [`- &long ${longWord(n * 10)}\n-\n`];
  for (let i: i32 = 0; i < 1000; i += 1) {
    lines.push("  *long : 0\n");
  }
  lines.push("-\n");
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("  *long : 0\n");
  }
  lines.push("  z: 0\n");
  return lines.join("");
};

/** A flow sequence of `n` single pairs, the key of each an alias to one scalar of `n * 10` bytes. */
const aliasInPairs = (n: i32): string => {
  const lines: string[] = [`- &long ${longWord(n * 10)}\n- [`];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("*long : 0, ");
  }
  lines.push("z]\n");
  return lines.join("");
};

/** `n` anchors, then `n` aliases to the first of them. */
const manyAnchors = (n: i32): string => {
  const lines: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push(`- &a${i} x\n`);
  }
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("- *a0\n");
  }
  return lines.join("");
};

/** `n` tag handles, then `n` tags that use the first of them. */
const manyHandles = (n: i32): string => {
  const lines: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push(`%TAG !h${i}! tag:x,${i}:\n`);
  }
  lines.push("---\n");
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("- !h0!t x\n");
  }
  return lines.join("");
};

/** One tag handle whose prefix is `n * 10` bytes, then `n` tags that use it. */
const longPrefix = (n: i32): string => {
  const lines: string[] = [`%TAG !h! tag:${longWord(n * 10)}\n---\n`];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("- !h!t x\n");
  }
  return lines.join("");
};

/** One document of `n` anchors, then `n` documents of one. */
const smallAfterLarge = (n: i32): string => {
  const lines: string[] = [];
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push(`- &a${i} x\n`);
  }
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("--- &a x\n");
  }
  return lines.join("");
};

/** One map of `n * 24` keys, then `n` maps just past the size that is compared pairwise. */
const smallMapsAfterLarge = (n: i32): string => {
  const lines: string[] = ["- "];
  for (let i: i32 = 0; i < n * 24; i += 1) {
    lines.push(`${i === 0 ? "" : "  "}k${i}: 0\n`);
  }
  for (let i: i32 = 0; i < n; i += 1) {
    lines.push("- {a, b, c, d, e, f, g, h, i, j, k, l, m, n, o, p, q, r}\n");
  }
  return lines.join("");
};

/** Prints every diagnostic of `stream`, by name and place. */
const show = (title: string, stream: YamlStream): void => {
  const n: i32 = stream.diagnosticCount();
  console.log(`${title}: ${n}`);
  for (let i: i32 = 0; i < n; i += 1) {
    console.log(`  ${yamlErrorName(stream.diagnosticCode(i))}@${stream.diagnosticStart(i)}`);
  }
};

/** What the lookups answer, which the speed of them must not change. */
const answers = (): void => {
  const repeated = parseYaml("- &a one\n- *a\n- &a two\n- *a\n- &a [*a]\n- *b\n- &c [*c]\n");
  const list: i32 = repeated.documentRoot(0);
  for (const i of [1, 3]) {
    console.log(`alias ${i}: ${repeated.text(repeated.resolved(repeated.child(list, i)))}`);
  }
  const inner: i32 = repeated.child(repeated.child(list, 4), 0);
  console.log(`alias in its own anchor's repeat: ${repeated.text(repeated.resolved(inner))}`);
  show("unknown and recursive aliases", repeated);
  show("anchors end with their document", parseYaml("&a x\n---\n*a\n"));

  const tagged = parseYaml("%TAG !h! tag:one,\n%TAG !h! tag:two,\n---\n!h!t x\n...\n---\n!h!t y\n");
  console.log(`tag: ${tagged.tag(tagged.documentRoot(0))}`);
  show("a repeated handle, and one past its document", tagged);

  show("equal keys, each spelled another way", parseYaml("a: &k {x: 1}\n? {x: 1}\n: 0\n? *k\n: 0\n? { x: 1 }\n: 0\n"));
  show("a scalar key equal to an alias", parseYaml("- &s name\n- {*s : 0, b: 0, name: 0}\n- {name: 0, b: 0, *s : 0}\n"));
};

/** The limit on what aliases and prefixes expand to: past it an error per document, and below it none. */
const limits = (): boolean => {
  const kept = parseYaml(aliasInKeys(100));
  show("a hundred aliases in keys", kept);
  // Two documents, the second past what the first left.
  const twice = parseYaml(`${longPrefix(4000)}...\n${longPrefix(4000)}`);
  let limited: i32 = 0;
  for (let i: i32 = 0; i < twice.diagnosticCount(); i += 1) {
    if (yamlErrorName(twice.diagnosticCode(i)) === "EXPANSION_LIMIT") {
      limited += 1;
    }
  }
  console.log(`a limit in each of two documents: ${limited}`);
  // A key past the limit is not compared, so nothing says the keys are unique.
  const keys = parseYaml(aliasInKeys(4000));
  console.log(`keys known to be unique past the limit: ${keys.uniqueKeys}`);
  // A reader that spells keys without comparing them has the same limit.
  const options = new YamlOptions();
  options.uniqueKeys = false;
  const loose = parseYamlWith(aliasInKeys(4000), options);
  console.log(`limited with uniqueKeys off: ${loose.errorCount() > 0}`);
  // A reader spells the key of a sequence's single pair too, so it counts as any other.
  show("a few single pairs", parseYaml(aliasInPairs(100)));
  console.log(`limited in single pairs: ${parseYaml(aliasInPairs(4000)).errorCount() > 0}`);
  // Keys past the limit are left out, and the ones after them still compared.
  show("a repeat after the limit", parseYaml(`${aliasThenScalars(2000)}- {*long : 0, y, y}\n`));
  return limited === 2;
};

export const main = (): number => {
  answers();
  let held: boolean = limits();
  held = linear("colliding keys", collidingKeys(10), collidingKeys(13)) && held;
  held = linear("an alias in collection keys", aliasInKeys(2500), aliasInKeys(20000)) && held;
  held = linear("an alias as the key", aliasAsKeys(500), aliasAsKeys(4000)) && held;
  held = linear("scalar keys after an alias", aliasThenScalars(250), aliasThenScalars(2000)) && held;
  held = linear("alias keys past the limit", aliasesPastLimit(1000), aliasesPastLimit(8000)) && held;
  held = linear("many anchors", manyAnchors(2500), manyAnchors(20000)) && held;
  held = linear("many tag handles", manyHandles(2500), manyHandles(20000)) && held;
  held = linear("a long tag prefix", longPrefix(500), longPrefix(4000)) && held;
  held = linear("small documents after a large one", smallAfterLarge(2500), smallAfterLarge(20000)) && held;
  held = linear("small maps after a large one", smallMapsAfterLarge(2500), smallMapsAfterLarge(20000)) && held;
  return held ? 0 : 1;
};
