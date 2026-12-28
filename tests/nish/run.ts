/**
 * The golden-case runner, in Nish.
 *
 *     build/nish-runner [substring] [--compiler <nish>] [--shard <i>/<n>] [--jobs <p>] [--list]
 *
 * The compiler under test defaults to `build/nish`, what `npm run build` leaves
 * behind; `--compiler <nish>` names another. A Node entry point (`.js`, `.mjs`,
 * `.cjs`) runs under `node` and anything else directly, the rule
 * `NISH_BOOTSTRAP` follows in `scripts/bootstrap.sh`. `--shard <i>/<n>` runs the
 * `i`th of `n` slices of the selected cases and link programs, so `n` CI jobs
 * share the corpus between them: cases and link programs are dealt together by
 * their cost, dearest first, each to the slice with the least so far. An item's
 * cost is this runner's own seconds for it in `tests/runner-costs.json`, else,
 * for a link program, its `link` cost in `tests/shard-costs.json`. The runner
 * prints `TIME  case/<name> <ms> ms` or `TIME  link/<name> <ms> ms` after each,
 * which `node scripts/shard-costs.mjs --runner --write <log> ...` turns back
 * into the first table.
 *
 * `--jobs <p>` runs that slice as `p` processes, one per core by default (at
 * most 8; at most 64 when given). Every check is a `spawnSyncTo` the runner
 * waits on, so one process leaves all but one core idle; with `p` above 1 the
 * runner starts itself `p` times through `spawn` instead, child `k` with
 * `--shard i/n --part k/p`. A child deals the slice exactly as `--shard i/n`
 * alone does and then deals that slice into `p` parts the same way, keeping
 * part `k`, so `--jobs` changes how long a slice takes and never what it checks.
 * Each child keeps its work under `build/nish-runner-jobs/<slice>-of-<total>/`
 * (`--work <dir>` and `--part`, the child's own flags, refused beside `--jobs`
 * above 1), its output is printed whole in slice order once it and every slice
 * before it are done, and the last line is the summary summed over them, so a
 * `tail -n 1` reads it as one run's.
 *
 * `--list` runs nothing: it prints what those flags would run, one `case <name>`
 * or `link <name>` per line, which is how `scripts/shard-costs.mjs --check-runner`
 * reads the deal without a compiler.
 *
 * `tests/run.js` is the suite of record and this is not a replacement for it: it
 * covers section A, the golden cases in `tests/cases/`, and the `tests/link/`
 * programs, and none of the pipeline checks — no interop sidecars, no layout
 * assertions, no wasm profiles, no packaging, no differential rewrite, no
 * self-hosting checks. What it is, is a demonstration that the language
 * can host its own harness: discovery, subprocesses, captured output and a
 * report, with no Node in the program.
 *
 * It is also the only thing in the repository that exercises `readdirSync`,
 * `spawnSyncTo` and `monotonicNanos` together on a real workload rather than in a
 * case written to pin one rule, which is why `tests/run.js` builds and runs it
 * over a handful of cases on every suite run.
 *
 * Per case `<name>.ts` in `tests/cases/`:
 *
 *   - `<name>.err` present     the compile must fail with status 1 and stderr must
 *                              contain every non-blank line of the file
 *   - `<name>.stdout` present  a dump flag: the *compiler's* stdout is the golden
 *                              and no IR is written, so nothing else runs
 *   - otherwise                the compile must succeed, and the emitted IR must
 *                              equal `<name>.ll` once the module header is stripped
 *   - `<name>.args` present    its contents are extra compiler flags
 *   - `<name>.out` present     the case is linked and run, and its stdout compared;
 *                              against the runtime and `tests/driver.c` as objects
 *                              each process compiles once per variant
 *   - `<name>.argv` present    command-line arguments for that run
 *   - `<name>.env` present     the environment for that run, layered over the
 *                              inherited one through `env(1)`
 *
 * Every case that emitted IR is also assembled with `llvm-as` and verified with
 * `opt -passes=verify`, which is the difference between proving the IR equals a
 * golden and proving it is *valid*: a golden that was wrong the day it was
 * written would satisfy the first claim forever.
 *
 * Then every `tests/link/<name>/` program — `main.ts` is the entry, `args` is its
 * extra flags — compiled module by module, assembled and verified the same way,
 * and checked against `expected.err` for a program that must be refused, or
 * `expected.code`, `expected.out`, `expected.ir` and any per-module
 * `<module>.ll` golden for one that must not be. A `ulimit` file is the
 * arguments to bash's `ulimit` that the program runs under. It links under the profile
 * `tests/run.js` gives it: `--profile debug` unless `tests/speed-link.txt`
 * names it or its `args` name a profile. An `expected.status` beside
 * `expected.err` is the status that refusal exits with, 1 (a diagnostic)
 * without the file; 2 is a usage error, and any other value, or no
 * `expected.err`, fails the case. That compile runs with `NISH_SYSROOT` empty.
 *
 * Five things are skipped rather than passed over in silence, because a skip that
 * is counted is a to-do list and one that is not is a green run that proved less
 * than it looks (`.claude/testing.md`):
 *
 *   - a case with no `.ll` golden, because writing one is `npm run test:update`'s
 *     job and this runner must never write into `tests/cases`
 *   - the native round trips, when `clang` is missing
 *   - the assembly and the verify, when `llvm-as` or `opt` is missing
 *   - a `.env` case, or a link program with an `expected.status`, when `env(1)`
 *     is missing or does not honour `-u`
 *   - a link program with an `expected.status`, when the host is not Linux or is
 *     its `--target`, because what `--link --target` refuses depends on the host
 *
 * Two checks `tests/run.js` makes over the same files are still not made here:
 * the cross-module `declare` / `define` attribute agreement, which wants a
 * regular expression over the IR that this language does not have, and
 * `UPDATE_GOLDENS`, which this runner deliberately cannot do.
 */
import { Suite } from "../../std/testing";
import { replaceAll, splitLines, splitWhitespace, trim } from "../../std/text";

const CASES: string = "tests/cases";
const LINKS: string = "tests/link";
/** `tests/run.js`'s own build directory, which some cases write into by that literal path. */
const CASE_WORK: string = "build/test";
/** Where `--jobs` children keep their work, one directory per slice. */
const JOB_WORK: string = "build/nish-runner-jobs";
/** The `tests/link` programs that keep the speed profile; see `speedLinkNames`. */
const SPEED_LINK: string = "tests/speed-link.txt";
/** The compiler nobody named: the one `npm run build` leaves behind. */
const DEFAULT_CLI: string = "build/nish";
/** How many of the slowest cases the closing report names. */
const SLOWEST: i32 = 5;

/**
 * Which external tools this run found.
 *
 * They are probed once and passed down rather than asked about per case: four
 * hundred cases would otherwise spawn four hundred processes to learn something
 * that cannot change while the run is in progress.
 */
class Tools {
  /** The argv prefix that runs the compiler under test: `["node", "<entry>.js"]`, or just a binary. */
  compiler: string[];
  /** This process's scratch files for the golden cases. */
  work: string;
  /** This process's link work directory, one subdirectory per program. */
  linkWork: string;
  clang: boolean;
  llvmAs: boolean;
  opt: boolean;
  /** `env(1)`, and specifically an `env` that honours `-u`. See `hasEnvTool`. */
  env: boolean;
  /** Whether the compiler's `--help` lists `--allow-panics`. See `listsAllowPanics`. */
  allowPanics: boolean;
  /** The runtime objects compiled so far, by `runtimeDir`; `[]` for a variant clang refused. */
  runtimes: Map<string, string[]>;

  constructor(
    clang: boolean,
    llvmAs: boolean,
    opt: boolean,
    env: boolean,
    compiler: string,
    work: string,
    linkWork: string,
  ) {
    this.work = work;
    this.linkWork = linkWork;
    this.clang = clang;
    this.llvmAs = llvmAs;
    this.opt = opt;
    this.env = env;
    const node = compiler.endsWith(".js") || compiler.endsWith(".mjs") || compiler.endsWith(".cjs");
    this.compiler = node ? ["node", compiler] : [compiler];
    this.allowPanics = listsAllowPanics(this.compiler, work);
    this.runtimes = new Map<string, string[]>();
  }
}

/**
 * Whether `compiler --help` lists `--allow-panics`, the question
 * `tests/allow-panics.js` asks for the JS harnesses. Every case and link program
 * here is a test that may panic on purpose, so its compile passes the flag; a
 * released compiler older than the flag exits 2 on it, so it is asked first. A
 * case whose `.args` say `--deny-panics` still builds strict: the flag goes
 * first and the last of the two wins.
 */
const listsAllowPanics = (compiler: string[], work: string): boolean => {
  const argv: string[] = [];
  for (const part of compiler) {
    argv.push(part);
  }
  argv.push("--help");
  const out = `${work}/help.probe.out`;
  if (spawnSyncTo(argv, out, `${work}/help.probe.err`) !== 0) {
    return false;
  }
  const helpRead = readFileSync(out);
  const help: string | null = helpRead.isErr() ? null : helpRead.value;
  return help !== null && help.indexOf("--allow-panics") >= 0;
};

/**
 * The compiler's argv prefix, `--allow-panics` when it lists the flag and the
 * program is not `strict`, and then `args`: one compile's whole command line.
 */
const compilerArgv = (tools: Tools, args: string[], strict: boolean): string[] => {
  const argv: string[] = [];
  for (const part of tools.compiler) {
    argv.push(part);
  }
  if (tools.allowPanics && !strict) {
    argv.push("--allow-panics");
  }
  for (const arg of args) {
    argv.push(arg);
  }
  return argv;
};

/**
 * The slowest cases, kept as an insertion-sorted top `SLOWEST` rather than by
 * sorting the whole corpus at the end: a comparator cannot be passed to a sort
 * here (a function is not a value), and for five elements the insertion *is* the
 * whole algorithm. A run that takes four and a half minutes should say where the
 * time went, which is the only reason `monotonicNanos` is read per case at all.
 */
class Slowest {
  names: string[];
  nanos: i64[];

  constructor() {
    this.names = [];
    this.nanos = [];
  }

  record(name: string, elapsed: i64): void {
    // Descending, so the insertion point is the first entry this one beats.
    let at: i32 = this.nanos.length;
    while (at > 0 && this.nanos[at - 1] < elapsed) {
      at -= 1;
    }
    if (at >= SLOWEST) {
      return;
    }
    // Grow by one, shift the tail down, then write the hole. There is no
    // `splice`, and a second array copied element by element would be the same
    // loop with an allocation in front of it.
    this.names.push(name);
    this.nanos.push(elapsed);
    let i: i32 = this.names.length - 1;
    while (i > at) {
      this.names[i] = this.names[i - 1];
      this.nanos[i] = this.nanos[i - 1];
      i -= 1;
    }
    this.names[at] = name;
    this.nanos[at] = elapsed;
    if (this.names.length > SLOWEST) {
      this.names.pop();
      this.nanos.pop();
    }
  }

  report(): void {
    if (this.names.length === 0) {
      return;
    }
    const parts: string[] = [];
    let i: i32 = 0;
    while (i < this.names.length) {
      parts.push(`${this.names[i]} ${this.nanos[i] / toI64(1000000)} ms`);
      i += 1;
    }
    console.log(`slowest: ${parts.join(", ")}`);
  }
}

/**
 * The file's contents, or `""` when it is not there. For a captured stderr that
 * is only ever going to be quoted in a failure detail, "missing" and "empty"
 * mean the same thing; a sidecar whose *presence* is the question is read with
 * `readFileSync` directly instead.
 */
const readOrEmpty = (path: string): string => readFileSync(path).unwrapOr("");

/**
 * Whether `tool --version` answers 0, which is this runner's `which`. Both
 * streams go to files because the probe is the runner's own business and not
 * part of its report.
 */
const probe = (work: string, tool: string): boolean =>
  spawnSyncTo([tool, "--version"], `${work}/${tool}.probe.out`, `${work}/${tool}.probe.err`) === 0;

/**
 * Whether `env(1)` is here and honours `-u`.
 *
 * `<name>.env` looks impossible in a language with no `setenv`, and it is not:
 * POSIX `env` sets — and with `-u` unsets — variables for a child without a
 * shell, so the environment a case asks for is just a prefix on the argv the
 * runner already builds. `-u` is the half worth probing, because the bare-`NAME`
 * form of a `.env` file is an *unset* and nothing else can express it; the probe
 * runs `env` under itself so that one utility answers both halves of the
 * question and `--version`, which is GNU-only, stays out of it.
 */
const hasEnvTool = (work: string): boolean =>
  spawnSyncTo(["env", "-u", "NISH_ENV_PROBE", "env"], `${work}/env.probe.out`, `${work}/env.probe.err`) ===
  0;

/**
 * `producer: "nish <version>"` in place of the real version, which is what
 * `tests/run.js` does to both sides of a `-g` comparison: the producer string
 * carries the release number, so without this every `-g` golden would have to be
 * regenerated at each release — and the release commit, the one that bumps the
 * version, would be red at itself.
 *
 * One replacement is enough because a module has exactly one `DICompileUnit`,
 * and building a string in a loop is the shape this language asks you not to
 * write (`.claude/typescript.md`).
 */
const normaliseProducer = (ir: string): string => {
  const marker = 'producer: "nish ';
  const at = ir.indexOf(marker);
  if (at < 0) {
    return ir;
  }
  const from = at + marker.length;
  const tail = ir.substring(from, ir.length);
  const quote = tail.indexOf(`"`);
  if (quote < 0) {
    return ir;
  }
  return `${ir.substring(0, from)}<version>${tail.substring(quote, tail.length)}`;
};

/** The module body with the `; ModuleID` / `source_filename` header removed, as `tests/run.js` strips it. */
const stripHeader = (ir: string): string[] => {
  const kept: string[] = [];
  for (const line of splitLines(normaliseProducer(ir))) {
    if (line.startsWith(";") || line.startsWith("source_filename")) {
      continue;
    }
    kept.push(line);
  }
  // Leading and trailing blank lines are not content: the golden was trimmed.
  return splitLines(trim(kept.join("\n")));
};

/**
 * Whether the program is whole, with an entry of its own: it declares `main`
 * in either spelling (WP22) or as an `async` one (WP49), or it is a `script_*`
 * case, whose top-level code becomes `main` (src/checker/script.ts) and so links
 * without the driver.
 */
const hasEntry = (name: string, source: string): boolean =>
  name.startsWith("script_") ||
  source.indexOf("export const main") >= 0 ||
  source.indexOf("export function main") >= 0 ||
  source.indexOf("export async function main") >= 0;

/** Every `<name>.ts` in `tests/cases`, sorted, with the extension removed. */
const caseNames = (): string[] => {
  const listed = readdirSync(CASES);
  if (listed.isErr()) {
    panic(`cannot list ${CASES} (run this from the repository root)`);
  }
  const entries: string[] = listed.value;
  const names: string[] = [];
  for (const entry of entries) {
    if (entry.endsWith(".ts")) {
      names.push(entry.substring(0, entry.length - 3));
    }
  }
  return names;
};

/** Every `tests/link/<name>/` that holds a `main.ts`, sorted — the entry is what makes it a case. */
const linkNames = (): string[] => {
  const listed = readdirSync(LINKS);
  if (listed.isErr()) {
    panic(`cannot list ${LINKS} (run this from the repository root)`);
  }
  const entries: string[] = listed.value;
  const names: string[] = [];
  for (const entry of entries) {
    if (readFileSync(`${LINKS}/${entry}/main.ts`).isOk()) {
      names.push(entry);
    }
  }
  return names;
};

/** The cost table `tests/run.js` deals its shards by; its `link` costs price what `RUNNER_COSTS` does not. */
const SHARD_COSTS: string = "tests/shard-costs.json";

/**
 * This runner's own seconds per case and link program, which `scripts/shard-costs.mjs
 * --runner` writes from the `TIME` lines of its runs. `SHARD_COSTS` alone
 * dealt it badly: a figure there is a gap in a pooled `tests/run.js` log, so
 * `net_handler` read 6.7 s and `httparena_entry` 0 where each took 55 s and
 * 97 s here, and the four parts of one slice took 975 to 1,089 s against 569
 * to 690 s for another's (run 47415225712).
 */
const RUNNER_COSTS: string = "tests/runner-costs.json";

/** The length of `case/` and of `link/`, which an item's name follows. */
const ITEM_PREFIX: i32 = 5;

/**
 * Adds the `block` entries (`case` or `link`) of the table at `path`, one
 * `"name": seconds` per line as `scripts/shard-costs.mjs` writes them, to
 * `costs` as `<block>/<name>` in hundredths of a second, keeping any entry
 * `costs` holds already. A missing table or block adds nothing.
 */
const readCosts = (path: string, block: string, costs: Map<string, i32>): void => {
  const textRead = readFileSync(path);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  if (text === null) {
    return;
  }
  let inBlock = false;
  for (const raw of splitLines(text)) {
    const line = trim(raw);
    if (!inBlock) {
      inBlock = line.startsWith(`"${block}"`);
      continue;
    }
    if (line.startsWith("}")) {
      break;
    }
    const colon = line.indexOf('":');
    if (!line.startsWith('"') || colon < 0) {
      continue;
    }
    const item = `${block}/${line.substring(1, colon)}`;
    if (costs.has(item)) {
      continue;
    }
    const rest = trim(line.substring(colon + 2));
    const value = rest.endsWith(",") ? rest.substring(0, rest.length - 1) : rest;
    const dot = value.indexOf(".");
    // Hundredths, so `36.2` is 3620 and `0.05` is 5: whole seconds, then the first two decimals.
    let hundredths = parseInt(dot < 0 ? value : value.substring(0, dot)) * 100;
    if (dot >= 0) {
      const decimals = `${value.substring(dot + 1)}00`;
      hundredths += parseInt(decimals.substring(0, 2));
    }
    costs.set(item, hundredths);
  }
};

/**
 * The measured cost of each item in hundredths of a second, by `case/<name>`
 * or `link/<name>`: its `RUNNER_COSTS` entry, or for a link program added
 * since that table was measured, its `SHARD_COSTS` one.
 */
const itemCosts = (): Map<string, i32> => {
  const costs = new Map<string, i32>();
  readCosts(RUNNER_COSTS, "case", costs);
  readCosts(RUNNER_COSTS, "link", costs);
  readCosts(SHARD_COSTS, "link", costs);
  return costs;
};

/**
 * What the deal charges for `item`, in hundredths of a second: what the tables
 * measured, or, where they hold nothing or a 0 (a `SHARD_COSTS` gap can read
 * one), 0.05 s for a rejection (`expected.err`) and 0.5 s otherwise, the floors
 * `tests/run.js` uses. So with no tables at all the deal still splits by count.
 */
const priceOf = (item: string, costs: Map<string, i32>): i32 => {
  const cost = costs.get(item) ?? 0;
  if (cost > 0) {
    return cost;
  }
  const name = item.substring(ITEM_PREFIX, item.length);
  const refusal = item.startsWith("case/") ? `${CASES}/${name}.err` : `${LINKS}/${name}/expected.err`;
  return readFileSync(refusal).isErr() ? 50 : 5;
};

/**
 * The item whose bin `item` goes to: itself, but for one of the two cases that
 * share a file under `CASE_WORK` by literal path. Both write
 * `build/test/io_nish_import.txt` and processes share `CASE_WORK`, so the pair
 * is dealt as one item and always lands in one process.
 */
const dealtWith = (item: string): string =>
  item === "case/io_nish_import_global" ? "case/io_nish_import" : item;

/**
 * The items of `items`, in their order, that dealing them into `bins` puts in
 * the `mine`th, counting from 1. They are dealt by their `dealtWith` item, the
 * dearest first, each to the bin with the least so far (the lowest on a tie).
 * The order depends on nothing but the names and the tables, so every process
 * dealing the same list deals it the same way.
 */
const dealByCost = (items: string[], costs: Map<string, i32>, mine: i32, bins: i32): string[] => {
  const priced: string[] = [];
  const price = new Map<string, i32>();
  for (const item of items) {
    const unit = dealtWith(item);
    if (!price.has(unit)) {
      priced.push(unit);
    }
    price.set(unit, (price.get(unit) ?? 0) + priceOf(item, costs));
  }
  // Stable, and `items` comes sorted, so items of one cost keep their order.
  priced.sort((a: string, b: string): number => {
    const x = price.get(a) ?? 0;
    const y = price.get(b) ?? 0;
    return x < y ? 1 : x > y ? -1 : 0;
  });
  const load: i32[] = [];
  let bin: i32 = 0;
  while (bin < bins) {
    load.push(0);
    bin += 1;
  }
  const dealt = new Map<string, i32>();
  for (const name of priced) {
    let least: i32 = 0;
    bin = 1;
    while (bin < bins) {
      if (load[bin] < load[least]) {
        least = bin;
      }
      bin += 1;
    }
    load[least] += price.get(name) ?? 0;
    dealt.set(name, least);
  }
  const kept: string[] = [];
  for (const item of items) {
    if ((dealt.get(dealtWith(item)) ?? -1) === mine - 1) {
      kept.push(item);
    }
  }
  return kept;
};

/**
 * `env(1)` arguments that layer a `.env` file over the inherited environment,
 * with the semantics `caseEnv` in `tests/run.js` defines: blank lines and `#`
 * comments are ignored, `NAME=value` sets, `NAME=` sets an *empty but set*
 * value, and a bare `NAME` takes the variable away.
 *
 * A name that appears twice takes its last line, because that is what assigning
 * into an object twice does on the Node side. The unsets are emitted before the
 * assignments for a reason that is `env`'s and not this file's: POSIX `env`
 * stops reading options at the first operand, so a `-u` after a `NAME=value`
 * would be read as the command to run.
 */
const envPrefix = (spec: string): string[] => {
  const names: string[] = [];
  // The `NAME=value` text to hand `env`, or `""` for a name to unset. `NAME=`
  // is never `""` here, so the empty string is an unambiguous "take it away".
  const settings: string[] = [];
  for (const line of splitLines(spec)) {
    const text = trim(line);
    if (text.length === 0 || text.startsWith("#")) {
      continue;
    }
    const eq = text.indexOf("=");
    if (eq === 0) {
      // `=value` names no variable; `tests/run.js` drops it and so does this.
      continue;
    }
    const name = eq < 0 ? text : text.substring(0, eq);
    const setting = eq < 0 ? "" : text;
    let seen: i32 = -1;
    let j: i32 = 0;
    while (j < names.length) {
      if (names[j] === name) {
        seen = j;
      }
      j += 1;
    }
    if (seen < 0) {
      names.push(name);
      settings.push(setting);
    } else {
      settings[seen] = setting;
    }
  }
  const argv: string[] = ["env"];
  let i: i32 = 0;
  while (i < names.length) {
    if (settings[i].length === 0) {
      argv.push("-u");
      argv.push(names[i]);
    }
    i += 1;
  }
  i = 0;
  while (i < names.length) {
    if (settings[i].length > 0) {
      argv.push(settings[i]);
    }
    i += 1;
  }
  return argv;
};

/**
 * `llvm-as` and `opt -passes=verify` over one emitted module.
 *
 * Both are what make the runner say something about the IR rather than only
 * about the golden: `llvm-as` proves the text parses as LLVM assembly and
 * `opt -passes=verify` proves the module satisfies the verifier's invariants,
 * neither of which a line-by-line comparison with a checked-in file can. Each is
 * gated on its tool, and `main` reports a missing one once as a counted skip
 * rather than once per case.
 */
const verifyIR = (t: Suite, tools: Tools, label: string, irPath: string, errBase: string): void => {
  if (tools.llvmAs) {
    const asErr = `${errBase}.as.err`;
    if (spawnSyncTo(["llvm-as", irPath, "-o", "/dev/null"], "", asErr) === 0) {
      t.pass(`${label}: llvm-as accepts IR`);
    } else {
      t.fail(`${label}: llvm-as accepts IR`, trim(readOrEmpty(asErr)));
    }
  }
  if (tools.opt) {
    const optErr = `${errBase}.opt.err`;
    if (spawnSyncTo(["opt", "-passes=verify", "-disable-output", irPath], "", optErr) === 0) {
      t.pass(`${label}: opt -passes=verify accepts IR`);
    } else {
      t.fail(`${label}: opt -passes=verify accepts IR`, trim(readOrEmpty(optErr)));
    }
  }
};

/**
 * The C runtime's translation units, the ones a direct `clang` line names (only
 * `scripts/build.sh` pairs them for its callers): the core (arena, arrays, the
 * panics), its strings and number formatting, the syscall wrappers, the worker
 * pool (its sequential fallback without `-pthread`, linked for the CPU count
 * `--sandbox` primes), the host calls (the wall clock, entropy, file times,
 * signals), the sockets of `nish:net`, the byte searches that read a vector at
 * a time, AES-GCM on the CPU's AES instructions, the SHA-256 block on its SHA
 * instructions, CRC-32 on its CRC instructions, the stdin and terminal calls of
 * `nish:term`, the byte-class runs of `nish/bytes` and the `--sandbox`
 * confinement and the executor `spawn` parks async tasks on, split apart so
 * each carries its own size budget.
 */
const runtimeUnits = (): string[] => [
  "runtime/runtime.c",
  "runtime/runtime-text.c",
  "runtime/runtime-os.c",
  "runtime/runtime-parallel.c",
  "runtime/runtime-host.c",
  "runtime/runtime-net.c",
  "runtime/runtime-uring.c",
  "runtime/runtime-simd.c",
  "runtime/runtime-aes.c",
  "runtime/runtime-sha256.c",
  "runtime/runtime-chacha20.c",
  "runtime/runtime-checksum.c",
  "runtime/runtime-term.c",
  "runtime/runtime-bytes.c",
  "runtime/runtime-sandbox.c",
  "runtime/runtime-shm.c",
  "runtime/runtime-region.c",
  "runtime/runtime-async.c",
];

/** Where this process keeps the runtime objects of one variant: its defines, named. */
const runtimeDir = (tools: Tools, threaded: boolean, range: boolean): string =>
  `${tools.work}/runtime-${threaded ? "threads" : "plain"}${range ? "-range" : ""}`;

/**
 * The objects of `runtimeUnits()` compiled with one variant's defines, and
 * `tests/driver.c` beside them as `driver.o`, the way `tests/run.js`'s
 * `runtimeObjects` builds them: compiled on this process's first case that
 * links with those defines and kept for every later one. They are made again
 * on every run, in this process's own work directory, so no stale object
 * from an earlier tree is linked and no `--jobs` child writes one another is
 * reading.
 *
 * Each unit gets `-O2 -ffp-contract=off` and the defines, as the one `clang`
 * line that compiled the sources with the case gave it: `-O2` as every input
 * had it, and no fused multiply-add the C did not write, as
 * `scripts/build.sh` compiles every unit. `-pthread` goes on the compile too,
 * since it defines `_REENTRANT` there.
 *
 * @returns the unit objects in `runtimeUnits()` order, or `[]` when clang refused
 *   one, with what it said in `<runtimeDir>.err`.
 */
const runtimeObjects = (tools: Tools, threaded: boolean, range: boolean): string[] => {
  const dir = runtimeDir(tools, threaded, range);
  const built = tools.runtimes.get(dir);
  if (built !== undefined) {
    return built;
  }
  const objects: string[] = [];
  let ok = mkdirSync(dir).isOk();
  const sources = runtimeUnits();
  sources.push("tests/driver.c");
  for (const source of sources) {
    if (!ok) {
      break;
    }
    // Every source is one directory deep, `runtime/<unit>.c` or `tests/driver.c`.
    const object = `${dir}/${source.substring(source.indexOf("/") + 1, source.length - 2)}.o`;
    const argv: string[] = ["clang", "-O2", "-ffp-contract=off"];
    if (threaded) {
      argv.push("-DNISH_THREADS=1");
      argv.push("-pthread");
    }
    if (range) {
      argv.push("-DNISH_ARENA_RANGE=1");
    }
    for (const arg of ["-c", source, "-o", object]) {
      argv.push(arg);
    }
    ok = spawnSyncTo(argv, "", `${dir}.err`) === 0;
    if (ok && source !== "tests/driver.c") {
      objects.push(object);
    }
  }
  const kept: string[] = ok ? objects : [];
  tools.runtimes.set(dir, kept);
  return kept;
};

/** One `tests/cases/<name>.ts` and every sidecar beside it. */
const runGoldenCase = (t: Suite, tools: Tools, name: string): void => {
  const sourceRead = readFileSync(`${CASES}/${name}.ts`);
  const source: string | null = sourceRead.isErr() ? null : sourceRead.value;
  if (source === null) {
    t.fail(name, "the source disappeared between the listing and the read");
    return;
  }

  const irPath = `${tools.work}/${name}.ll`;
  const compileOut = `${tools.work}/${name}.compile.out`;
  const compileErr = `${tools.work}/${name}.compile.err`;
  const argv = compilerArgv(tools, [`${CASES}/${name}.ts`, "-o", irPath], false);
  // `--threads` is the one compiler flag that also changes how the case is
  // *linked*: the IR then reaches for a `_Thread_local` arena, which only
  // `runtime.c` compiled with `-DNISH_THREADS=1` defines (WP20 T0). Reading it
  // out of the same `.args` the compile reads is what keeps the two in step.
  let threaded = false;
  let wasmCase = false;
  let countsMemories = false;
  const argsRead = readFileSync(`${CASES}/${name}.args`);
  const args: string | null = argsRead.isErr() ? null : argsRead.value;
  if (args !== null) {
    for (const flag of splitWhitespace(args)) {
      if (flag === "--threads") {
        threaded = true;
      } else if (flag === "--memories") {
        countsMemories = true;
      } else if (flag.startsWith("wasm32")) {
        wasmCase = true;
      }
      argv.push(flag);
    }
  }
  // `caseCompileArgs` in tests/suite/harness.js: a wasm32 golden pins the
  // one-memory lowering unless its `.args` name a count.
  if (wasmCase && !threaded && !countsMemories) {
    argv.push("--memories");
    argv.push("1");
  }
  // The compiler's stdout goes to a file rather than being inherited, for two
  // reasons at once: a dump flag's golden *is* that stream, and every other
  // case's `wrote ...` line would otherwise land in the middle of the report.
  const status = spawnSyncTo(argv, compileOut, compileErr);
  const diagnostics = readOrEmpty(compileErr);

  const expectedErrRead = readFileSync(`${CASES}/${name}.err`);
  const expectedErr: string | null = expectedErrRead.isErr() ? null : expectedErrRead.value;
  if (expectedErr !== null) {
    if (status !== 1) {
      t.fail(name, `expected the compile to fail with 1, got ${status}`);
      return;
    }
    // One fragment per line, and `containsAll` ignores the blank ones, which is
    // why the file needs no filtering here beyond the trim.
    const fragments: string[] = [];
    for (const fragment of splitLines(expectedErr)) {
      fragments.push(trim(fragment));
    }
    t.containsAll(name, diagnostics, fragments);
    return;
  }

  if (status !== 0) {
    t.fail(name, `the compile failed with ${status}: ${trim(diagnostics)}`);
    return;
  }

  const expectedDumpRead = readFileSync(`${CASES}/${name}.stdout`);
  const expectedDump: string | null = expectedDumpRead.isErr() ? null : expectedDumpRead.value;
  if (expectedDump !== null) {
    // A dump flag (`--emit-ast`, `--emit-checked`) answers on stdout and writes
    // no IR at all, so everything below has nothing to work on: there is no
    // `.ll` to compare, nothing to assemble and nothing to link.
    t.eqStr(`${name}: dump matches .stdout`, trim(readOrEmpty(compileOut)), trim(expectedDump));
    return;
  }

  const goldenRead = readFileSync(`${CASES}/${name}.ll`);
  const golden: string | null = goldenRead.isErr() ? null : goldenRead.value;
  const emittedRead = readFileSync(irPath);
  const emitted: string | null = emittedRead.isErr() ? null : emittedRead.value;
  if (emitted === null) {
    t.fail(name, `the compiler wrote no ${irPath}`);
    return;
  }
  if (golden === null) {
    // A case with no golden is not a failure here: `npm run test:update` owns
    // writing one, and this runner must never write into `tests/cases`.
    t.skip(name, "no .ll golden (run `npm run test:update`)");
  } else {
    // The goldens were written by a harness that compiles with an absolute
    // source path and folds the repository root down to `<root>`. This runner
    // compiles with relative paths — there is no `cwd` builtin to build an
    // absolute one from — so the placeholder is what has to go, and the two
    // sides then say the same thing about the same file (`dbg_locals`, whose
    // `-g` DIFile is the only place the path reaches the IR).
    t.eqLines(name, stripHeader(emitted), stripHeader(replaceAll(golden, "<root>/", "")));
  }

  verifyIR(t, tools, name, irPath, `${tools.work}/${name}`);

  const expectedOutRead = readFileSync(`${CASES}/${name}.out`);
  const expectedOut: string | null = expectedOutRead.isErr() ? null : expectedOutRead.value;
  if (expectedOut === null || !tools.clang) {
    return;
  }
  const envSpecRead = readFileSync(`${CASES}/${name}.env`);
  const envSpec: string | null = envSpecRead.isErr() ? null : envSpecRead.value;
  if (envSpec !== null && !tools.env) {
    t.skip(`${name}: stdout`, "`.env` needs an env(1) with -u, and the probe did not find one");
    return;
  }

  const exe = `${tools.work}/${name}.exe`;
  const link: string[] = ["clang", "-Wno-override-module", "-O2"];
  if (threaded) {
    link.push("-DNISH_THREADS=1");
    link.push("-pthread");
  }
  // WP48: a module with a compact class references `@nish_arena_range_abi`,
  // which only the range runtime defines, as `tests/run.js` links it. The
  // defines still reach a case's own driver, which includes `runtime/nish.h`.
  const irRead = readFileSync(irPath);
  const ir: string | null = irRead.isErr() ? null : irRead.value;
  const range = ir !== null && ir.indexOf("@nish_arena_range_abi") >= 0;
  if (range) {
    link.push("-DNISH_ARENA_RANGE=1");
  }
  link.push(irPath);
  if (!hasEntry(name, source)) {
    // `<name>.c` is the case's own driver when it has one, and `tests/driver.c`
    // — which prints `test()` as an `int` — otherwise. A case compiled with
    // `--number-mode f64` needs its own, because `test()` returns a double
    // there and reading that as an `int` prints a number from another planet
    // (`tests/cases/str_f64_mode.c` is exactly that driver).
    const own = `${CASES}/${name}.c`;
    link.push(readFileSync(own).isErr() ? `${runtimeDir(tools, threaded, range)}/driver.o` : own);
  }
  // The runtime and the driver come in as objects this process compiled once
  // (`runtimeObjects`), not as sources: as sources, clang compiled all of
  // `runtimeUnits()` again for every case, and a third of the corpus took
  // 13m13s with four jobs on four cores against 6m08s with the objects.
  const objects = runtimeObjects(tools, threaded, range);
  if (objects.length === 0) {
    t.fail(`${name}: links`, `the runtime did not compile: ${trim(readOrEmpty(runtimeDir(tools, threaded, range) + ".err"))}`);
    return;
  }
  for (const object of objects) {
    link.push(object);
  }
  link.push("-ffp-contract=off");
  link.push("-lm");
  link.push("-o");
  link.push(exe);
  if (spawnSyncTo(link, "", `${tools.work}/${name}.link.err`) !== 0) {
    t.fail(`${name}: links`, "clang refused the emitted IR");
    return;
  }

  // `env NAME=value ... exe arg ...`: the environment is a prefix and the
  // arguments are a suffix of one argv, so both sidecars are the same mechanism.
  const runArgv: string[] = [];
  if (envSpec !== null) {
    for (const arg of envPrefix(envSpec)) {
      runArgv.push(arg);
    }
  }
  runArgv.push(exe);
  const argvSpecRead = readFileSync(`${CASES}/${name}.argv`);
  const argvSpec: string | null = argvSpecRead.isErr() ? null : argvSpecRead.value;
  if (argvSpec !== null) {
    for (const arg of splitWhitespace(argvSpec)) {
      runArgv.push(arg);
    }
  }
  const stdoutPath = `${tools.work}/${name}.stdout`;
  const ran = spawnSyncTo(runArgv, stdoutPath, `${tools.work}/${name}.run.err`);
  const printedRead = readFileSync(stdoutPath);
  const printed: string | null = printedRead.isErr() ? null : printedRead.value;
  if (printed === null) {
    t.fail(`${name}: runs`, "nothing was captured");
    return;
  }
  if (ran !== 0) {
    t.fail(`${name}: runs`, `exited ${ran}`);
    return;
  }
  t.eqStr(`${name}: stdout`, trim(printed), trim(expectedOut));
};

/**
 * The programs `tests/speed-link.txt` names: the first word of every line that
 * is neither blank nor a `#` comment. The rest of a line is its reason, for the
 * reader of that file.
 */
const speedLinkNames = (): string[] => {
  const textRead = readFileSync(SPEED_LINK);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  if (text === null) {
    panic(`cannot read ${SPEED_LINK} (run this from the repository root)`);
  }
  const names: string[] = [];
  for (const line of splitLines(text)) {
    const words = splitWhitespace(line);
    if (words.length > 0 && !words[0].startsWith("#")) {
      names.push(words[0]);
    }
  }
  return names;
};

/** The most stdout lines a link case that exited wrong prints, and the most bytes of each. */
const STDOUT_LINES: i32 = 12;
const STDOUT_LINE_BYTES: i32 = 200;

/**
 * Prints, under a link case's wrong exit code, its stdout from the first line
 * that differs from `expected`: a program that tests itself prints the check
 * that failed there, and a log that named only the exit code left a CI failure
 * with nothing to read (#1195). At most `STDOUT_LINES` lines of at most
 * `STDOUT_LINE_BYTES` each, so a program that floods stdout cannot flood the
 * log.
 */
const printStdoutFrom = (stdout: string, expected: string): void => {
  const got = splitLines(trim(stdout));
  const wanted = splitLines(trim(expected));
  let at: i32 = 0;
  while (at < got.length && at < wanted.length && got[at] === wanted[at]) {
    at++;
  }
  if (at >= got.length) {
    const short = at < wanted.length ? `, ${wanted.length - at} lines short of expected.out` : "";
    console.log(`      stdout: ${got.length} lines matching expected.out${short}`);
    return;
  }
  console.log(`      stdout from line ${at + 1}, the first that differs from expected.out:`);
  let i: i32 = at;
  for (; i >= 0 && i < got.length && i < at + STDOUT_LINES; i++) {
    const line = got[i];
    console.log(`      | ${line.length > STDOUT_LINE_BYTES ? `${line.substring(0, STDOUT_LINE_BYTES)}...` : line}`);
  }
  if (i < got.length) {
    console.log(`      | ... ${got.length - i} more lines`);
  }
};

/**
 * One `tests/link/<name>/` program: `main.ts` is the entry, the whole program is
 * compiled to one `.ll` per module and — when clang is here — linked into a
 * binary whose exit code and stdout are the golden.
 *
 * It is its own loop rather than a variation on the golden one because almost
 * nothing is shared: the sidecars have different names, `expected.err` is one
 * needle rather than one per line, the goldens are per module, and the assertion
 * is the process's exit *code* rather than a `test()` return value a driver
 * prints.
 */
const runLinkCase = (t: Suite, tools: Tools, speedLink: string[], name: string): void => {
  const dir = `${LINKS}/${name}`;
  const outDir = `${tools.linkWork}/${name}`;
  const label = `link/${name}`;
  if (!mkdirSync(outDir).isOk()) {
    t.fail(label, `cannot create ${outDir}`);
    return;
  }
  const exe = `${outDir}/app`;
  // `panicScope` in tests/run.js: a `strict` file beside `main.ts` builds the
  // program as a user would, with no flag the harness adds, because the
  // no-panic default itself is what it tests.
  const strict = readFileSync(`${dir}/strict`).isOk();
  const argv = compilerArgv(tools, [`${dir}/main.ts`, "-o", `${outDir}/`], strict);
  const argsRead = readFileSync(`${dir}/args`);
  const args: string | null = argsRead.isErr() ? null : argsRead.value;
  const flags: string[] = args === null ? [] : splitWhitespace(args);
  const targetAt = flags.indexOf("--target");
  const refused = readFileSync(`${dir}/expected.err`).isOk();
  // `windowsRefusal` in tests/run.js: a `--link` for x86_64-w64-windows-gnu
  // asks for mingw-w64 before the compile runs, and answers 2 on a runner
  // without it, so a program that must be refused for that triple compiles to
  // IR alone and reaches the compile's own refusal.
  const windowsRefusal =
    refused && targetAt >= 0 && targetAt + 1 < flags.length && flags[targetAt + 1] === "x86_64-w64-windows-gnu";
  // `usageRefusal` in tests/run.js: the file names the status of a refusal made
  // before anything compiles. `--link` provokes it, so it is passed with no clang.
  const statusRead = readFileSync(`${dir}/expected.status`);
  const statusText: string | null = statusRead.isErr() ? null : statusRead.value;
  const refusedStatus = statusText !== null && trim(statusText) === "2" ? 2 : 1;
  if (statusText !== null) {
    if (!refused || (trim(statusText) !== "1" && trim(statusText) !== "2")) {
      t.fail(label, `expected.status is 1 or 2, beside an expected.err: ${trim(statusText)}`);
      return;
    }
    const hostTriple = `${process.arch === "arm64" ? "aarch64" : "x86_64"}-unknown-linux-gnu`;
    const target = targetAt >= 0 && targetAt + 1 < flags.length ? flags[targetAt + 1] : "";
    if (target.length > 0 && (process.platform !== "linux" || target === hostTriple)) {
      t.skip(label, `\`--link --target ${target}\` is not refused this way on ${process.platform} ${process.arch}`);
      return;
    }
    if (!tools.env) {
      t.skip(label, "emptying NISH_SYSROOT needs an env(1) with -u, and the probe did not find one");
      return;
    }
  }
  const link = (tools.clang || statusText !== null) && !windowsRefusal;
  if (link) {
    argv.push("--link");
    argv.push(exe);
  }
  // `wasmRun` in tests/run.js: a program that runs but whose `args` name a
  // wasm32 target is linked and run as a native build of the same flags. A
  // wasm32 module lays a class's pointer field out in 4 bytes, and clang swaps
  // its datalayout for the host's, so a native link of wasm32 IR writes 8-byte
  // pointers into 4-byte slots and dies. The wasm32 compile is still made,
  // below, and its modules verified. Only the two-token `--target wasm32` is
  // recognised, as there.
  const wasmRun = !refused && targetAt >= 0 && targetAt + 1 < flags.length && flags[targetAt + 1].startsWith("wasm32");
  for (let i = 0; i < flags.length; i++) {
    if (!wasmRun || (i !== targetAt && i !== targetAt + 1)) {
      argv.push(flags[i]);
    }
  }
  // `linkProfile` in tests/run.js: an unoptimised link is about a third of
  // the speed one's time, and the profile never changes a byte of the IR.
  if (link && flags.indexOf("--profile") < 0 && speedLink.indexOf(name) < 0) {
    argv.push("--profile");
    argv.push("debug");
  }
  const work = `${tools.work}/link_${name}`;
  // A machine that sets NISH_SYSROOT would link where the case expects a refusal.
  const compile: string[] = statusText === null ? [] : ["env", "NISH_SYSROOT="];
  for (const arg of argv) {
    compile.push(arg);
  }
  const status = spawnSyncTo(compile, `${work}.compile.out`, `${work}.compile.err`);
  const diagnostics = readOrEmpty(`${work}.compile.err`);

  const expectedErrRead = readFileSync(`${dir}/expected.err`);
  const expectedErr: string | null = expectedErrRead.isErr() ? null : expectedErrRead.value;
  if (expectedErr !== null) {
    if (status !== refusedStatus) {
      t.fail(label, `expected the compile to fail with ${refusedStatus}, got ${status}: ${trim(diagnostics)}`);
    } else {
      t.contains(label, diagnostics, trim(expectedErr));
    }
    return;
  }
  if (status !== 0) {
    t.fail(label, `the compile failed with ${status}: ${trim(diagnostics)}`);
    return;
  }
  if (wasmRun) {
    const wasmDir = `${outDir}.wasm32`;
    const wasmArgv = compilerArgv(tools, [`${dir}/main.ts`, "-o", `${wasmDir}/`], strict);
    for (const flag of flags) {
      wasmArgv.push(flag);
    }
    const wasmStatus = spawnSyncTo(wasmArgv, `${work}.wasm32.out`, `${work}.wasm32.err`);
    const none: string[] = [];
    const wasmEntries: string[] = wasmStatus === 0 ? readdirSync(wasmDir).unwrapOr(none) : none;
    let modules = 0;
    for (const file of wasmEntries) {
      if (file.endsWith(".ll")) {
        modules++;
        verifyIR(t, tools, `${label}: wasm32 ${file}`, `${wasmDir}/${file}`, `${work}_wasm32_${file}`);
      }
    }
    if (modules === 0) {
      t.fail(`${label}: its wasm32 compile writes modules`, `exit ${wasmStatus}: ${trim(readOrEmpty(`${work}.wasm32.err`))}`);
    }
  }

  const listed = readdirSync(outDir);
  if (listed.isErr()) {
    t.fail(label, `the compiler wrote no ${outDir}`);
    return;
  }
  const entries: string[] = listed.value;
  // Every module's text, so that `expected.ir` can be a substring question about
  // the program rather than about whichever file happens to hold the line.
  const all: string[] = [];
  for (const file of entries) {
    if (!file.endsWith(".ll")) {
      continue;
    }
    const emitted = readOrEmpty(`${outDir}/${file}`);
    all.push(emitted);
    const goldenRead = readFileSync(`${dir}/${file}`);
    const golden: string | null = goldenRead.isErr() ? null : goldenRead.value;
    if (golden !== null) {
      t.eqLines(`${label}: ${file} matches golden`, stripHeader(emitted), stripHeader(golden));
    }
    verifyIR(t, tools, `${label}: ${file}`, `${outDir}/${file}`, `${work}_${file}`);
  }

  const expectedIRRead = readFileSync(`${dir}/expected.ir`);
  const expectedIR: string | null = expectedIRRead.isErr() ? null : expectedIRRead.value;
  if (expectedIR !== null) {
    const wanted: string[] = [];
    for (const line of splitLines(expectedIR)) {
      wanted.push(trim(line));
    }
    t.containsAll(`${label}: emitted IR contains every expected.ir line`, all.join("\n"), wanted);
  }

  if (!tools.clang) {
    return;
  }
  const expectedCodeRead = readFileSync(`${dir}/expected.code`);
  const expectedCode: string | null = expectedCodeRead.isErr() ? null : expectedCodeRead.value;
  if (expectedCode === null) {
    t.fail(label, "there is no expected.code, so the program's exit code is unpinned");
    return;
  }
  const stdoutPath = `${work}.run.out`;
  // As tests/suite/harness.js does: bash sets the limit on itself and `exec`s
  // the program, so the compile and the link above never run under it.
  const limits = trim(readOrEmpty(`${dir}/ulimit`));
  const runArgv: string[] = limits.length === 0 ? [exe] : ["bash", "-c", `ulimit ${limits} && exec "$0"`, exe];
  const ran = spawnSyncTo(runArgv, stdoutPath, `${work}.run.err`);
  const wantedCode = parseInt(trim(expectedCode));
  // A missing `expected.out` means no output, which is what most of these
  // programs have: they return a number from `main` and print nothing.
  const stdout = readOrEmpty(stdoutPath);
  const expected = readOrEmpty(`${dir}/expected.out`);
  // The exit code first: a program that died somewhere else printed something
  // else too, so its stdout is printed under that one failure rather than
  // counted as a second.
  if (!t.eqI32(`${label}: exits with ${wantedCode}`, ran, wantedCode)) {
    printStdoutFrom(stdout, expected);
    return;
  }
  t.eqStr(`${label}: stdout`, trim(stdout), trim(expected));
};

/**
 * The counts of the last `golden cases: N passed, N failed, N skipped` line a
 * child printed, as `[passed, failed, skipped]`, or `[]` when it printed none
 * — a child that panicked or was killed before its report.
 */
const summaryOf = (output: string): i32[] => {
  const prefix = "golden cases: ";
  let found = "";
  for (const line of splitLines(output)) {
    if (line.startsWith(prefix) && line.endsWith(" skipped")) {
      found = line.substring(prefix.length, line.length);
    }
  }
  if (found.length === 0) {
    return [];
  }
  // `parseInt` stops at the first non-digit, so "12 passed, ..." reads as 12
  // and each count is read from just past the comma before it.
  const counts: i32[] = [parseInt(found)];
  let rest = found;
  while (counts.length < 3) {
    const comma = rest.indexOf(", ");
    if (comma < 0) {
      return [];
    }
    rest = rest.substring(comma + 2, rest.length);
    counts.push(parseInt(rest));
  }
  return counts;
};

/**
 * `--jobs` above 1: this runner, started once per slice and reaped as each
 * finishes, with each child's output printed whole and in slice order and the
 * summed summary last.
 *
 * `spawn` inherits the parent's streams and redirects none, so each child is
 * started through `sh -c` with its two streams sent to files — the same
 * stand-in for a missing builtin that `env(1)` is for `.env`. The script takes
 * the two paths as its first arguments and `exec`s the rest, so no argument is
 * ever spliced into shell text.
 */
const runJobs = (filter: string, compiler: string, shard: i32, shards: i32, jobs: i32): number => {
  if (!mkdirSync(JOB_WORK).isOk()) {
    panic(`cannot create ${JOB_WORK}`);
  }
  const total = shards * jobs;
  const redirect = 'out=$1; err=$2; shift 2; exec "$@" >"$out" 2>"$err"';
  const slices: i32[] = [];
  const dirs: string[] = [];
  const pids: i32[] = [];
  const statuses: i32[] = [];
  const finished: boolean[] = [];
  let running: i32 = 0;
  let p: i32 = 0;
  while (p < jobs) {
    const slice = shard + shards * p;
    // Named by slice and total, so the two halves of one corpus can run at once.
    const dir = `${JOB_WORK}/${slice}-of-${total}`;
    const argv: string[] = ["sh", "-c", redirect, "sh", `${dir}/out`, `${dir}/err`, process.argv[0]];
    if (filter.length > 0) {
      argv.push(filter);
    }
    const part = `${p + 1}/${jobs}`;
    for (const arg of ["--compiler", compiler, "--shard", `${shard}/${shards}`, "--part", part, "--jobs", "1", "--work", dir]) {
      argv.push(arg);
    }
    // `spawn` answers a pid or a negative errno; 0 stands for a directory that could not be made.
    const pid = mkdirSync(dir).isOk() ? spawn(argv) : 0;
    slices.push(slice);
    dirs.push(dir);
    pids.push(pid);
    // A child that never started is finished already, and its files, if any, are an earlier run's.
    statuses.push(0);
    finished.push(pid <= 0);
    if (pid > 0) {
      running += 1;
    }
    p += 1;
  }

  const outputs: string[] = [];
  let printed: i32 = 0;
  while (printed < jobs) {
    if (finished[printed]) {
      const ran = pids[printed] > 0;
      const out = ran ? readOrEmpty(`${dirs[printed]}/out`) : "";
      const err = ran ? readOrEmpty(`${dirs[printed]}/err`) : "";
      write(`--- slice ${slices[printed]}/${total}\n${out}${err}`);
      outputs.push(out);
      printed += 1;
      continue;
    }
    if (running === 0) {
      panic("a child is unfinished and none is running");
    }
    const reaped = waitPid(-1, 0);
    // -EINTR (4 on Linux and macOS): a signal interrupted the wait, and the children run on.
    if (reaped[0] === -4) {
      continue;
    }
    if (reaped[0] < 0) {
      panic(`waitPid failed with ${reaped[0]} while ${running} children were running`);
    }
    let at: i32 = 0;
    while (at < jobs) {
      if (pids[at] === reaped[0] && !finished[at]) {
        statuses[at] = reaped[1];
        finished[at] = true;
        running -= 1;
      }
      at += 1;
    }
  }

  let passed: i32 = 0;
  let failed: i32 = 0;
  let skipped: i32 = 0;
  let broken: i32 = 0;
  p = 0;
  while (p < jobs) {
    const counts = summaryOf(outputs[p]);
    const label = `slice ${slices[p]}/${total}`;
    if (pids[p] === 0) {
      console.log(`FAIL  ${label} did not start: cannot create ${dirs[p]}`);
      broken += 1;
    } else if (pids[p] < 0) {
      console.log(`FAIL  ${label} did not start: spawn answered ${pids[p]}`);
      broken += 1;
    } else if (counts.length === 0) {
      console.log(`FAIL  ${label} printed no summary (exit ${statuses[p]})`);
      broken += 1;
    } else {
      passed += counts[0];
      failed += counts[1];
      skipped += counts[2];
      // A child that failed a check exits 1, and its summary already counts it.
      if (statuses[p] !== 0 && counts[1] === 0) {
        console.log(`FAIL  ${label} exited ${statuses[p]} with no failed check`);
        broken += 1;
      }
    }
    p += 1;
  }
  console.log(`golden cases: ${passed} passed, ${failed + broken} failed, ${skipped} skipped`);
  return failed + broken > 0 ? 1 : 0;
};

/**
 * Make the files the WP44 file cases open and cannot make themselves, as
 * `tests/run.js`'s `prepareFileCases` does: a FIFO and a socket for
 * `file_open_errors` and a sparse file of 2^32 + 16 bytes for
 * `file_size_large`. The language has no `mkfifo`, so `sh` makes the FIFO, and
 * Node binds the socket and sizes the file; a server that exits without closing
 * leaves the socket file behind, which is all `fileOpen` needs.
 *
 * @param work where the command's output goes.
 * @returns `""`, or what went wrong, for a check to name.
 */
const prepareFileCases = (work: string): string => {
  const script = `cd "$0" && rm -f file_open_errors.fifo file_open_errors.sock && mkfifo file_open_errors.fifo && node -e 'require("net").createServer().listen("file_open_errors.sock", () => process.exit(0))' && node -e 'const fs = require("fs"); fs.closeSync(fs.openSync("file_size_large.bin", "w")); fs.truncateSync("file_size_large.bin", 2 ** 32 + 16)' && test -p file_open_errors.fifo && test -S file_open_errors.sock`;
  const err = `${work}/file-fixtures.err`;
  if (spawnSyncTo(["sh", "-c", script, CASE_WORK], `${work}/file-fixtures.out`, err) === 0) {
    return "";
  }
  const saidRead = readFileSync(err);
  const said: string | null = saidRead.isErr() ? null : saidRead.value;
  return said === null ? "sh failed and wrote nothing" : said;
};

/**
 * What `--shard <shard>/<shards> --part <part>/<parts>` runs, as `case/<name>`
 * then `link/<name>`, each in name order: the selected list dealt by cost.
 */
const itemsHere = (filter: string, shard: i32, shards: i32, part: i32, parts: i32): string[] => {
  const selected: string[] = [];
  for (const name of caseNames()) {
    if (filter.length === 0 || name.indexOf(filter) >= 0) {
      selected.push(`case/${name}`);
    }
  }
  for (const name of linkNames()) {
    if (filter.length === 0 || name.indexOf(filter) >= 0) {
      selected.push(`link/${name}`);
    }
  }
  // Dealt by cost, not position: by position the dear programs bunched into
  // the last slice. The slice is dealt first and then split into its parts,
  // so a `--jobs` child's part is a share of exactly what `--shard` names.
  const costs = itemCosts();
  const slice = dealByCost(selected, costs, shard, shards);
  return dealByCost(slice, costs, part, parts);
};

/**
 * Records what `item`, started at `at`, took: for the slowest list, where it is
 * called `label`, and as the `TIME` line `scripts/shard-costs.mjs --runner`
 * reads back into `RUNNER_COSTS`.
 */
const recordTime = (slow: Slowest, label: string, item: string, at: i64): void => {
  const took = monotonicNanos() - at;
  slow.record(label, took);
  console.log(`TIME  ${item} ${took / toI64(1000000)} ms`);
};

export const main = (): number => {
  // One filter argument, matched as a substring, the way `node tests/run.js <sub>` does,
  // and `--compiler <nish>` anywhere around it.
  let filter = "";
  let compiler = DEFAULT_CLI;
  // `--shard <i>/<n>`: this run takes the `i`th of the `n` slices
  // `itemsHere` deals cases and link programs into together, by cost.
  let shard: i32 = 1;
  let shards: i32 = 1;
  // `--part <k>/<q>`, a `--jobs` child's own flag: the `k`th of the `q` parts
  // its parent's slice is dealt into.
  let part: i32 = 1;
  let parts: i32 = 1;
  const cores = availableParallelism();
  let jobs: i32 = cores < 8 ? cores : 8;
  let base = "build";
  let workGiven = false;
  let list = false;
  let i = 1;
  while (i < process.argv.length) {
    if (process.argv[i] === "--compiler") {
      if (i + 1 >= process.argv.length) {
        panic("--compiler needs a path");
      }
      compiler = process.argv[i + 1];
      i = i + 2;
    } else if (process.argv[i] === "--shard") {
      if (i + 1 >= process.argv.length) {
        panic("--shard needs <i>/<n>");
      }
      const spec = process.argv[i + 1];
      const slash = spec.indexOf("/");
      shard = slash > 0 ? parseInt(spec.substring(0, slash)) : 0;
      shards = slash > 0 ? parseInt(spec.substring(slash + 1)) : 0;
      // `parseInt` answers 0 for no digits, so one range check refuses a
      // missing number as well as one out of range.
      if (shards < 1 || shard < 1 || shard > shards) {
        panic(`--shard wants <i>/<n> with 1 <= i <= n, not ${spec}`);
      }
      i = i + 2;
    } else if (process.argv[i] === "--part") {
      if (i + 1 >= process.argv.length) {
        panic("--part needs <k>/<q>");
      }
      const spec = process.argv[i + 1];
      const slash = spec.indexOf("/");
      part = slash > 0 ? parseInt(spec.substring(0, slash)) : 0;
      parts = slash > 0 ? parseInt(spec.substring(slash + 1)) : 0;
      if (parts < 1 || part < 1 || part > parts) {
        panic(`--part wants <k>/<q> with 1 <= k <= q, not ${spec}`);
      }
      i = i + 2;
    } else if (process.argv[i] === "--jobs") {
      if (i + 1 >= process.argv.length) {
        panic("--jobs needs a count");
      }
      jobs = parseInt(process.argv[i + 1]);
      if (jobs < 1 || jobs > 64) {
        panic(`--jobs wants a count from 1 to 64, not ${process.argv[i + 1]}`);
      }
      i = i + 2;
    } else if (process.argv[i] === "--list") {
      list = true;
      i = i + 1;
    } else if (process.argv[i] === "--work") {
      if (i + 1 >= process.argv.length) {
        panic("--work needs a directory");
      }
      base = process.argv[i + 1];
      workGiven = true;
      i = i + 2;
    } else {
      filter = process.argv[i];
      i = i + 1;
    }
  }
  if (list) {
    for (const item of itemsHere(filter, shard, shards, part, parts)) {
      console.log(`${item.substring(0, ITEM_PREFIX - 1)} ${item.substring(ITEM_PREFIX, item.length)}`);
    }
    return 0;
  }
  if (readFileSync(compiler).isErr()) {
    panic(`cannot read the compiler ${compiler} (run this from the repository root, after \`npm run build\`)`);
  }
  mkdirSync("build").isOk();
  if (jobs > 1 && parts > 1) {
    panic(`--part names one child's share of a slice; pass --jobs 1 with it, not --jobs ${jobs}`);
  }
  if (jobs > 1 && workGiven) {
    panic(`--work names one process's directory; pass --jobs 1 with it (--jobs ${jobs} keeps each under ${JOB_WORK})`);
  }
  // Made once, by the process that deals the slices (a `--jobs` child is given
  // `--work`), so no child removes a fixture another is opening.
  let fixtures = "";
  if (!workGiven) {
    if (!mkdirSync(CASE_WORK).isOk()) {
      panic(`cannot create ${CASE_WORK}`);
    }
    fixtures = prepareFileCases("build");
    if (jobs > 1 && fixtures.length > 0) {
      // The children count the cases; this names why two of them fail.
      console.log(`FAIL  file fixtures: the FIFO, socket and sparse file the file cases open were not made: ${fixtures}`);
    }
  }
  if (jobs > 1) {
    return runJobs(filter, compiler, shard, shards, jobs);
  }
  const work = `${base}/nish-cases`;
  const linkWork = `${base}/nish-link`;
  if (!mkdirSync(base).isOk() || !mkdirSync(work).isOk()) {
    panic(`cannot create ${work}`);
  }
  // `build/test` is not this runner's directory — it is `tests/run.js`'s, which
  // creates it before running anything. Several cases write into it by that
  // literal path (`io_files`, `io_mkdir`, `io_streams`), so a harness that runs
  // them has to provide it or they fail at their first `writeFileSync`. This
  // runner passed for days on a tree where an earlier `npm test` had left the
  // directory behind, and failed the moment CI ran it on a clean checkout.
  if (!mkdirSync(CASE_WORK).isOk()) {
    panic(`cannot create ${CASE_WORK}`);
  }
  // The link work directory starts empty, because a stale module left by an
  // earlier run would be listed, assembled, verified and — if a `<module>.ll`
  // golden names it — compared as though this run had emitted it. `rm -rf` is
  // the tool for that here for the same reason `env(1)` answers `.env`: a POSIX
  // utility stands in for the builtin the language does not have.
  const cleaned = spawnSyncTo(["rm", "-rf", linkWork], `${work}/rm.out`, `${work}/rm.err`) === 0;
  const linkReady = cleaned && mkdirSync(linkWork).isOk();

  const tools = new Tools(
    probe(work, "clang"),
    probe(work, "llvm-as"),
    probe(work, "opt"),
    hasEnvTool(work),
    compiler,
    work,
    linkWork,
  );

  const started = monotonicNanos();
  const t = new Suite("golden cases");
  if (!tools.clang) {
    t.skip("native round trips", "clang not found");
  }
  if (!tools.llvmAs) {
    t.skip("llvm-as accepts the emitted IR", "llvm-as not found");
  }
  if (!tools.opt) {
    t.skip("opt -passes=verify accepts the emitted IR", "opt not found");
  }
  if (fixtures.length > 0) {
    t.fail("file fixtures: the FIFO, socket and sparse file the file cases open were made", fixtures);
  }

  const slow = new Slowest();
  const here = itemsHere(filter, shard, shards, part, parts);
  for (const item of here) {
    if (!item.startsWith("case/")) {
      continue;
    }
    const name = item.substring(ITEM_PREFIX, item.length);
    const at = monotonicNanos();
    runGoldenCase(t, tools, name);
    recordTime(slow, name, item, at);
  }

  if (!linkReady) {
    t.skip("tests/link programs", `cannot empty ${linkWork}, and a stale module would read as this run's`);
  } else {
    const speedLink = speedLinkNames();
    for (const item of here) {
      if (!item.startsWith("link/")) {
        continue;
      }
      const name = item.substring(ITEM_PREFIX, item.length);
      const at = monotonicNanos();
      runLinkCase(t, tools, speedLink, name);
      recordTime(slow, item, item, at);
    }
  }

  const elapsed = (monotonicNanos() - started) / toI64(1000000);
  slow.report();
  console.log(`${elapsed} ms`);
  return t.done();
};
