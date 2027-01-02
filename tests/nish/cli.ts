/**
 * The command line's contract, checked in Nish.
 *
 *     build/nish-cli [compiler]
 *
 * `AGENTS.md` and `docs/wp12-release.md` state the compiler's machine-readable
 * surface as a promise to whatever drives it — a script, an editor, an agent:
 *
 *   - `--help` answers **on stdout with exit 0**, because asking for the usage
 *     text is a request that succeeded; a usage *error* is a refusal on
 *     **stderr with exit 2**: with no inputs at all, the same text, and for a
 *     flag it does not take, one line that names it and points at `--help`.
 *   - `--json` prints **one flat object per diagnostic** on stdout, whose `code`
 *     is a stable rule identifier and whose `severity` is the field a tool
 *     filters on. Every failure is one of those objects, the ones that are about
 *     the run rather than about the program included.
 *   - The exit code is a band and not a boolean: **0** ok, **1** the program was
 *     refused, **2** the command line was wrong, **3** the toolchain is not
 *     there, **70** the compiler broke.
 *
 * `tests/run.js` checks all of that from Node. This checks it from a *consumer
 * written in the language*, which is the half that was missing: the promise is
 * made to a program that reads the output, and until now no such program existed
 * in the repository. It reads the objects with `std/json`, the streams with
 * `std/text`, and reports through `std/testing` — and the version it expects from
 * `--version` it reads out of `package.json` with the same `jsonField`, so the
 * expectation and the compiler cannot drift apart at a release.
 *
 * The compiler under test is the argument, defaulting to `build/nish`, what
 * `npm run build` leaves behind:
 *
 *     build/nish-cli                    # build/nish
 *     build/nish-cli build/nish-test    # another compiler
 *
 * **It pins the shape and not the bytes**, because the contract is the shape.
 * The wording of an answer can move between releases where the contract does
 * not. So a check here asks that the usage text is on the right stream with
 * the right code and names every advertised flag, that a refusal names the flag
 * or the file it is about, and that a failure carries the documented band and
 * code — each of which every release promises.
 *
 * The internal-error group needs `NISH_SIMULATE_ICE`, the test hook that
 * provokes one on demand, and asks the compiler whether it has one — a run with
 * the variable set that compiles cleanly has none — so the group is one counted
 * skip against a compiler without it. Under `NISH_DEBUG=1` the compiler, which
 * has no exceptions and so no stack, says so in the report.
 *
 * Two POSIX utilities stand in for builtins the language does not have, exactly as
 * `tests/nish/run.ts` uses them: `env(1)` gives a child the environment a check
 * needs — there is no `setenv`, and `NISH_SIMULATE_ICE` and `CC` are environment
 * variables — and its absence is a counted skip rather than a silent pass, while
 * one `rm -f` takes a file away so that "no IR was written" is a claim that can
 * fail rather than one an earlier run has already satisfied.
 */
import { sha256 } from "../../std/crypto/sha256";
import { jsonField } from "../../std/json";
import { VERSION } from "../../src/driver/branding";
import { hexDigitLower } from "../../src/support/strings";
import { Suite } from "../../std/testing";
import { contains, splitLines, trim } from "../../std/text";

/**
 * Where the captured streams and the fixtures live. Not `build/nish-cli`, which
 * is the binary this file compiles to: `mkdirSync` answers an `Err` for a path
 * that is already a file, and the run then ends before its first check.
 */
const WORK: string = "build/cli-contract";
/** The compiler nobody named: the one `npm run build` leaves behind. */
const DEFAULT_CLI: string = "build/nish";
/** The entry the checks that need a whole program compile. */
const FIXTURE_OK: string = "ok.ts";
/** One unproven index, the one site `--deny-panics` refuses (`checkDenyPanics`). */
const FIXTURE_DENY: string = "deny.ts";
/** A program with two errors in it, so "one object per diagnostic" is a countable claim. */
const FIXTURE_BAD: string = "bad.ts";
/** A loose equality, the diagnostic with a fix: `--fix` rewrites a copy of it, never this file. */
const FIXTURE_FIX: string = "fix.ts";
/** A `throw`, a diagnostic no fix is safe for. */
const FIXTURE_NOFIX: string = "nofix.ts";
/** A program that compiles and earns a WP15 §8 warning, which is a diagnostic on a program that is fine. */
const FIXTURE_WARN: string = "warn.ts";
/** A program that compiles with one arena-retention warning (NL9016), which `--deny-retention` refuses. */
const FIXTURE_RETAIN: string = "retain.ts";

/**
 * The flags `--help` has to name. A wrapper that reads the usage text to learn
 * the surface must not be missing one, which is why this list is the same one
 * `tests/run.js` checks: two harnesses agreeing on it is the point.
 *
 * It is a function because a module constant is a number, a boolean or a string —
 * there is no top-level code to build an array with (`docs/LANGUAGE.md`).
 */
const advertisedFlags = (): string[] => [
  "--output",
  "-g",
  "--version",
  "--plain",
  "--no-stack-alloc",
  "--no-strict-exports",
  "--no-warn-performance",
  "--number-mode",
  "--runtime-decls",
  "--threads",
  "--emit-ast",
  "--emit-checked",
  "--json",
  "--link",
  "--emit-header",
  "--emit-hpp",
  "--emit-dts",
  "--emit-link",
  "--emit-ts",
  "--emit-napi",
  "--emit-napi-async",
  "--emit-rust",
  "--emit-cargo",
  "--emit-panics",
  "--deny-panics",
  "--deny-retention",
  "--emit-arena",
  "--explain-memory",
  "--explain-layout",
  "--compact",
  "--compat[=<feature>,...]",
  "--target",
  "--cpu",
  "--pgo-generate",
  "--pgo-use",
  "--profile",
  "--warn-portability",
  "--fix",
  "--emit-capabilities",
  "--capabilities",
  "--allow",
  "--deny",
  "--update-capability-lock",
  "run [flags] <file.ts> [args ...]",
];

/** One completed run of the compiler: the status, and both streams as text. */
class Run {
  status: i32;
  stdout: string;
  stderr: string;

  constructor(status: i32, stdout: string, stderr: string) {
    this.status = status;
    this.stdout = stdout;
    this.stderr = stderr;
  }
}

/**
 * The file's contents, or `""` when it is not there. A captured stream that was
 * never written and one that was written empty say the same thing to every check
 * below, so they are the same value here.
 */
const readOrEmpty = (path: string): string => {
  const textRead = readFileSync(path);
  const text: string | null = textRead.isErr() ? null : textRead.value;
  return text === null ? "" : text;
};

/**
 * Writes `text` to `path`. A fixture that cannot be written says so on stderr,
 * and the checks that compile or read it then fail on its absence.
 */
const put = (path: string, text: string): void => {
  const written = writeFileSync(path, text);
  if (written.isErr()) {
    console.error(`cannot write ${path}: errno ${written.error}`);
  }
};

/**
 * Whether `env(1)` is here and honours the `NAME=value` operands these checks
 * need. It runs `env` under itself so that one utility answers for both halves
 * and `--version`, which is GNU-only, stays out of it.
 */
const hasEnvTool = (): boolean =>
  spawnSyncTo(["env", "NISH_ENV_PROBE=1", "env"], `${WORK}/env.probe.out`, `${WORK}/env.probe.err`) === 0;

/** Every line of a captured stdout that is a `--json` object: the contract is one per line. */
const cliObjectLines = (stdout: string): string[] => {
  const objects: string[] = [];
  for (const line of splitLines(stdout)) {
    if (line.startsWith("{")) {
      objects.push(line);
    }
  }
  return objects;
};

/**
 * Whether every non-blank line of a captured stdout is an object.
 *
 * This is the claim a consumer of `--json` actually relies on: not that the
 * objects are in there somewhere, but that nothing else is, so that reading the
 * stream does not mean guessing which lines were meant for a human.
 */
const cliStdoutIsObjectsOnly = (stdout: string): boolean => {
  for (const line of splitLines(stdout)) {
    if (toI32(trim(line).length) > 0 && !line.startsWith("{")) {
      return false;
    }
  }
  return true;
};

/** One field of one object, or `<absent>`, so a check over it reads as one line. */
const cliField = (object: string, name: string): string => {
  const value = jsonField(object, name);
  return value === null ? "<absent>" : value;
};

/**
 * Whether `code` is a diagnostic code: `NL` and four digits. The checks below ask
 * for the *shape* rather than for a number, because which rule a program breaks
 * belongs to `tests/wordings/`, and what belongs here is that every failure
 * carries a code at all.
 */
const isDiagnosticCode = (code: string): boolean => {
  if (toI32(code.length) !== 6 || !code.startsWith("NL")) {
    return false;
  }
  let i: i32 = 2;
  while (i < 6) {
    const digit: i32 = toI32(code.charCodeAt(i));
    if (digit < 48 || digit > 57) {
      return false;
    }
    i += 1;
  }
  return true;
};

/**
 * Whether `text` holds an indented `at ...` line, which is what a Node stack
 * frame looks like. `--help` and every diagnostic are prose; a stack frame in
 * either is a crash report that leaked, and so is one under `NISH_DEBUG=1`, where a
 * native compiler says it has no stack instead.
 */
const hasStackFrame = (text: string): boolean => {
  for (const line of splitLines(text)) {
    if (line !== trim(line) && trim(line).startsWith("at ")) {
      return true;
    }
  }
  return false;
};

/** The flag a compile of a program that may panic on purpose passes, as `ALLOW_PANICS_FLAG` in `src/driver/options.ts` spells it. */
const ALLOW_PANICS: string = "--allow-panics";

/** Whether `word`, as the first argument, is a command whose arguments are not a compile's. */
const isNotACompile = (word: string): boolean => word === "upgrade" || word === "c-import" || word === "break";

/** Whether `arg` already decides the panic scope, or asks for no compile at all. */
const decidesPanics = (arg: string): boolean =>
  arg === "--deny-panics" || arg === ALLOW_PANICS || arg === "-h" || arg === "--help" || arg === "-v" || arg === "--version";

/**
 * `args` with `--allow-panics` added, by the rule `withAllowPanics` in
 * `tests/allow-panics.js` follows for the JS harnesses: the line names a `.ts`
 * program outside the repository's `examples/` and `docs/`, is not `upgrade`,
 * `c-import` or `break`, and passes none of `--deny-panics`, `--allow-panics`,
 * `--help` or `--version` before the program (anywhere, for a compile). The flag
 * goes first, or right after `run`. Otherwise `args` itself.
 */
const withAllowPanics = (args: string[]): string[] => {
  if (args.length === 0 || isNotACompile(args[0])) {
    return args;
  }
  const run: i32 = args[0] === "run" ? 1 : 0;
  let program: i32 = -1;
  let at: i32 = 0;
  for (const arg of args) {
    if (program < 0 && at >= run && arg.endsWith(".ts")) {
      program = at;
    }
    at += 1;
  }
  if (program < 0) {
    return args;
  }
  at = 0;
  for (const arg of args) {
    if (at === program) {
      if (arg.startsWith("examples/") || arg.startsWith("docs/")) {
        return args;
      }
    } else if ((run === 0 || at < program) && decidesPanics(arg)) {
      return args;
    }
    at += 1;
  }
  const added: string[] = [];
  at = 0;
  for (const arg of args) {
    if (at === run) {
      added.push(ALLOW_PANICS);
    }
    added.push(arg);
    at += 1;
  }
  return added;
};

/**
 * The compiler under test, as something spawnable.
 *
 * A `.js` entry is run under `node` and anything else directly, which is the
 * distinction `tests/diagnostic-coverage.js` and `tests/nish-cmp.js` both make.
 */
class Cli {
  /** The argv prefix that runs it: `["node", "<entry>.js"]`, or just the binary. */
  head: string[];
  /** What the report calls it. */
  label: string;
  /**
   * Whether its `--help` lists `--allow-panics`: a released compiler older than
   * the flag exits 2 on it, so a compile gets it only when this says so.
   */
  allowPanics: boolean;

  constructor(spec: string) {
    this.label = spec;
    const node = spec.endsWith(".js") || spec.endsWith(".mjs") || spec.endsWith(".cjs");
    this.head = node ? ["node", spec] : [spec];
    const help: string[] = [];
    for (const part of this.head) {
      help.push(part);
    }
    help.push("--help");
    const helpOut = `${WORK}/help.probe.out`;
    this.allowPanics =
      spawnSyncTo(help, helpOut, `${WORK}/help.probe.err`) === 0 && readOrEmpty(helpOut).indexOf(ALLOW_PANICS) >= 0;
  }

  /**
   * One run with the environment this harness itself was given, which is what
   * most of the checks want. The empty argument list is a local rather than an
   * `[]` at the call site because an empty array literal needs a type and an
   * argument position has nowhere to write one.
   */
  plain(slot: string, args: string[]): Run {
    const inherited: string[] = [];
    return this.run(slot, inherited, args);
  }

  /**
   * One run, with `env` layered over the inherited environment through `env(1)`
   * and both streams captured to `<slot>` files. Every caller passes its own slot
   * so that a failure's output is still on disk after the run. A compile of a
   * program that may panic gets `--allow-panics` (`withAllowPanics`), so the day
   * the default refuses an unproven panic these checks still reach what they ask
   * about; a line that names `--deny-panics` keeps it.
   */
  run(slot: string, env: string[], args: string[]): Run {
    const argv: string[] = [];
    if (env.length > 0) {
      argv.push("env");
      for (const setting of env) {
        argv.push(setting);
      }
    }
    for (const part of this.head) {
      argv.push(part);
    }
    for (const arg of this.allowPanics ? withAllowPanics(args) : args) {
      argv.push(arg);
    }
    const outPath = `${WORK}/${slot}.out`;
    const errPath = `${WORK}/${slot}.err`;
    const status = spawnSyncTo(argv, outPath, errPath);
    return new Run(status, readOrEmpty(outPath), readOrEmpty(errPath));
  }
}

/**
 * The fixtures, written rather than pointed at: a check that asserts the
 * line a diagnostic names should own the file that line is in, and a corpus case
 * edited for its own reasons would move it.
 */
const writeFixtures = (): void => {
  put(
    `${WORK}/${FIXTURE_OK}`,
    ["export const main = (): i32 => {", "  return 0;", "};", ""].join("\n")
  );
  // Two errors, one per line, so the object count and their order are both claims
  // this file can make: a string plus an i32, then an i32 initialised with a string.
  put(
    `${WORK}/${FIXTURE_BAD}`,
    [
      "export const test = (): i32 => {",
      '  const a = "x" + 1;',
      '  const b: i32 = "y";',
      "  return 0;",
      "};",
      "",
    ].join("\n")
  );
  // `==` at line 2, columns 12 to 14: the fix's position is pinned to the column.
  put(
    `${WORK}/${FIXTURE_FIX}`,
    ["export const same = (a: i32, b: i32): boolean => {", "  return a == b;", "};", ""].join("\n")
  );
  put(`${WORK}/${FIXTURE_DENY}`, "export const at = (xs: i32[], i: i32): i32 => xs[i];\n");
  put(
    `${WORK}/${FIXTURE_RETAIN}`,
    [
      "export const last = (n: i32): i32 => {",
      '  let s = "";',
      "  for (let i = 0; i < n; i++) {",
      "    s = `${i}`;",
      "  }",
      "  return s.length;",
      "};",
      "",
    ].join("\n")
  );
  put(
    `${WORK}/${FIXTURE_NOFIX}`,
    ["export const fail = (): i32 => {", '  throw new Error("no");', "};", ""].join("\n")
  );
  // WP15 §8: a `new Array<T>(n)` whose length is not a literal cannot be an
  // alloca, so this loop bumps one out of the arena every pass and nothing keeps
  // it past the iteration — which the compiler says, on a program that compiles.
  // The same array is zero-filled here and a row of holes in TypeScript, so
  // under `--warn-portability` it is a WP33 portability warning as well.
  put(
    `${WORK}/${FIXTURE_WARN}`,
    [
      "export const test = (): i32 => {",
      "  let total = 0;",
      "  let i = 0;",
      "  while (i < 4) {",
      "    const row = new Array<i32>(3 + i);",
      "    row[0] = i;",
      "    total = total + row[0] + row.length;",
      "    i = i + 1;",
      "  }",
      "  return total;",
      "};",
      "",
    ].join("\n")
  );
};

/**
 * The tool the user types, which is `bin`'s key and not `name`.
 *
 * The two are the same string today, and were not through 0.19.0, when
 * the package was `@amritk/nish` and the command `nish` (`docs/wp12-release.md`,
 * "The npm name"). `name` names the package; `bin`'s key names the tool, and
 * the tool is what `--version` and the usage text are about — so reading
 * `name` here would only be right by coincidence.
 */
const toolName = (manifest: string): string | null => {
  const bin = jsonField(manifest, "bin");
  if (bin === null) {
    return null;
  }
  const open: i32 = toI32(bin.indexOf('"'));
  if (open < 0) {
    return null;
  }
  const rest: string = bin.substring(open + 1);
  const close: i32 = toI32(rest.indexOf('"'));
  if (close < 0) {
    return null;
  }
  return rest.substring(0, close);
};

/**
 * The tool's own name and version, both read out of `package.json` with the
 * module under test.
 *
 * Taking them from the manifest rather than writing them here is what stops this
 * file from being the thing that goes red at a release: the version moves in
 * `package.json`, the compiler bakes it in (stage0's `src/branding.ts`,
 * `src/driver/branding.ts`), and the expectation follows both.
 */
const checkIdentity = (t: Suite, cli: Cli): string => {
  const manifestRead = readFileSync("package.json");
  const manifest: string | null = manifestRead.isErr() ? null : manifestRead.value;
  if (manifest === null) {
    t.fail("--version", "cannot read package.json (run this from the repository root)");
    return "";
  }
  const name = toolName(manifest);
  const version = jsonField(manifest, "version");
  if (name === null || version === null) {
    t.fail("--version", "package.json has no bin entry or no version field");
    return "";
  }
  const run = cli.plain("version", ["--version"]);
  if (!t.eqI32("--version exits 0", run.status, 0)) {
    return name;
  }
  t.eqStr("--version prints the tool's name and the version in package.json", trim(run.stdout), `${name} ${version}`);
  t.eqStr("--version says nothing on stderr", trim(run.stderr), "");
  return name;
};

/**
 * The `--help` / no-inputs pair: the same text, told apart by the stream and
 * the code. A wrapper that cannot tell them apart reads an answer as a failure.
 */
const checkHelp = (t: Suite, cli: Cli, name: string, env: boolean): void => {
  // `NO_COLOR` wins over every other colour variable and `NISH_AGENT=0` over
  // the agents' own, so the environment this harness inherited cannot paint
  // the text the checks below read or add an agent's section to it. Without
  // env(1) nothing can pin them, so only the streams and codes are checked.
  const plainEnv: string[] = [];
  if (env) {
    plainEnv.push("NO_COLOR=1");
    plainEnv.push("NISH_AGENT=0");
  }
  const help = cli.run("help", plainEnv, ["--help"]);
  t.eqI32("--help exits 0", help.status, 0);
  t.eqStr("--help says nothing on stderr", trim(help.stderr), "");
  t.eqBool("--help prints no stack frame", hasStackFrame(help.stdout), false);
  if (env) {
    t.contains("--help prints the usage on stdout", help.stdout, "usage: ");
    // The spelling rather than the shape: the usage text has to name the tool
    // the user typed. The compiler builds it from `CLI` in `src/driver/branding.ts`.
    t.contains("the usage text names the tool itself", help.stdout, `usage: ${name}`);
    // Each flag between spaces, as its row prints it, so `--deny` is not found
    // inside `--deny-panics`.
    const flags: string[] = [];
    for (const flag of advertisedFlags()) {
      flags.push(` ${flag} `);
    }
    t.containsAll(`--help names every advertised flag (${flags.length} of them)`, help.stdout, flags);
  } else {
    t.skip("--help's text", "needs env(1) to keep the help plain, and the probe did not find one");
  }

  const short = cli.run("help_short", plainEnv, ["-h"]);
  t.eqStr("-h is --help exactly", short.stdout, help.stdout);

  // No arguments at all, which is the usage error every wrapper meets first.
  const nothing: string[] = [];
  const usage = cli.run("usage", plainEnv, nothing);
  t.eqI32("no inputs at all exits 2", usage.status, 2);
  if (env) {
    t.contains("and prints the usage on stderr", usage.stderr, `usage: ${name}`);
  } else {
    t.skip("and prints the usage on stderr", "needs env(1) to keep the usage plain, and the probe did not find one");
  }
  t.eqStr(
    "--help and a usage error are the same text on different streams",
    trim(usage.stderr),
    trim(help.stdout)
  );
  t.eqStr("a usage error says nothing on stdout", trim(usage.stdout), "");
};

/** `text` with every SGR sequence (`ESC [ ... m`) taken out: what a terminal shows of it, as bytes. */
const stripSgr = (text: string): string => {
  const kept: string[] = [];
  let from = 0;
  let i = 0;
  while (i < text.length) {
    if (text.charCodeAt(i) === 27) {
      kept.push(text.substring(from, i));
      while (i < text.length && text.charCodeAt(i) !== 109) {
        i = i + 1;
      }
      from = i + 1;
    }
    i = i + 1;
  }
  kept.push(text.substring(from < text.length ? from : text.length, text.length));
  return kept.join("");
};

/**
 * Diagnostics on a terminal: the location bold, the severity label red for an
 * error and yellow for a warning, the message bold with each `name` cyan, the
 * gutter faint and the span and its caret in the severity's colour. The same
 * variables as `--help` decide it, and under them the text is the plain report
 * byte for byte, so the colour can never move a caret or change a word.
 */
const checkDiagnosticColour = (t: Suite, cli: Cli, env: boolean): void => {
  if (!env) {
    t.skip("coloured diagnostics", "needs env(1) to set the colour variables, and the probe did not find one");
    return;
  }
  const esc = "\u001b[";
  const bad = `${WORK}/${FIXTURE_BAD}`;
  const warn = `${WORK}/${FIXTURE_WARN}`;
  const plainEnv = ["NO_COLOR=1", "NISH_AGENT=0"];
  const forced = ["NO_COLOR=", "CLICOLOR=", "TERM=xterm-256color", "FORCE_COLOR=1", "NISH_AGENT=0"];

  const plain = cli.run("colour_bad_plain", plainEnv, [bad, "-o", `${WORK}/colour.ll`]);
  t.eqI32("a refused program under NO_COLOR exits 1", plain.status, 1);
  t.eqBool("and its report has no escape in it", contains(plain.stderr, "\u001b"), false);
  const painted = cli.run("colour_bad", forced, [bad, "-o", `${WORK}/colour.ll`]);
  t.eqI32("the same program under FORCE_COLOR=1 still exits 1", painted.status, 1);
  t.containsAll("and its report is painted part by part", painted.stderr, [
    `${esc}1m${bad}:3:18:${esc}0m ${esc}1;31merror:${esc}0m ${esc}1mCannot initialize i32 variable ${esc}0m${esc}1;36m\`b\`${esc}0m${esc}1m with string${esc}0m\n`,
    `  ${esc}2m3 |${esc}0m   const b: i32 = ${esc}1;31m"y"${esc}0m;\n`,
    `  ${esc}2m  |${esc}0m                  ${esc}1;31m^~~${esc}0m\n`,
    `${esc}2m2 errors${esc}0m\n`,
  ]);
  t.eqStr("and is the plain report once the escapes are gone", stripSgr(painted.stderr), plain.stderr);

  const warnPlain = cli.run("colour_warn_plain", plainEnv, [warn, "-o", `${WORK}/colour-warn.ll`]);
  const warnPainted = cli.run("colour_warn", forced, [warn, "-o", `${WORK}/colour-warn.ll`]);
  t.eqI32("a warned program under FORCE_COLOR=1 still exits 0", warnPainted.status, 0);
  t.containsAll("and its warning is yellow where an error is red", warnPainted.stderr, [
    `${esc}1m${warn}:5:11:${esc}0m ${esc}1;33mperformance:${esc}0m `,
    `  ${esc}2m5 |${esc}0m     const ${esc}1;33mrow${esc}0m = new Array<i32>(3 + i);\n`,
    `  ${esc}2m  |${esc}0m           ${esc}1;33m^~~${esc}0m\n`,
  ]);
  t.eqStr("and is the plain warning once the escapes are gone", stripSgr(warnPainted.stderr), warnPlain.stderr);

  // Every warning kind is yellow, not only `performance`: under
  // `--warn-portability` the same line carries a WP33 portability warning too.
  const port = cli.run("colour_port", forced, [warn, "--warn-portability", "-o", `${WORK}/colour-warn.ll`]);
  t.containsAll("a portability warning is yellow too", port.stderr, [
    `${esc}1m${warn}:5:17:${esc}0m ${esc}1;33mportability:${esc}0m ${esc}1;36m\`new Array<i32>(3 + i)\`${esc}0m`,
    `  ${esc}2m  |${esc}0m                 ${esc}1;33m^~~~~~~~~~~~~~~~~~~~~${esc}0m\n`,
  ]);

  // A syntax error is an error: its label is red like `error:`.
  const syntax = `${WORK}/colour-syntax.ts`;
  put(syntax, ["export const test = (): i32 => {", "  const x: i32 = (1;", "  return 0;", "};", ""].join("\n"));
  const syntaxPlain = cli.run("colour_syntax_plain", plainEnv, [syntax, "-o", `${WORK}/colour.ll`]);
  const syntaxPainted = cli.run("colour_syntax", forced, [syntax, "-o", `${WORK}/colour.ll`]);
  t.containsAll("a syntax error's label is red", syntaxPainted.stderr, [
    `${esc}1m${syntax}:2:20:${esc}0m ${esc}1;31msyntax error:${esc}0m ${esc}1mexpected ${esc}0m${esc}1;36m\`)\`${esc}0m`,
    `  ${esc}2m  |${esc}0m                    ${esc}1;31m^${esc}0m\n`,
  ]);
  t.eqStr("and is the plain report once the escapes are gone", stripSgr(syntaxPainted.stderr), syntaxPlain.stderr);

  // Past the cap of 20, the cut-off line is faint like the count under it.
  const many = `${WORK}/colour-many.ts`;
  const manyLines = ["export const test = (): i32 => {"];
  for (let i = 0; i < 22; i++) {
    manyLines.push(`  const v${i}: i32 = "s";`);
  }
  manyLines.push("  return 0;");
  manyLines.push("};");
  manyLines.push("");
  put(many, manyLines.join("\n"));
  const manyPlain = cli.run("colour_many_plain", plainEnv, [many, "-o", `${WORK}/colour.ll`]);
  const manyPainted = cli.run("colour_many", forced, [many, "-o", `${WORK}/colour.ll`]);
  t.contains("more errors than the cap end in a faint cut-off line", manyPainted.stderr, `${esc}2m...and 2 more errors${esc}0m\n${esc}2m22 errors${esc}0m\n`);
  t.eqStr("and that report is the plain one once the escapes are gone", stripSgr(manyPainted.stderr), manyPlain.stderr);

  // The monochrome failsafe (bold and faint, no colour) is not reachable from
  // here: it needs a terminal on stderr, and forced colour is always the theme's.

  // `NO_COLOR` and an agent each win over `FORCE_COLOR`, and a pipe with no
  // variable set is not a terminal: all three are the plain report exactly.
  const both = cli.run("colour_no_color", ["NO_COLOR=1", "FORCE_COLOR=1", "NISH_AGENT=0"], [bad, "-o", `${WORK}/colour.ll`]);
  t.eqStr("NO_COLOR=1 wins over FORCE_COLOR=1", both.stderr, plain.stderr);
  const agent = cli.run("colour_agent", ["NO_COLOR=", "FORCE_COLOR=1", "NISH_AGENT=1"], [bad, "-o", `${WORK}/colour.ll`]);
  t.eqStr("an agent's run is plain under FORCE_COLOR=1", agent.stderr, plain.stderr);
  const piped = cli.run(
    "colour_pipe",
    ["NO_COLOR=", "FORCE_COLOR=", "CLICOLOR_FORCE=", "CLICOLOR=", "NISH_AGENT=0"],
    [bad, "-o", `${WORK}/colour.ll`]
  );
  t.eqStr("a pipe with no colour variable set is plain", piped.stderr, plain.stderr);

  // `--json` is for a program to read: no escape on either stream, whatever forces colour.
  const json = cli.run("colour_json", forced, [bad, "--json", "-o", `${WORK}/colour.ll`]);
  t.eqBool("--json under FORCE_COLOR=1 has no escape on stdout", contains(json.stdout, "\u001b"), false);
  t.eqBool("or on stderr", contains(json.stderr, "\u001b"), false);

  // A tab and a two-byte character before the span: the caret is placed on the
  // plain line, so stripping the escapes leaves it under the span.
  const wide = `${WORK}/colour-wide.ts`;
  put(
    wide,
    ["export const test = (): i32 => {", '\tconst e = "\u00e9"; const x: i32 = e;', "  return 0;", "};", ""].join("\n")
  );
  const widePlain = cli.run("colour_wide_plain", plainEnv, [wide, "-o", `${WORK}/colour.ll`]);
  const widePainted = cli.run("colour_wide", forced, [wide, "-o", `${WORK}/colour.ll`]);
  t.contains("a tab and an \u00e9 before the span keep the caret under it", widePlain.stderr, '  2 | \tconst e = "\u00e9"; const x: i32 = e;\n    | \t                              ^\n');
  t.eqStr("and the painted report is that text once the escapes are gone", stripSgr(widePainted.stderr), widePlain.stderr);
};

/** The other two band-2 refusals: a flag the driver does not have, and one missing its value. */
const checkUsageErrors = (t: Suite, cli: Cli): void => {
  const entry = `${WORK}/${FIXTURE_OK}`;
  const unknown = cli.plain("bad_flag", ["--bogus", entry]);
  t.eqI32("an unknown flag exits 2", unknown.status, 2);
  // Both compilers name the flag; only one of them calls it an "option".
  t.contains("and names the flag it did not know", unknown.stderr, "--bogus");

  const noValue = cli.plain("no_value", [entry, "-o"]);
  t.eqI32("`-o` with no value exits 2", noValue.status, 2);
  t.eqStr("and says nothing on stdout", trim(noValue.stdout), "");

  // `--nsw` once told the compiler it might assume signed overflow away. That
  // overflow is a checked panic now and no flag brings the assumption back, so
  // the flag is refused rather than accepted with a meaning it no longer has,
  // and the refusal names the ways to ask for a wrap that are left.
  const nsw = cli.plain("nsw_flag", ["--nsw", entry]);
  t.eqI32("`--nsw` exits 2", nsw.status, 2);
  t.contains("and says signed overflow is checked", nsw.stderr, "signed overflow is checked");
  t.contains("and names nish:unsafe as the way to wrap", nsw.stderr, "`wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`");
  t.contains("and points at --help", nsw.stderr, "--help` for the flags");
  t.eqStr("and the refusal says nothing on stdout", trim(nsw.stdout), "");
};

/**
 * A program that compiles: exit 0, the module on disk, and **stdout untouched**.
 *
 * Where the `wrote <file>` line goes is the half of the contract that decides
 * whether `--json` can be read at all: it is progress and not output, so it is on
 * stderr (stage0's `src/index.ts` writes it with `console.error`), which leaves stdout to
 * `--help`, the dump flags and the objects. A consumer can therefore read stdout
 * whole, and the `{`-line filter that `tests/run.js` and this file both apply is
 * belt and braces rather than the mechanism.
 */
const checkSuccess = (t: Suite, cli: Cli): void => {
  const irPath = `${WORK}/ok.ll`;
  const run = cli.plain("ok", [`${WORK}/${FIXTURE_OK}`, "-o", irPath]);
  if (!t.eqI32("a program that compiles exits 0", run.status, 0)) {
    return;
  }
  t.eqStr("and leaves stdout empty", trim(run.stdout), "");
  t.contains("and says on stderr where it wrote the module", run.stderr, irPath);
  t.eqBool("and the module is there", readFileSync(irPath).isOk(), true);

  const json = cli.plain("ok_json", [`${WORK}/${FIXTURE_OK}`, "--json", "-o", `${WORK}/ok_json.ll`]);
  t.eqI32("the same compile under --json exits 0", json.status, 0);
  t.eqStr("and prints nothing at all on stdout, because there was no diagnostic", trim(json.stdout), "");
  t.contains("while the progress line is still on stderr", json.stderr, "wrote ");
};

/** A refused program under `--json`: one flat object per diagnostic, in source order. */
const checkErrorObjects = (t: Suite, cli: Cli): void => {
  const source = `${WORK}/${FIXTURE_BAD}`;
  const run = cli.plain("bad_json", [source, "--json", "-o", `${WORK}/bad.ll`]);
  if (!t.eqI32("a refused program exits 1", run.status, 1)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32("--json prints one object per diagnostic", toI32(objects.length), 2)) {
    return;
  }
  t.eqBool("and nothing else on stdout", cliStdoutIsObjectsOnly(run.stdout), true);
  const first = objects[0];
  t.eqStr("the object names the file the diagnostic is in", cliField(first, "file"), source);
  t.eqStr("and the line", cliField(first, "line"), "2");
  t.eqBool("and a column that is a position", parseInt(cliField(first, "column")) > 0, true);
  t.eqStr("and the severity a tool filters on", cliField(first, "severity"), "error");
  t.eqBool(`and a stable code (${cliField(first, "code")})`, isDiagnosticCode(cliField(first, "code")), true);
  t.eqBool("and a message", toI32(cliField(first, "message").length) > 0, true);
  // Source order, which is what makes a list of objects readable as a report.
  t.eqStr("the second object is the second diagnostic", cliField(objects[1], "line"), "3");
  t.eqBool("and carries its own code", isDiagnosticCode(cliField(objects[1], "code")), true);
};

/**
 * A warning under `--json`: a diagnostic on a program that is *fine*. `severity`
 * is the whole reason that field exists — a consumer that read the presence of an
 * object as a failure would refuse this program, and the compiler did not.
 */
const checkWarningObjects = (t: Suite, cli: Cli): void => {
  const run = cli.plain("warn_json", [`${WORK}/${FIXTURE_WARN}`, "--json", "-o", `${WORK}/warn.ll`]);
  if (!t.eqI32("a performance warning does not refuse the program", run.status, 0)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32("and is still an object on stdout", toI32(objects.length), 1)) {
    return;
  }
  t.eqStr("whose severity is not `error`", cliField(objects[0], "severity"), "performance");
  t.eqBool("and whose code is a code", isDiagnosticCode(cliField(objects[0], "code")), true);
};

/**
 * The two flags removed before 1.0: each is refused like `--nsw`, exit 2 and
 * nothing on stdout, and the refusal names the `nish:unsafe` calls that say
 * the same thing in the source, where it is visible and scoped.
 */
const checkRemovedFlags = (t: Suite, cli: Cli): void => {
  const source = `${WORK}/${FIXTURE_OK}`;
  const unchecked = cli.plain("unchecked_flag", [source, "--unchecked-indexing", "-o", `${WORK}/unchecked.ll`]);
  t.eqI32("`--unchecked-indexing` exits 2", unchecked.status, 2);
  t.contains("and says it is gone", unchecked.stderr, "`--unchecked-indexing` is gone");
  t.contains("and names the calls that replace it", unchecked.stderr, "`uncheckedGet` or `uncheckedSet` from `nish:unsafe`");
  t.eqStr("and says nothing on stdout", trim(unchecked.stdout), "");
  const wrapping = cli.plain("wrapping_flag", [source, "--wrapping", "-o", `${WORK}/wrapping.ll`]);
  t.eqI32("`--wrapping` exits 2", wrapping.status, 2);
  t.contains("and says it is gone", wrapping.stderr, "`--wrapping` is gone");
  t.contains(
    "and names the calls that replace it",
    wrapping.stderr,
    "`wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe`"
  );
  t.eqStr("and says nothing on stdout", trim(wrapping.stdout), "");
};

/**
 * The machine-applicable fix: `fix` on the object, after `message`, with the
 * exact span of the token it replaces — and no `fix` key at all, rather than an
 * empty one, on a diagnostic no fix is safe for. Then `--fix` itself: it rewrites
 * a copy of the file, answers like a clean compile, and refuses `-o`.
 */
const checkFixField = (t: Suite, cli: Cli): void => {
  const loose = cli.plain("fix_json", [`${WORK}/${FIXTURE_FIX}`, "--json", "-o", `${WORK}/fix.ll`]);
  t.eqI32("a loose equality is refused with exit 1", loose.status, 1);
  const objects = cliObjectLines(loose.stdout);
  if (t.eqI32("as one object", toI32(objects.length), 1)) {
    t.eqStr(
      "which carries `fix`: the span of `==` alone, replaced by `===`",
      cliField(objects[0], "fix"),
      '[{"line":2,"column":12,"endLine":2,"endColumn":14,"text":"==="}]'
    );
    t.eqBool("and `fix` is the last key, after `message`", objects[0].endsWith("]}"), true);
  }

  const thrown = cli.plain("nofix_json", [`${WORK}/${FIXTURE_NOFIX}`, "--json", "-o", `${WORK}/nofix.ll`]);
  const thrownObjects = cliObjectLines(thrown.stdout);
  if (t.eqI32("a `throw` is one object", toI32(thrownObjects.length), 1)) {
    t.eqStr("with no `fix` key, rather than an empty one", cliField(thrownObjects[0], "fix"), "<absent>");
  }

  const copy = `${WORK}/fix_copy.ts`;
  put(copy, readOrEmpty(`${WORK}/${FIXTURE_FIX}`));
  const fixed = cli.plain("fix_apply", ["--fix", "--json", copy]);
  t.eqI32("--fix exits 0 once every diagnostic is fixed", fixed.status, 0);
  t.eqStr("and prints no object, because none is left", trim(fixed.stdout), "");
  t.contains("and rewrote the file", readOrEmpty(copy), "return a === b;");

  const withOutput = cli.plain("fix_output", ["--fix", copy, "-o", `${WORK}/fix_copy.ll`]);
  t.eqI32("--fix with -o is a usage error, exit 2", withOutput.status, 2);
  t.eqBool("and is refused as a compile", withOutput.stderr.startsWith("compile: "), true);

  // `--fix` emits and links nothing, and what `--target` changes belongs to the
  // compile that follows the fix, so it is refused like a product rather than
  // dropped, whichever of the two comes first (#433).
  const unfixed = `${WORK}/fix_target.ts`;
  put(unfixed, readOrEmpty(`${WORK}/${FIXTURE_FIX}`));
  const withTarget = cli.plain("fix_target", [unfixed, "--fix", "--target", "wasm32-wasi"]);
  t.eqI32("--fix with --target is a usage error, exit 2", withTarget.status, 2);
  t.eqBool(
    "refused as a compile, naming --target",
    withTarget.stderr.startsWith("compile: `--target` cannot be used with --fix"),
    true
  );
  t.contains("and leaves the file unfixed", readOrEmpty(unfixed), "return a == b;");
  const targetFirst = cli.plain("fix_target_first", ["--target", "x86_64-unknown-linux-gnu", "--fix", unfixed]);
  t.eqI32("--target before --fix is refused too, exit 2", targetFirst.status, 2);
  t.eqBool(
    "naming --target",
    targetFirst.stderr.startsWith("compile: `--target` cannot be used with --fix"),
    true
  );
  t.contains("and the file is still unfixed", readOrEmpty(unfixed), "return a == b;");
  // The other flags that shape what a compile emits or links are refused the
  // same way, each by name.
  for (const flag of ["-g", "--threads", "--runtime-decls", "--plain"]) {
    const refused = cli.plain(`fix${flag}`, ["--fix", flag, unfixed]);
    t.eqI32(`--fix with ${flag} is a usage error, exit 2`, refused.status, 2);
    t.eqBool(`naming ${flag}`, refused.stderr.startsWith(`compile: \`${flag}\` cannot be used with --fix`), true);
    t.contains(`and the file is unfixed after ${flag}`, readOrEmpty(unfixed), "return a == b;");
  }
  // A flag the check reads still runs with `--fix`: `--no-stack-alloc` steers
  // the escape analysis behind the arena diagnostics `--fix` reports.
  const accepted = `${WORK}/fix_stack.ts`;
  put(accepted, readOrEmpty(`${WORK}/${FIXTURE_FIX}`));
  const withStack = cli.plain("fix_no_stack_alloc", ["--fix", "--no-stack-alloc", accepted]);
  t.eqI32("--fix with --no-stack-alloc is accepted, exit 0", withStack.status, 0);
  t.contains("and fixes the file", readOrEmpty(accepted), "return a === b;");

  // Under `run` the refusal is `run`'s, in its words, whichever flag it names.
  const underRun = cli.plain("fix_run", ["run", "--fix", copy]);
  t.eqI32("`nish run --fix` is a usage error, exit 2", underRun.status, 2);
  t.eqBool("refused as a run, naming --fix", underRun.stderr.startsWith("run: `--fix` cannot be used"), true);
  const underRunOutput = cli.plain("fix_run_output", ["run", "--fix", "-o", `${WORK}/fix_copy.ll`, copy]);
  t.eqI32("`nish run --fix -o` is a usage error, exit 2", underRunOutput.status, 2);
  t.eqBool("refused as a run too, not as a compile", underRunOutput.stderr.startsWith("run: "), true);
};

/**
 * The WP33 portability warning, which is off unless asked for: under
 * `--warn-portability --json` it is one more object, after the performance
 * warning, with a `severity` of its own — and the program still compiles.
 */
const checkPortabilityObjects = (t: Suite, cli: Cli): void => {
  const quiet = cli.plain("port_off", [`${WORK}/${FIXTURE_WARN}`, "--json", "-o", `${WORK}/port-off.ll`]);
  t.eqI32("without --warn-portability there is no portability object", toI32(cliObjectLines(quiet.stdout).length), 1);
  const run = cli.plain("port_json", [
    `${WORK}/${FIXTURE_WARN}`,
    "--warn-portability",
    "--json",
    "-o",
    `${WORK}/port.ll`,
  ]);
  if (!t.eqI32("a portability warning does not refuse the program", run.status, 0)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32("and is an object on stdout after the performance one", toI32(objects.length), 2)) {
    return;
  }
  t.eqStr("whose severity is `portability`", cliField(objects[1], "severity"), "portability");
  t.eqStr("and whose code is the zero-fill row's", cliField(objects[1], "code"), "NL8005");
};

/**
 * WP35, the capability report: the one surface this file pins byte for byte,
 * because its stability is the promise (docs/wp35-capabilities.md §5). A tool
 * diffs it in CI, so the key order, the sorted arrays, the relative paths and
 * the trailing newline are the contract and not its wording. The golden is the
 * corpus case's own, `tests/cases/caps_generic.caps.json`, compiled here from
 * the same path, and the paths in it are relative to the entry's directory, so
 * where this file sits does not move a byte.
 *
 * The summary line `--capabilities` prints is pinned exactly too, on stderr
 * with stdout untouched, in a compile and before a `nish run` starts the
 * program; the run is one counted skip without env(1) or a C compiler.
 */
const checkCapabilities = (t: Suite, cli: Cli, env: boolean): void => {
  const source = "tests/cases/caps_generic.ts";
  const report = `${WORK}/caps.json`;
  const noFile = cli.plain("caps_no_file", [source, "--emit-capabilities"]);
  t.eqI32("--emit-capabilities with no file is a usage error, exit 2", noFile.status, 2);
  t.contains("and names the flag", noFile.stderr, "--emit-capabilities needs a file");
  t.eqStr("and says nothing on stdout", trim(noFile.stdout), "");

  removeTree(report);
  const run = cli.plain("caps_report", [source, "-o", `${WORK}/caps.ll`, "--emit-capabilities", report]);
  if (!t.eqI32("--emit-capabilities exits 0", run.status, 0)) {
    return;
  }
  t.eqStr("and leaves stdout empty", trim(run.stdout), "");
  t.contains("and says on stderr where it wrote the report", run.stderr, `wrote ${report}`);
  const got = readOrEmpty(report);
  const want = readOrEmpty("tests/cases/caps_generic.caps.json");
  t.eqLines("the report is the golden, line for line", splitLines(got), splitLines(want));
  t.eqBool("and byte for byte, the trailing newline included", got === want && got.endsWith("}\n"), true);
  t.eqStr("its version is 1", jsonFieldOr(got, "version"), "1");
  t.eqStr("its entry is named from its own directory", jsonFieldOr(got, "entry"), "caps_generic.ts");

  // `--cpu` adds one key after `entry` and moves nothing else; a baseline
  // report, the golden above, has none (docs/LANGUAGE.md, "The CPU level").
  // The level is x86-64's, so another host refuses the flag before a report.
  if (process.arch === "x64") {
    const leveled = `${WORK}/caps-cpu.json`;
    removeTree(leveled);
    const atLevel = cli.plain("caps_cpu", [source, "-o", `${WORK}/caps.ll`, "--cpu", "x86-64-v3", "--emit-capabilities", leveled]);
    t.eqI32("--emit-capabilities with --cpu x86-64-v3 exits 0", atLevel.status, 0);
    const entryLine = '  "entry": "caps_generic.ts",\n';
    const cut: i32 = toI32(want.indexOf(entryLine)) + entryLine.length;
    t.eqStr(
      "and the report is the golden with a `cpu` key after `entry`",
      readOrEmpty(leveled),
      `${want.substring(0, cut)}  "cpu": "x86-64-v3",\n${want.substring(cut)}`
    );
  } else {
    t.skip("--emit-capabilities with --cpu x86-64-v3", "the level is x86-64's, and this host is not");
  }
  // `simd128` is wasm32's, so every host takes it for a WASI build.
  const wasiReport = `${WORK}/caps-simd128.json`;
  removeTree(wasiReport);
  const atSimd = cli.plain("caps_simd128", [
    source, "-o", `${WORK}/caps.ll`, "--profile", "wasi", "--cpu", "simd128", "--emit-capabilities", wasiReport,
  ]);
  t.eqI32("--emit-capabilities with --cpu simd128 --profile wasi exits 0", atSimd.status, 0);
  t.contains(
    "and the report names the level after `entry`",
    readOrEmpty(wasiReport),
    '  "entry": "caps_generic.ts",\n  "cpu": "simd128",\n'
  );

  const pure = cli.plain("caps_line_pure", ["tests/cases/caps_pure.ts", "-o", `${WORK}/caps.ll`, "--capabilities"]);
  t.eqStr(
    "--capabilities prints `none (deterministic)` for a program that reaches nothing",
    firstLine(pure.stderr),
    "capabilities: none (deterministic)"
  );
  t.eqStr("and nothing on stdout", trim(pure.stdout), "");
  const loud = cli.plain("caps_line_loud", [source, "-o", `${WORK}/caps.ll`, "--capabilities"]);
  t.eqStr(
    "--capabilities names the program's set, in the fixed order",
    firstLine(loud.stderr),
    "capabilities: fs.read (not deterministic)"
  );

  if (!env) {
    t.skip("nish run --capabilities", "needs env(1) to set XDG_CACHE_HOME, and the probe did not find one");
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("nish run --capabilities", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const ran = cli.run("caps_run", [`XDG_CACHE_HOME=${abs}/caps-cache`], ["run", "--capabilities", "tests/cases/caps_pure.ts"]);
  if (ran.status === 3 && contains(ran.stderr, "no usable C compiler")) {
    t.skip("nish run --capabilities", "no C compiler, so nothing can be linked");
    return;
  }
  t.eqI32("nish run --capabilities runs the program, and answers its status", ran.status, 0);
  t.eqStr("and prints exactly the one line on stderr", ran.stderr, "capabilities: none (deterministic)\n");
  t.eqStr("and leaves the program's stdout alone", ran.stdout, "true\n6\n3.5\n");
};

/**
 * WP36, the capability policy (docs/wp36-capability-policy.md): each way a
 * `--allow` or `--deny` line can be refused is a usage error, exit 2, said on
 * stderr with nothing on stdout; a program inside the policy compiles to the
 * IR it compiles to without one; a program outside it is refused, band 1, with
 * one `--json` object whose code is the rule's (NL2459), and `nish run`
 * refuses it before it runs.
 */
const checkCapabilityPolicy = (t: Suite, cli: Cli, env: boolean): void => {
  const source = "tests/cases/caps_generic.ts";
  const usage: string[] = [
    "--allow",
    "fs.reads",
    "names no capability",
    "--allow",
    "unsafe",
    "`--allow unsafe` is refused",
    "--allow",
    "fs.read=/tmp",
    "scopes a capability to a directory",
    "--deny",
    "net,,exit",
    "names no capability",
  ];
  let k = 0;
  while (k + 2 < usage.length) {
    const flag = usage[k];
    const value = usage[k + 1];
    const words = usage[k + 2];
    const refused = cli.plain("policy_usage", [source, flag, value]);
    t.eqI32(`\`${flag} ${value}\` is a usage error, exit 2`, refused.status, 2);
    t.contains("and says why on stderr", refused.stderr, words);
    t.eqStr("and nothing on stdout", trim(refused.stdout), "");
    k = k + 3;
  }
  const both = cli.plain("policy_both", [source, "--allow", "net,fs.read", "--deny", "net"]);
  t.eqI32("a capability both allowed and denied is a usage error, exit 2", both.status, 2);
  t.contains("and names the capability", both.stderr, "`net` is both allowed and denied");
  const noValue = cli.plain("policy_no_value", [source, "--deny"]);
  t.eqI32("--deny with no list exits 2", noValue.status, 2);
  const ast = cli.plain("policy_ast", [source, "--deny", "net", "--emit-ast"]);
  t.eqI32("--deny with --emit-ast exits 2", ast.status, 2);
  const fix = cli.plain("policy_fix", [source, "--allow", "fs.read", "--fix"]);
  t.eqI32("--allow with --fix exits 2", fix.status, 2);
  // WP40: the lockfile flag is refused beside `--fix` as the policy flags are,
  // and a dependency reaching what its lockfile row does not record is NL2577.
  const lockFix = cli.plain("lock_fix", [source, "--update-capability-lock", "--fix"]);
  t.eqI32("--update-capability-lock with --fix exits 2", lockFix.status, 2);
  const grown = cli.plain("lock_growth", ["tests/link/caps_lock_growth/main.ts", "--json", "-o", `${WORK}/lock_growth/`]);
  if (t.eqI32("a dependency that outgrows its lockfile row exits 1", grown.status, 1)) {
    const objects = cliObjectLines(grown.stdout);
    if (t.eqI32("with one object under --json", toI32(objects.length), 1)) {
      t.eqStr("whose code is the lockfile's", cliField(objects[0], "code"), "NL2577");
      t.contains("and whose message names the capability", cliField(objects[0], "message"), "reaches `net`");
    }
  }

  const plainIr = `${WORK}/policy_plain.ll`;
  const grantedIr = `${WORK}/policy_granted.ll`;
  cli.plain("policy_plain", [source, "-o", plainIr]);
  const granted = cli.plain("policy_granted", [source, "-o", grantedIr, "--allow", "fs.read", "--deny", "net"]);
  if (t.eqI32("a program inside its policy compiles, exit 0", granted.status, 0)) {
    t.eqStr("to the IR a compile with no policy writes", readOrEmpty(grantedIr), readOrEmpty(plainIr));
  }
  const denied = cli.plain("policy_denied", [source, "--deny", "fs.read", "--json", "-o", `${WORK}/policy_denied.ll`]);
  if (t.eqI32("a program that reaches a denied capability exits 1", denied.status, 1)) {
    const objects = cliObjectLines(denied.stdout);
    if (t.eqI32("with one object under --json", toI32(objects.length), 1)) {
      t.eqStr("whose code is the policy's", cliField(objects[0], "code"), "NL2459");
      t.contains("and whose message names the capability", cliField(objects[0], "message"), "reaches `fs.read`");
    }
  }

  // An open build is judged on every function a host can call, in every
  // module: here a second root's export, behind a header, with no `main`.
  put(`${WORK}/policy_entry.ts`, "export const answer = (): i32 => 42;\n");
  put(`${WORK}/policy_lib.ts`, "export const stamp = (): f64 => Date.now();\n");
  const library = cli.plain("policy_library", [
    `${WORK}/policy_entry.ts`,
    `${WORK}/policy_lib.ts`,
    "--emit-header",
    `${WORK}/policy.h`,
    "-o",
    `${WORK}/policy_library/`,
    "--deny",
    "clock",
    "--json",
  ]);
  if (t.eqI32("a header build is refused for a second module's export, exit 1", library.status, 1)) {
    const objects = cliObjectLines(library.stdout);
    if (t.eqI32("with one object under --json", toI32(objects.length), 1)) {
      t.contains("naming the export", cliField(objects[0], "message"), "`stamp` reaches `clock`");
    }
  }
  // One object per refused capability, in source order like every diagnostic.
  put(
    `${WORK}/policy_two.ts`,
    [
      "export const main = (): i32 => {",
      '  const home = getenv("HOME");',
      "  return Date.now() > 0 && home !== null ? 0 : 1;",
      "};",
      "",
    ].join("\n")
  );
  const two = cli.plain("policy_two", [`${WORK}/policy_two.ts`, "--deny", "clock,env", "--json", "-o", `${WORK}/policy_two/`]);
  if (t.eqI32("a program reaching two denied capabilities exits 1", two.status, 1)) {
    const objects = cliObjectLines(two.stdout);
    if (t.eqI32("with one object per capability under --json", toI32(objects.length), 2)) {
      t.contains("the first is the earlier call, `env`", cliField(objects[0], "message"), "reaches `env`");
      t.contains("the second the later, `clock`", cliField(objects[1], "message"), "reaches `clock`");
      t.eqStr("both with the policy's code", `${cliField(objects[0], "code")} ${cliField(objects[1], "code")}`, "NL2459 NL2459");
    }
  }

  if (!env) {
    t.skip("nish run --deny", "needs env(1) to set XDG_CACHE_HOME, and the probe did not find one");
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("nish run --deny", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const cache = `XDG_CACHE_HOME=${abs}/policy-cache`;
  const refusedRun = cli.run("policy_run_denied", [cache], ["run", "--deny", "fs.read", source]);
  t.eqI32("nish run refuses a program outside its policy, exit 1", refusedRun.status, 1);
  t.eqStr("before the program runs", refusedRun.stdout, "");
  const ran = cli.run("policy_run", [cache], ["run", "--deny", "net", "tests/cases/caps_pure.ts"]);
  if (ran.status === 3 && contains(ran.stderr, "no usable C compiler")) {
    t.skip("nish run --deny", "no C compiler, so nothing can be linked");
    return;
  }
  t.eqI32("nish run --deny runs a program inside its policy", ran.status, 0);
  t.eqStr("and leaves the program's stdout alone", ran.stdout, "true\n6\n3.5\n");
};

/**
 * WP37, `--sandbox` (docs/wp37-os-sandbox.md §2): a mode other than the two is
 * a usage error, and so is the flag on a line that writes no program to
 * confine; the directory scopes it accepts are `checkSandboxScopes`'s. What
 * the flag emits and what the binary does are checked in `tests/run.js`'s
 * `sandbox` section.
 */
const checkSandboxUsage = (t: Suite, cli: Cli): void => {
  const source = "tests/cases/sandbox_hello.ts";
  const usage: string[] = [
    "--sandbox=best_effort",
    "unknown sandbox mode `best_effort`; write `--sandbox` or `--sandbox=best-effort`",
    "--emit-ast",
    "`--sandbox` cannot be used with --emit-ast, which writes no program to confine",
    "--emit-checked",
    "`--sandbox` cannot be used with --emit-checked, which writes no program to confine",
    "--fix",
    "`--sandbox` cannot be used with --fix",
  ];
  let k = 0;
  while (k + 1 < usage.length) {
    const flag = usage[k];
    const refused = cli.plain("sandbox_usage", [source, "--sandbox", flag]);
    t.eqI32(`\`--sandbox ${flag}\` is a usage error, exit 2`, refused.status, 2);
    t.contains("and says why on stderr", refused.stderr, usage[k + 1]);
    t.eqStr("and nothing on stdout", trim(refused.stdout), "");
    k = k + 2;
  }
  const napi = cli.plain("sandbox_napi", [source, "--sandbox", "--emit-napi", `${WORK}/sandbox_napi.c`]);
  t.eqI32("`--sandbox --emit-napi` is a usage error, exit 2", napi.status, 2);
  t.contains("and says an addon has no `main`", napi.stderr, "`--sandbox` cannot be used with --emit-napi: an addon has no `main`");
  const napiAsync = cli.plain("sandbox_napi_async", [source, "--sandbox", "--emit-napi-async", `${WORK}/sandbox_napi_async.c`]);
  t.eqI32("`--sandbox --emit-napi-async` is a usage error, exit 2", napiAsync.status, 2);
  t.contains(
    "and says an addon has no `main`",
    napiAsync.stderr,
    "`--sandbox` cannot be used with --emit-napi-async: an addon has no `main`"
  );
  const emitTs = cli.plain("sandbox_emit_ts", [source, "--sandbox", "--emit-ts", `${WORK}/sandbox_emit_ts`]);
  t.eqI32("`--sandbox --emit-ts` is a usage error, exit 2", emitTs.status, 2);
  t.contains("and says TypeScript has no program to confine", emitTs.stderr, "`--sandbox` cannot be used with --emit-ts, which writes no program to confine");
  // Two modes are refused rather than the last winning, whichever comes first.
  const both = cli.plain("sandbox_both", [source, "--sandbox", "--sandbox=best-effort", "-o", `${WORK}/sandbox_both.ll`]);
  t.eqI32("`--sandbox --sandbox=best-effort` is a usage error, exit 2", both.status, 2);
  t.contains("and says to write one", both.stderr, "`--sandbox` and `--sandbox=best-effort` cannot both be given; write one");
  const bothReversed = cli.plain("sandbox_both_reversed", [source, "--sandbox=best-effort", "--sandbox", "-o", `${WORK}/sandbox_both.ll`]);
  t.eqI32("and in the other order, exit 2", bothReversed.status, 2);
  t.eqBool("and writes no IR", readFileSync(`${WORK}/sandbox_both.ll`).isErr(), true);
  const same = cli.plain("sandbox_twice", [source, "--sandbox", "--sandbox", "-o", `${WORK}/sandbox_twice.ll`]);
  t.eqI32("the same mode twice is one mode, exit 0", same.status, 0);
  const fixBestEffort = cli.plain("sandbox_fix_best_effort", [source, "--sandbox=best-effort", "--fix"]);
  t.eqI32("`--sandbox=best-effort --fix` is a usage error, exit 2", fixBestEffort.status, 2);
  t.contains("and quotes the flag as given", fixBestEffort.stderr, "`--sandbox=best-effort` cannot be used with --fix");
  put(`${WORK}/sandbox_no_main.ts`, "export const answer = (): i32 => 42;\n");
  const noMain = cli.plain("sandbox_no_main", [`${WORK}/sandbox_no_main.ts`, "--sandbox", "-o", `${WORK}/sandbox_no_main.ll`]);
  t.eqI32("`--sandbox` on an entry with no `main` is a usage error, exit 2", noMain.status, 2);
  t.contains("and says there is no `main` to confine from", noMain.stderr, "confines a program from its `main`");
  checkSandboxScopes(t, cli, source);
};

/**
 * WP37 stage 2: `--allow fs.read=<dir>` and `--allow fs.write=<dir>` are
 * accepted beside `--sandbox`, wherever it stands on the command line, and the
 * runtime enforces them. Without it the refusal is the one it always was; any
 * other scope, and a directory that does not exist, is still a usage error.
 */
const checkSandboxScopes = (t: Suite, cli: Cli, source: string): void => {
  const dirResolved = realpathSync(WORK);
  if (dirResolved.isErr()) {
    t.fail("sandbox scopes", `cannot resolve ${WORK}`);
    return;
  }
  const dir: string = dirResolved.value;
  const out = `${WORK}/sandbox_scope.ll`;
  const scoped = cli.plain("sandbox_scope", [source, "--allow", `fs.read=${dir},fs.write=${dir}`, "--sandbox", "-o", out]);
  t.eqI32("a directory scope beside `--sandbox` is accepted, exit 0", scoped.status, 0);
  const plain = cli.plain("sandbox_scope_plain", [source, "--allow", `fs.read=${dir}`]);
  t.eqI32("without `--sandbox` it is a usage error, exit 2", plain.status, 2);
  t.contains(
    "with the refusal it always had, word for word",
    plain.stderr,
    `\`--allow fs.read=${dir}\` scopes a capability to a directory, which the compiler cannot prove and nothing enforces: grant \`fs.read\` whole, or leave it out`
  );
  const refusals: string[] = [
    "--deny",
    `fs.read=${dir}`,
    `\`--deny fs.read=${dir}\` scopes a capability to a directory, which \`--sandbox\` does only for \`--allow fs.read\` and \`--allow fs.write\`: grant \`fs.read\` whole, or leave it out`,
    "--allow",
    `net=${dir}`,
    `\`--allow net=${dir}\` scopes a capability to a directory, which \`--sandbox\` does only for \`--allow fs.read\` and \`--allow fs.write\`: grant \`net\` whole, or leave it out`,
    "--allow",
    `fs.write=${dir}/no-such-dir`,
    `\`--allow fs.write=${dir}/no-such-dir\` names no directory; a scope is a directory that exists when the program is built`,
    "--allow",
    `fs.read=${source}`,
    `\`--allow fs.read=${source}\` names no directory; a scope is a directory that exists when the program is built`,
  ];
  let k = 0;
  while (k + 2 < refusals.length) {
    const refused = cli.plain("sandbox_scope_refused", [source, "--sandbox", refusals[k], refusals[k + 1], "-o", out]);
    t.eqI32(`\`--sandbox ${refusals[k]} ${refusals[k + 1]}\` is a usage error, exit 2`, refused.status, 2);
    t.contains("and says why on stderr", refused.stderr, refusals[k + 2]);
    k = k + 3;
  }
};

/** The first line of a captured stream, without its newline. */
const firstLine = (text: string): string => {
  const lines = splitLines(text);
  return lines.length > 0 ? lines[0] : "";
};

/** A top-level field of a JSON object, as written, or `""` when it is missing. */
const jsonFieldOr = (object: string, name: string): string => {
  const value = jsonField(object, name);
  return value === null ? "" : value;
};

/**
 * The two dump flags, which are the other two rows of the table in `AGENTS.md`:
 * the tree the parser built and the side tables the checker recorded.
 *
 * Their *content* is pinned by the goldens (`tests/cases/dump_ast.stdout`,
 * `tests/self/dump-ast.golden`), so what is asked here is the contract: the dump is on stdout, the exit code is
 * 0, and no IR is written, because a dump is a question about a program and not a
 * request to compile it.
 */
const checkDumps = (t: Suite, cli: Cli): void => {
  const source = `${WORK}/${FIXTURE_OK}`;
  const irPath = `${WORK}/dump.ll`;
  // An `.ll` left by an earlier run would make "no IR is written" unfalsifiable,
  // and there is no builtin that removes a file (`docs/LANGUAGE.md`).
  spawnSyncTo(["rm", "-f", irPath], `${WORK}/rm.out`, `${WORK}/rm.err`);

  const ast = cli.plain("emit_ast", [source, "--emit-ast", "-o", irPath]);
  t.eqI32("--emit-ast exits 0", ast.status, 0);
  t.eqBool("and prints the tree on stdout", toI32(trim(ast.stdout).length) > 0, true);
  t.eqBool("and writes no IR", readFileSync(irPath).isErr(), true);

  const checked = cli.plain("emit_checked", [source, "--emit-checked", "-o", irPath]);
  t.eqI32("--emit-checked exits 0", checked.status, 0);
  t.contains("and names the module it dumped", checked.stdout, FIXTURE_OK);
  t.eqBool("and writes no IR either", readFileSync(irPath).isErr(), true);
};

/**
 * `--emit-panics <file.json>`: the panic sites, written beside the IR with the
 * same `wrote` line on stderr, stdout untouched, and not one byte of the IR
 * changed by asking. What the file says about each kind is the goldens'
 * (`tests/cases/panics_*.panics`); what is asked here is the shape a reader
 * keys on, and the usage error a missing path is.
 */
const checkPanicSites = (t: Suite, cli: Cli): void => {
  const source = `${WORK}/${FIXTURE_OK}`;
  const irPath = `${WORK}/panics.ll`;
  const listPath = `${WORK}/panics.json`;
  const run = cli.plain("emit_panics", [source, "-o", irPath, "--emit-panics", listPath]);
  if (!t.eqI32("--emit-panics exits 0", run.status, 0)) {
    return;
  }
  t.eqStr("and leaves stdout empty", trim(run.stdout), "");
  t.contains("and says on stderr where it wrote the sites", run.stderr, listPath);
  const list = readOrEmpty(listPath);
  t.eqBool('and the file is one `{"functions":[...]}` object', list.startsWith('{"functions":['), true);
  t.contains("which lists the entry's `main` with its sites", list, '"name":"main","symbol":');
  t.eqStr("and the IR is the bytes a compile without it writes", readOrEmpty(irPath), readOrEmpty(`${WORK}/ok.ll`));

  const noValue = cli.plain("emit_panics_no_value", [source, "--emit-panics"]);
  t.eqI32("--emit-panics with no file exits 2", noValue.status, 2);
};

/**
 * `--deny-panics`: a program with no panic site compiles to the bytes it
 * compiles to without the flag, and one with a site is refused, band 1, with
 * one `--json` object whose code is the rule's (NL2457). With `--emit-ast`,
 * which stops before the sites are known, it is a usage error.
 */
const checkDenyPanics = (t: Suite, cli: Cli): void => {
  const irPath = `${WORK}/deny_ok.ll`;
  const clean = cli.plain("deny_ok", [`${WORK}/${FIXTURE_OK}`, "-o", irPath, "--deny-panics"]);
  if (t.eqI32("--deny-panics on a program with no site exits 0", clean.status, 0)) {
    t.eqStr("and the IR is the bytes a compile without it writes", readOrEmpty(irPath), readOrEmpty(`${WORK}/ok.ll`));
  }
  const refused = cli.plain("deny_site", [`${WORK}/${FIXTURE_DENY}`, "--deny-panics", "--json", "-o", `${WORK}/deny.ll`]);
  if (!t.eqI32("--deny-panics on an unproven index exits 1", refused.status, 1)) {
    return;
  }
  const objects = cliObjectLines(refused.stdout);
  if (!t.eqI32("with one object under --json", toI32(objects.length), 1)) {
    return;
  }
  t.eqStr("whose severity is error", cliField(objects[0], "severity"), "error");
  t.eqStr("and whose code is the no-panic scope's", cliField(objects[0], "code"), "NL2457");
  const ast = cli.plain("deny_ast", [`${WORK}/${FIXTURE_DENY}`, "--deny-panics", "--emit-ast"]);
  t.eqI32("--deny-panics with --emit-ast exits 2", ast.status, 2);
};

/**
 * `--deny-retention`: a program with no retention warning compiles to the bytes
 * it compiles to without the flag, and one with a warning is refused, band 1,
 * with one `--json` error whose code is the rule's (NL2462) and no performance
 * object left to say it twice. With `--emit-ast` it is a usage error.
 */
const checkDenyRetention = (t: Suite, cli: Cli): void => {
  const irPath = `${WORK}/retain_ok.ll`;
  const clean = cli.plain("retain_ok", [`${WORK}/${FIXTURE_OK}`, "-o", irPath, "--deny-retention"]);
  if (t.eqI32("--deny-retention on a program with no retention exits 0", clean.status, 0)) {
    t.eqStr("and the IR is the bytes a compile without it writes", readOrEmpty(irPath), readOrEmpty(`${WORK}/ok.ll`));
  }
  const refused = cli.plain("retain_site", [
    `${WORK}/${FIXTURE_RETAIN}`,
    "--deny-retention",
    "--json",
    "-o",
    `${WORK}/retain.ll`,
  ]);
  if (!t.eqI32("--deny-retention on a dropped allocation exits 1", refused.status, 1)) {
    return;
  }
  const objects = cliObjectLines(refused.stdout);
  if (!t.eqI32("with one object under --json", toI32(objects.length), 1)) {
    return;
  }
  t.eqStr("whose severity is error", cliField(objects[0], "severity"), "error");
  t.eqStr("and whose code is the retention rule's", cliField(objects[0], "code"), "NL2462");
  const ast = cli.plain("retain_ast", [`${WORK}/${FIXTURE_RETAIN}`, "--deny-retention", "--emit-ast"]);
  t.eqI32("--deny-retention with --emit-ast exits 2", ast.status, 2);
};

/**
 * `--emit-arena`: the arena placement report is one `{"functions":[...]}`
 * object in the named file, the progress line on stderr and nothing on
 * stdout, and the IR beside it is the bytes a compile without it writes.
 */
const checkArenaReport = (t: Suite, cli: Cli): void => {
  const file = `${WORK}/arena.json`;
  const irPath = `${WORK}/arena.ll`;
  const run = cli.plain("arena", [`${WORK}/${FIXTURE_OK}`, "-o", irPath, "--emit-arena", file]);
  if (!t.eqI32("--emit-arena exits 0", run.status, 0)) {
    return;
  }
  t.eqStr("and leaves stdout empty", run.stdout, "");
  t.contains("and says on stderr where it wrote the placements", run.stderr, `wrote ${file}`);
  const text = readOrEmpty(file);
  t.ok('and the file is one `{"functions":[...]}` object', text.startsWith('{"functions":[') && text.endsWith("]}\n"));
  t.eqStr("and the IR is the bytes a compile without it writes", readOrEmpty(irPath), readOrEmpty(`${WORK}/ok.ll`));
  const bare = cli.plain("arena_bare", [`${WORK}/${FIXTURE_OK}`, "--emit-arena"]);
  t.eqI32("--emit-arena with no file exits 2", bare.status, 2);
};

/** An input that cannot be read: band 1, and an object under `--json` like any other failure. */
const checkMissingInput = (t: Suite, cli: Cli): void => {
  const run = cli.plain("missing", ["does-not-exist.ts"]);
  t.eqI32("an unreadable input exits 1", run.status, 1);
  // The file and not the errno: stage0 passes Node's `ENOENT ...` through and
  // stage1 says `cannot open <file>`, and what a reader needs from either is the
  // name of the file that is not there.
  t.contains("and names the file it could not read", run.stderr, "does-not-exist.ts");
  t.eqBool("and is not reported as a compiler bug", contains(run.stderr, "internal compiler error"), false);

  const json = cli.plain("missing_json", ["does-not-exist.ts", "--json"]);
  t.eqI32("the same under --json exits 1", json.status, 1);
  const objects = cliObjectLines(json.stdout);
  if (!t.eqI32("and is an object on stdout, not only a line on stderr", toI32(objects.length), 1)) {
    return;
  }
  t.eqBool("with a code of its own", isDiagnosticCode(cliField(objects[0], "code")), true);
  t.contains("and the file in its message", cliField(objects[0], "message"), "does-not-exist.ts");
};

/**
 * Band 3, the toolchain: `--link` with a `CC` that is not there.
 *
 * It is the failure mode a user hits on a fresh machine, and the one where the
 * difference between "your program is wrong" and "this box has no C compiler"
 * matters most — so it has a band, a code and, under `--json`, an object.
 */
const checkToolchain = (t: Suite, cli: Cli, env: boolean): void => {
  if (!env) {
    t.skip("--link with no C compiler", "needs env(1) to set CC, and the probe did not find one");
    return;
  }
  const run = cli.run(
    "cc_json",
    ["CC=/nonexistent-cc"],
    [`${WORK}/${FIXTURE_OK}`, "--json", "--link", `${WORK}/nolink`]
  );
  if (!t.eqI32("--link with no usable C compiler exits 3", run.status, 3)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32("and prints one object", toI32(objects.length), 1)) {
    return;
  }
  t.eqStr("whose code is the toolchain code", cliField(objects[0], "code"), "NL0002");
  // The message is each compiler's own — stage0 names the C compiler it could not
  // find, stage1 names the `scripts/build.sh` run that failed — so what is pinned
  // is that there is one, and that stdout is still only objects.
  t.eqBool("and whose message says something", toI32(cliField(objects[0], "message").length) > 0, true);
  t.eqBool("and stdout carries nothing but objects", cliStdoutIsObjectsOnly(run.stdout), true);
};

/**
 * Band 70, the compiler's own bug, reached through the `NISH_SIMULATE_ICE` hook:
 * the report names the input, asks for a bug report, and keeps the stack behind
 * `NISH_DEBUG=1`.
 *
 * Whether the compiler has the hook is probed rather than assumed from what kind
 * of file it is. The first run sets the variable on a program that compiles, so
 * an exit 0 is a compiler with no hook — a counted skip — and any other answer is
 * the hook's, which the checks below then hold to the contract.
 */
const checkInternalError = (t: Suite, cli: Cli, env: boolean): void => {
  if (!env) {
    t.skip(
      "an internal compiler error",
      "needs env(1) to set NISH_SIMULATE_ICE, and the probe did not find one"
    );
    return;
  }
  const source = `${WORK}/${FIXTURE_OK}`;
  const run = cli.run("ice", ["NISH_SIMULATE_ICE=1"], [source, "-o", `${WORK}/ice.ll`]);
  if (run.status === 0) {
    // Not a gap: a compiler without the hook still answers 70 with the same
    // report when it really breaks (`src/support/ice.ts`); it has nothing to provoke one with.
    t.skip(
      "an internal compiler error",
      `${cli.label} has no NISH_SIMULATE_ICE hook: it compiled ${FIXTURE_OK} with the variable set`
    );
    return;
  }
  if (!t.eqI32("an internal compiler error exits 70", run.status, 70)) {
    return;
  }
  t.containsAll("and the report names the input and asks for a bug report", run.stderr, [
    "internal compiler error",
    source,
    "github.com/amritk/nish/issues",
    "NISH_DEBUG=1",
  ]);
  t.eqBool("and prints no stack frame by default", hasStackFrame(run.stderr), false);

  const debug = cli.run(
    "ice_debug",
    ["NISH_SIMULATE_ICE=1", "NISH_DEBUG=1"],
    [source, "-o", `${WORK}/ice.ll`]
  );
  t.eqI32("with NISH_DEBUG=1 it is still 70", debug.status, 70);
  // A native compiler has no exceptions, so there is no stack to print: what
  // the variable owes the reader is the report saying so, rather than a line
  // promising a trace a rerun would not produce (`src/support/ice.ts`).
  t.contains(
    "and the report says there is no stack behind it",
    debug.stderr,
    "there is no stack behind this, so NISH_DEBUG=1 adds nothing"
  );
  t.eqBool("and still prints no stack frame", hasStackFrame(debug.stderr), false);

  const json = cli.run("ice_json", ["NISH_SIMULATE_ICE=1"], [source, "--json", "-o", `${WORK}/ice.ll`]);
  t.eqI32("under --json it is still 70", json.status, 70);
  const objects = cliObjectLines(json.stdout);
  if (!t.eqI32("and the crash is an object too", toI32(objects.length), 1)) {
    return;
  }
  t.eqBool("and stdout carries nothing else", cliStdoutIsObjectsOnly(json.stdout), true);
  t.eqStr("whose code is the internal-error code", cliField(objects[0], "code"), "NL0003");
  t.eqStr("and whose severity is error", cliField(objects[0], "severity"), "error");
  t.contains("and the human report is still on stderr", json.stderr, "This is a bug in nish");
};

/**
 * One refusal at the package boundary (WP21 S3): the `tests/link/` program that
 * provokes it, the flags it is compiled with, and the code it must carry.
 */
const checkPackageCode = (t: Suite, cli: Cli, name: string, flags: string[], code: string): void => {
  const args: string[] = [`tests/link/${name}/main.ts`, "--json", "-o", `${WORK}/${name}/`];
  for (const flag of flags) {
    args.push(flag);
  }
  const run = cli.plain(name, args);
  if (!t.eqI32(`${name}: a package the program cannot use refuses it`, run.status, 1)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32(`${name}: as one object`, toI32(objects.length), 1)) {
    return;
  }
  t.eqStr(`${name}: whose code names the cause`, cliField(objects[0], "code"), code);
  t.eqStr(`${name}: at the importing module`, cliField(objects[0], "file"), `tests/link/${name}/main.ts`);
};

/**
 * Every way a bare import can fail at the package boundary has its own code,
 * which is the promise `docs/wp21-packages.md` §5c and §6 make to a tool that
 * reads `--json`: a script can tell a package built for the other number mode
 * from one that needs a newer compiler, from one with no Nish source at all,
 * from one whose `package.json` is broken, without reading the prose. NL3014
 * is what is left when none of those is the reason.
 */
const checkPackageBoundary = (t: Suite, cli: Cli): void => {
  const none: string[] = [];
  checkPackageCode(t, cli, "package_other_mode", none, "NL3017");
  checkPackageCode(t, cli, "package_other_mode_f64", ["--number-mode", "f64"], "NL3017");
  checkPackageCode(t, cli, "package_engines_floor", none, "NL3018");
  checkPackageCode(t, cli, "package_engines_range", none, "NL3019");
  checkPackageCode(t, cli, "package_no_condition", none, "NL3020");
  checkPackageCode(t, cli, "package_not_nish", none, "NL3020");
  checkPackageCode(t, cli, "package_malformed", none, "NL3021");
  checkPackageCode(t, cli, "package_no_subpath", none, "NL3014");
  checkPackageCode(t, cli, "package_nested_condition", none, "NL3014");
};

/**
 * One whole-program clash (#174, #193): the `tests/link/` program that provokes
 * it, the module the report lands in — the later of the two, since the earlier
 * one is named in the message — and the code it must carry. Until #174 all of
 * these were `NL0000`, which is not a code a tool can key on.
 */
const checkClashCode = (t: Suite, cli: Cli, name: string, file: string, code: string): void => {
  checkClashCodeWith(t, cli, name, file, code, []);
};

/** `checkClashCode` for a program built with `flags` as well. */
const checkClashCodeWith = (t: Suite, cli: Cli, name: string, file: string, code: string, flags: string[]): void => {
  const args = [`tests/link/${name}/main.ts`, "--json", "-o", `${WORK}/${name}/`];
  for (const flag of flags) {
    args.push(flag);
  }
  const run = cli.plain(name, args);
  if (!t.eqI32(`${name}: a symbol two modules define is refused`, run.status, 1)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32(`${name}: as one object`, toI32(objects.length), 1)) {
    return;
  }
  t.eqStr(`${name}: whose code names the clash`, cliField(objects[0], "code"), code);
  t.eqStr(`${name}: at the second definition`, cliField(objects[0], "file"), `tests/link/${name}/${file}`);
};

/**
 * An exported function and a private one are each a symbol the whole program
 * shares, so a second definition is a driver refusal with a code of its own:
 * NL3024 for an exported function and NL3026 for a private one, whose package
 * spellings, NL3025 and NL3027, are pinned by `tests/wordings/`. Two private
 * functions clash only under `--no-strict-exports`: by default each is
 * qualified by its module's path (WP57 S1), so `duplicate_internal` builds, and
 * two whose paths qualify them to one symbol (`module_private_residual`) are
 * NL3026 even so. A class's
 * constructor or method is one too, but two classes that share one share a
 * symbol, and since #193 that is refused first and alone, as NL3028 — one object
 * for one mistake, whether the classes declare a constructor, a method, fields
 * only, or sit inside a package. Private classes of one name keep one symbol only
 * under `--no-strict-exports`: by default each is qualified by its module's path
 * (WP57 S3d), so these programs build or are refused for a value's type, and two
 * whose paths qualify them to one symbol (`class_private_residual`) are NL3028
 * even so. Two generic classes of one package that share a symbol
 * are refused at the template (NL3013) once, even when a signature has made
 * their instantiations, members included, before any body is checked; and a
 * declared class spelled like an instantiation (`Box$i32`) is refused for its
 * `$` (NL2296), whichever of it and `Box<i32>` loads first.
 */
const checkSymbolClashes = (t: Suite, cli: Cli): void => {
  checkClashCodeWith(t, cli, "class_clash_constructor", "lib.ts", "NL3028", ["--no-strict-exports"]);
  checkClashCodeWith(t, cli, "class_clash_method", "lib.ts", "NL3028", ["--no-strict-exports"]);
  checkClashCodeWith(t, cli, "class_clash_fields", "lib.ts", "NL3028", ["--no-strict-exports"]);
  checkClashCodeWith(t, cli, "iface_clash_private", "lib.ts", "NL3028", ["--no-strict-exports"]);
  checkClashCodeWith(t, cli, "class_clash_package", "node_modules/shapes/other.ts", "NL3028", ["--no-strict-exports"]);
  checkClashCode(t, cli, "class_private_residual", "lib_util.ts", "NL3028");
  checkClashCode(t, cli, "duplicate_export", "b.ts", "NL3024");
  checkClashCodeWith(t, cli, "module_private_no_strict", "helper.ts", "NL3026", ["--no-strict-exports"]);
  checkClashCode(t, cli, "module_private_residual", "lib_util.ts", "NL3026");
  checkClashCodeWith(t, cli, "generic_class_clash_signature", "a.ts", "NL3013", ["--no-strict-exports"]);
  checkClashCode(t, cli, "class_dollar_name", "main.ts", "NL2296");
  checkClashCode(t, cli, "class_dollar_name_imported", "lib.ts", "NL2296");
  checkPackageThenNameClash(t, cli, "class_clash_after_package", "a.ts", "b.ts");
  checkPackageThenNameClash(t, cli, "class_clash_package_after_root", "node_modules/pa/index.ts", "node_modules/pa/other.ts");
};

/**
 * Two modules of one package declare a class `Base` after a module of another
 * package did, and `--no-strict-exports` leaves each its bare symbol. The first of the two is refused against the other package
 * (NL3009) and the second against the first (NL3028): two objects, one per
 * mistake, and no third for the constructor the same-package pair shares.
 */
const checkPackageThenNameClash = (t: Suite, cli: Cli, name: string, crossFile: string, sameFile: string): void => {
  const run = cli.plain(name, [`tests/link/${name}/main.ts`, "--no-strict-exports", "--json", "-o", `${WORK}/${name}/`]);
  if (!t.eqI32(`${name}: a class two packages declare is refused`, run.status, 1)) {
    return;
  }
  const objects = cliObjectLines(run.stdout);
  if (!t.eqI32(`${name}: as two objects`, toI32(objects.length), 2)) {
    return;
  }
  t.eqStr(`${name}: first across packages`, cliField(objects[0], "code"), "NL3009");
  t.eqStr(`${name}: at the package's first declaration`, cliField(objects[0], "file"), `tests/link/${name}/${crossFile}`);
  t.eqStr(`${name}: then inside the package`, cliField(objects[1], "code"), "NL3028");
  t.eqStr(`${name}: at the package's second declaration`, cliField(objects[1], "file"), `tests/link/${name}/${sameFile}`);
};

/**
 * `VERSION` without a prerelease or build tag: `0.9.0` for `0.9.0-rc.1`. A
 * floor is written in the numbers alone, so this is the version a floor is
 * compared against.
 */
const versionCore = (version: string): string => {
  let end = version.length;
  const dash = version.indexOf("-");
  if (dash >= 0 && dash < end) {
    end = dash;
  }
  const plus = version.indexOf("+");
  if (plus >= 0 && plus < end) {
    end = plus;
  }
  return version.substring(0, end);
};

/** `core` with its last number one higher: the smallest floor this compiler does not meet. */
const nextPatch = (core: string): string => {
  let dot = -1;
  let at = 0;
  while (at < core.length) {
    if (core.charCodeAt(at) === 46) {
      dot = at;
    }
    at = at + 1;
  }
  return `${core.substring(0, dot + 1)}${toI32(parseInt(core.substring(dot + 1))) + 1}`;
};

/**
 * A program importing one package whose `engines.nish` is `range`, written
 * under `WORK` rather than checked in: the floors at the boundary are derived
 * from the compiler's own version, so they have to move with every release,
 * and a checked-in `>=0.8.0` would stop being the boundary at the next one.
 */
const writeEnginesFixture = (name: string, range: string): string => {
  const dir = `${WORK}/${name}`;
  const pkg = `${dir}/node_modules/pkg_edge`;
  mkdirSync(dir).isOk();
  mkdirSync(`${dir}/node_modules`).isOk();
  mkdirSync(pkg).isOk();
  put(
    `${pkg}/package.json`,
    `{ "name": "pkg_edge", "version": "1.0.0", "engines": { "nish": "${range}" }, "exports": { ".": { "nish": "./index.ts" } } }\n`
  );
  put(`${pkg}/index.ts`, "export const seed = (): i32 => 7;\n");
  put(`${dir}/main.ts`, 'import { seed } from "pkg_edge";\n\nexport const main = (): i32 => seed();\n');
  return `${dir}/main.ts`;
};

/**
 * The `engines.nish` boundary, at this compiler's own version (WP21 S3): a
 * floor equal to it is met and compiles, one patch above it is refused as
 * NL3018, and every refusal names the version that was compared. Both are
 * derived from `VERSION` in `src/driver/branding.ts`, the constant `--version`
 * prints, so they test the boundary after a release as well as before it.
 */
const checkEnginesBoundary = (t: Suite, cli: Cli): void => {
  const core = versionCore(VERSION);
  const equal = writeEnginesFixture("engines_equal", `>=${core}`);
  const met = cli.plain("engines_equal", [equal, "-o", `${WORK}/ir_engines_equal/`]);
  t.eqI32(`a floor of >=${core}, this compiler's own version, is met and compiles`, met.status, 0);

  const above = nextPatch(core);
  const next = writeEnginesFixture("engines_above", `>=${above}`);
  const refused = cli.plain("engines_above", [next, "--json", "-o", `${WORK}/ir_engines_above/`]);
  if (!t.eqI32(`a floor of >=${above}, one patch above this compiler, is refused`, refused.status, 1)) {
    return;
  }
  const objects = cliObjectLines(refused.stdout);
  if (!t.eqI32("as one object", toI32(objects.length), 1)) {
    return;
  }
  t.eqStr("whose code is the floor's", cliField(objects[0], "code"), "NL3018");
  t.contains(
    "and whose message names the floor and this compiler's version",
    cliField(objects[0], "message"),
    `asks for \`>=${above}\` and this is nish ${VERSION}`
  );

  const fixed = cli.plain("engines_floor_text", ["tests/link/package_engines_floor/main.ts", "-o", `${WORK}/ir_engines_floor/`]);
  t.contains(
    "package_engines_floor's refusal ends with this compiler's version",
    fixed.stderr,
    `asks for \`>=999.0.0\` and this is nish ${VERSION}`
  );
};

/**
 * Module and package identity is the real path (#198). One package name at two
 * real directories is refused at the import that reached the second, with a
 * code of its own (NL3029), rather than compiled as two copies that then clash
 * on a symbol. And two modules whose output stems meet — `types.ts` and
 * `far/../types.ts`, with `far` a link elsewhere, are two files — are written
 * to two files: the second takes `types_2.ll` instead of overwriting the first.
 */
const checkIdentity198 = (t: Suite, cli: Cli): void => {
  const twoDirs = "package_two_dirs";
  const run = cli.plain(twoDirs, [`tests/link/${twoDirs}/main.ts`, "--json", "-o", `${WORK}/${twoDirs}/`]);
  if (t.eqI32(`${twoDirs}: one package at two directories is refused`, run.status, 1)) {
    const objects = cliObjectLines(run.stdout);
    if (t.eqI32(`${twoDirs}: as one object`, toI32(objects.length), 1)) {
      t.eqStr(`${twoDirs}: whose code names the cause`, cliField(objects[0], "code"), "NL3029");
      t.eqStr(
        `${twoDirs}: at the import that reached the second copy`,
        cliField(objects[0], "file"),
        `tests/link/${twoDirs}/node_modules/user/index.ts`
      );
    }
  }

  const out = `${WORK}/identity_dotdot`;
  // A `types.ll` left by an earlier run would let one write look like two.
  spawnSyncTo(["rm", "-rf", out], `${WORK}/rm.out`, `${WORK}/rm.err`);
  const fixture = "tests/link/identity_symlink_dotdot";
  const dotdot = cli.plain("identity_dotdot", [`${fixture}/main.ts`, `${fixture}/far/../types.ts`, "-o", `${out}/`]);
  if (!t.eqI32("a link followed by `..` is a second module, and compiles", dotdot.status, 0)) {
    return;
  }
  t.contains("the imported `types.ts` keeps its stem", readOrEmpty(`${out}/types.ll`), "@seven$(");
  t.contains("and the root it shares a stem with is written beside it", readOrEmpty(`${out}/types_2.ll`), "@eleven(");
};

/**
 * `argv` started in `dir` rather than here, through `sh`, since a spawn has no
 * working directory of its own to set. The directory and every argument are
 * positional parameters, so none of them is ever read as shell syntax.
 */
const inDirectory = (dir: string, argv: string[]): string[] => {
  const out: string[] = ["sh", "-c", 'cd "$1" && shift && exec "$@"', "sh", dir];
  for (const arg of argv) {
    out.push(arg);
  }
  return out;
};

/** `rm -rf`, so a check starts from nothing an earlier run left behind. */
const removeTree = (path: string): void => {
  spawnSyncTo(["rm", "-rf", "--", path], `${WORK}/rm.out`, `${WORK}/rm.err`);
};

/** `text` at `path`, made executable: `writeFileSync` creates every file `0644`. */
const writeExecutable = (path: string, text: string): void => {
  put(path, text);
  spawnSyncTo(["chmod", "755", path], `${WORK}/chmod.out`, `${WORK}/chmod.err`);
};

/** The `ls -ld` line for `path`, whose first ten bytes are its type and mode. */
const modeLine = (path: string): string => {
  spawnSyncTo(["ls", "-ld", path], `${WORK}/ls.out`, `${WORK}/ls.err`);
  return readOrEmpty(`${WORK}/ls.out`);
};

/** `bytes` as lowercase hex, two digits a byte. */
const hexOf = (bytes: u8[]): string => {
  const out: string[] = [];
  for (const b of bytes) {
    const v = toI32(b);
    out.push(hexDigitLower(v >> 4));
    out.push(hexDigitLower(v));
  }
  return out.join("");
};

/** A program that says it ran and answers 7, so a run of the wrong binary cannot pass for it. */
const writeRunFixture = (path: string): void => {
  put(
    path,
    ["export const main = (): i32 => {", '  console.log("cli-sec ran");', "  return 7;", "};", ""].join("\n")
  );
};

/**
 * `nish run` keeps its performance advice to itself, since a script prints on
 * every run. The script allocates in a loop, so the advice it does not print
 * is really there.
 */
const checkRunQuiet = (t: Suite, cli: Cli, cache: string): void => {
  const script = `${WORK}/run-quiet.ts`;
  put(
    script,
    [
      "export const main = (): i32 => {",
      "  let total = 0;",
      "  for (let i = 0; i < 4; i++) {",
      "    const row = new Array<i32>(3 + i);",
      "    total = total + row.length;",
      "  }",
      "  return total - 11;",
      "};",
      "",
    ].join("\n")
  );
  const env = [`XDG_CACHE_HOME=${cache}`];
  const human = cli.run("run_quiet", env, ["run", script]);
  t.eqI32("nish run runs the script", human.status, 7);
  t.eqBool(
    "and prints none of the performance advice",
    contains(human.stderr, "allocates a dynamically sized array"),
    false
  );
};

/**
 * `nish run`'s cache, as another user or a stale entry would meet it
 * (docs/security/cli.md). Each check names the finding it pins: CLI-1, a
 * script called `key.ts`, whose binary was overwritten by the entry's key and
 * started as text; CLI-3, a relative `XDG_CACHE_HOME`, which put the cache in
 * whatever directory the run was started in; CLI-4, the cache root, which was
 * left with the umask's mode and so readable by every user. Then the
 * properties the record verifies: an entry whose key is not this run's is
 * relinked rather than started, and a link's paths reach `scripts/build.sh`
 * as arguments rather than as shell text.
 *
 * A run needs a C compiler, so a compiler that cannot link is one counted skip.
 */
const checkRunCache = (t: Suite, cli: Cli, env: boolean): void => {
  if (!env) {
    t.skip("nish run's cache", "needs env(1) to set XDG_CACHE_HOME, and the probe did not find one");
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("nish run's cache", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const cache = `${abs}/sec-cache`;
  removeTree(cache);
  const script = `${WORK}/key.ts`;
  writeRunFixture(script);
  const first = cli.run("sec_key", [`XDG_CACHE_HOME=${cache}`], ["run", script]);
  if (first.status === 3 && contains(first.stderr, "no usable C compiler")) {
    t.skip("nish run's cache", "no C compiler, so nothing can be linked into it");
    return;
  }
  t.eqI32("CLI-1: a script called key.ts runs, and answers its own status", first.status, 7);
  t.contains("CLI-1: and its own output", first.stdout, "cli-sec ran");
  const hit = cli.run("sec_key_hit", [`XDG_CACHE_HOME=${cache}`], ["run", script]);
  t.eqI32("CLI-1: and runs again from the cache", hit.status, 7);
  checkRunQuiet(t, cli, cache);

  t.eqStr(
    "CLI-4: the cache root is private to its owner",
    modeLine(`${cache}/nish/run`).substring(0, 10),
    "drwx------"
  );

  // CLI-10: a cache root that cannot be made is reported as that, not as the
  // chmod that never ran. A regular file where a directory should be makes
  // mkdir fail with ENOTDIR.
  const blocked = `${abs}/sec-blocked`;
  removeTree(blocked);
  put(blocked, "not a directory\n");
  const unmade = cli.run("sec_mkdir", [`XDG_CACHE_HOME=${blocked}`], ["run", script]);
  t.eqI32("CLI-10: a cache root that cannot be made is refused with the toolchain band", unmade.status, 3);
  t.contains("CLI-10: and says it could not be created", unmade.stderr, `run: cannot create ${blocked}/nish/run`);
  t.eqBool("CLI-10: not that chmod failed", contains(unmade.stderr, "chmod 700 failed"), false);

  // An entry whose key is replaced by one that is not this run's, and whose
  // binary by a script that would print PLANTED: a run that trusted the
  // entry's name rather than comparing the key would start it. A cache and a
  // script of its own, so it says nothing about CLI-1.
  const tamperCache = `${abs}/sec-tamper-cache`;
  removeTree(tamperCache);
  const tamper = `${WORK}/sec-tamper.ts`;
  writeRunFixture(tamper);
  cli.run("sec_tamper", [`XDG_CACHE_HOME=${tamperCache}`], ["run", tamper]);
  const listed = readdirSync(`${tamperCache}/nish/run`);
  const none: string[] = [];
  const entries: string[] = listed.unwrapOr(none);
  const path = getenv("PATH");
  if (listed.isOk() && t.eqI32("there is one entry to tamper with", toI32(entries.length), 1)) {
    const entry = `${tamperCache}/nish/run/${entries[0]}`;
    // CLI-8: the entry is named by the SHA-256 of the key it holds, checked
    // against `std/crypto`'s, which is a second implementation of the hash:
    // sixty-four hex digits, where a 64-bit FNV-1a gave sixteen.
    const keyBytes = readBytesSync(`${entry}/key`);
    t.eqStr(
      "CLI-8: the entry is named by the SHA-256 of its key",
      entries[0],
      keyBytes.isErr() ? "(no key)" : hexOf(sha256(keyBytes.value))
    );
    put(`${entry}/key`, "nish 0.0.0\nrun sec-tamper\nnot this run's key\n");
    writeExecutable(`${entry}/sec-tamper`, "#!/bin/sh\necho PLANTED\nexit 0\n");
    const relinked = cli.run("sec_relink", [`XDG_CACHE_HOME=${tamperCache}`], ["run", tamper]);
    t.eqI32("an entry whose key is not this run's is relinked, not started", relinked.status, 7);
    t.eqBool("and the binary it held never ran", contains(relinked.stdout, "PLANTED"), false);

    // CLI-5: a run that dies between moving its binary in and writing its key
    // must not leave the entry's old key beside the new binary. The entry is
    // given a key that is not this run's, standing in for another program
    // whose key hashed to the same name, and `mv` is a stub that does the real
    // move and then kills the compiler that started it.
    if (path !== null) {
      const stubs = `${abs}/sec-stubs`;
      removeTree(stubs);
      mkdirSync(stubs).isOk();
      writeExecutable(`${stubs}/mv`, '#!/bin/sh\n/bin/mv "$@" || exit 1\nkill -9 $PPID\n');
      const otherKey = "nish 0.0.0\nrun sec-tamper\nanother program's key\n";
      put(`${entry}/key`, otherKey);
      cli.run("sec_killed", [`XDG_CACHE_HOME=${tamperCache}`, `PATH=${stubs}:${path}`], ["run", tamper]);
      t.eqBool(
        "CLI-5: a run killed after its binary is moved in leaves no other program's key beside it",
        readOrEmpty(`${entry}/key`) === otherKey,
        false
      );
    }
  }

  const relative = `${WORK}/sec-relative-cache`;
  const home = `${abs}/sec-home`;
  removeTree(relative);
  removeTree(home);
  const ok = `${WORK}/sec-ok.ts`;
  writeRunFixture(ok);
  const viaRelative = cli.run("sec_relative", [`XDG_CACHE_HOME=${relative}`, `HOME=${home}`], ["run", ok]);
  t.eqI32("CLI-3: a run with a relative XDG_CACHE_HOME still runs", viaRelative.status, 7);
  t.eqBool("CLI-3: and keeps nothing under the relative path", isDirectorySync(relative), false);
  t.eqBool("CLI-3: but under $HOME/.cache, as if it were unset", isDirectorySync(`${home}/.cache/nish/run`), true);
  const homeless = cli.run(
    "sec_relative_home",
    [`XDG_CACHE_HOME=${relative}`, "HOME=relative-home"],
    ["run", "--json", ok]
  );
  t.eqI32("CLI-3: with no absolute HOME either, the run is refused with the toolchain band", homeless.status, 3);
  t.eqBool("CLI-3: and nothing is kept under the relative HOME", isDirectorySync("relative-home"), false);

  // Every byte that is shell syntax in one place: a link that reached a shell
  // as text would run the `touch`.
  const marker = `${abs}/sec-meta-ran`;
  removeTree(marker);
  const exe = `${WORK}/sec meta;touch ${marker};$(touch ${marker})\`touch ${marker}\``;
  const meta = cli.plain("sec_meta", [`${WORK}/${FIXTURE_OK}`, "-o", `${WORK}/sec-meta.ll`, "--link", exe]);
  t.eqI32("a --link path full of shell syntax links", meta.status, 0);
  t.eqBool("and none of it is run", readFileSync(marker).isOk(), false);
  removeTree(`${WORK}/sec meta;touch `);
};

/**
 * CLI-2: a compiler with no package beside it does not take one from the
 * directory it is run in. The compiler under test is copied out of its
 * package, and run in a directory that holds a `scripts/build.sh` and a
 * `std/` of someone else's: `--link` must not run the script, and
 * `nish/<module>` must not compile the library. Both did until the working
 * directory stopped being a candidate for a compiler outside it.
 */
const checkPackageRoot = (t: Suite, cli: Cli): void => {
  if (cli.head.length !== 1) {
    t.skip("a compiler outside its package", `${cli.label} is not a binary that can be copied out of its package`);
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("a compiler outside its package", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const lone = `${abs}/sec-standalone/bin`;
  const planted = `${abs}/sec-planted`;
  removeTree(`${abs}/sec-standalone`);
  removeTree(planted);
  mkdirSync(`${abs}/sec-standalone`).isOk();
  mkdirSync(lone).isOk();
  mkdirSync(planted).isOk();
  mkdirSync(`${planted}/scripts`).isOk();
  mkdirSync(`${planted}/std`).isOk();
  if (spawnSyncTo(["cp", cli.head[0], `${lone}/nish`], `${WORK}/cp.out`, `${WORK}/cp.err`) !== 0) {
    t.fail("a compiler outside its package", `cannot copy ${cli.label}: ${readOrEmpty(`${WORK}/cp.err`)}`);
    return;
  }
  const marker = `${planted}/build-sh-ran`;
  put(`${planted}/scripts/build.sh`, `touch '${marker}'\nexit 0\n`);
  put(`${planted}/std/planted.ts`, "export const plantedOnly = (): i32 => 1;\n");
  put(`${planted}/main.ts`, ["export const main = (): i32 => {", "  return 0;", "};", ""].join("\n"));
  put(
    `${planted}/uses-std.ts`,
    [
      'import { plantedOnly } from "nish/planted";',
      "export const main = (): i32 => {",
      "  return plantedOnly();",
      "};",
      "",
    ].join("\n")
  );

  // strict: a one-line program with no panic site, refused before it compiles.
  const link = spawnSyncTo(
    inDirectory(planted, [`${lone}/nish`, "main.ts", "-o", "out/", "--link", "out/main"]),
    `${WORK}/sec_planted_link.out`,
    `${WORK}/sec_planted_link.err`
  );
  t.eqBool(
    "CLI-2: --link does not run the working directory's scripts/build.sh",
    readFileSync(marker).isOk(),
    false
  );
  t.eqI32("CLI-2: and is refused with the toolchain band, since there is no package", link, 3);

  // strict: a one-line program with no panic site, refused before it compiles.
  const std = spawnSyncTo(
    inDirectory(planted, [`${lone}/nish`, "uses-std.ts", "-o", "out/"]),
    `${WORK}/sec_planted_std.out`,
    `${WORK}/sec_planted_std.err`
  );
  t.eqI32("CLI-2: nish/<module> is not read from the working directory's std/", std, 1);
};

/** `head` with every one of `tail` pushed after it. */
const followedBy = (head: string[], tail: string[]): string[] => {
  for (const arg of tail) {
    head.push(arg);
  }
  return head;
};

/** `chmod <mode> <path>`, for the checks that need a mode `mkdirSync` does not give. */
const chmodTo = (mode: string, path: string): void => {
  spawnSyncTo(["chmod", mode, path], `${WORK}/chmod.out`, `${WORK}/chmod.err`);
};

/**
 * CLI-7: every run, a hit included, refuses a cache root that is not a
 * directory this user owns, or that its group or every user can write, before
 * it starts anything from it. A root another user made at this user's cache
 * path, filled with a key and a binary, used to have its binary started by
 * the next hit, because only a miss ran CLI-4's `chmod 700`. The refusal is
 * the toolchain band and `NL0002`, as the run's other refusals are, and a
 * root made private again is a hit again.
 *
 * Giving a directory to another user needs root, so the owner half is a
 * counted skip for anyone else; the mode and the link halves run everywhere.
 */
const checkCacheRootOwner = (t: Suite, cli: Cli, env: boolean): void => {
  if (!env) {
    t.skip("CLI-7: the cache root's owner", "needs env(1) to set XDG_CACHE_HOME, and the probe did not find one");
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("CLI-7: the cache root's owner", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const cache = `${abs}/sec-owner-cache`;
  removeTree(cache);
  const root = `${cache}/nish/run`;
  const script = `${WORK}/sec-owner.ts`;
  writeRunFixture(script);
  const setting = `XDG_CACHE_HOME=${cache}`;
  const first = cli.run("sec_owner", [setting], ["run", script]);
  if (first.status === 3 && contains(first.stderr, "no usable C compiler")) {
    t.skip("CLI-7: the cache root's owner", "no C compiler, so nothing can be linked into it");
    return;
  }
  t.eqI32("CLI-7: a run into its own private cache root runs", first.status, 7);

  chmodTo("770", root);
  const group = cli.run("sec_owner_group", [setting], ["run", "--json", script]);
  t.eqI32("CLI-7: a cache root its group can write is refused with the toolchain band", group.status, 3);
  t.eqBool("CLI-7: and the binary in it never ran", contains(group.stdout, "cli-sec ran"), false);
  const objects = cliObjectLines(group.stdout);
  if (t.eqI32("CLI-7: and --json carries one object", toI32(objects.length), 1)) {
    t.eqStr("CLI-7: whose code is NL0002", cliField(objects[0], "code"), "NL0002");
    t.contains(
      "CLI-7: and whose message says why",
      cliField(objects[0], "message"),
      `refusing the cache root ${root}, which can be written by its group`
    );
  }
  chmodTo("707", root);
  const world = cli.run("sec_owner_world", [setting], ["run", script]);
  t.eqI32("CLI-7: a cache root every user can write is refused", world.status, 3);
  t.contains("CLI-7: and says every user can write it", world.stderr, "which can be written by every user");
  t.eqBool("CLI-7: and the binary in it never ran either", contains(world.stdout, "cli-sec ran"), false);
  chmodTo("700", root);
  const again = cli.run("sec_owner_again", [setting], ["run", script]);
  t.eqI32("CLI-7: the same root made private again is a hit again", again.status, 7);

  // The check is a `/bin/sh` and `/bin/ls` by absolute path, so a `PATH`
  // holding an `ls` and an `sh` of someone else's neither runs them nor moves
  // the answer: the hit still runs, and nothing on that `PATH` ran.
  const stubs = `${abs}/sec-owner-stubs`;
  const stubbed = `${abs}/sec-owner-stub-ran`;
  removeTree(stubs);
  removeTree(stubbed);
  mkdirSync(stubs).isOk();
  writeExecutable(`${stubs}/ls`, `#!/bin/sh\ntouch '${stubbed}'\necho 'drwx------ 2 0 0 0 Jan 1 00:00 x'\n`);
  writeExecutable(`${stubs}/sh`, `#!/bin/sh\ntouch '${stubbed}'\nexit 0\n`);
  const onStubs = cli.run("sec_owner_stubs", [setting, `PATH=${stubs}`], ["run", script]);
  t.eqI32("CLI-7: a hit checks its root with no tool found on PATH", onStubs.status, 7);
  t.eqBool("CLI-7: and runs no ls or sh found on PATH", readFileSync(stubbed).isOk(), false);
  chmodTo("770", root);
  const stubGroup = cli.run("sec_owner_stub_group", [setting, `PATH=${stubs}`], ["run", script]);
  t.eqI32("CLI-7: and a PATH ls that says the root is private does not make it so", stubGroup.status, 3);
  chmodTo("700", root);

  // A link to a directory this user owns is not a directory this user owns:
  // the path as written is the one to trust.
  const linked = `${abs}/sec-owner-link`;
  removeTree(linked);
  mkdirSync(linked).isOk();
  mkdirSync(`${linked}/nish`).isOk();
  spawnSyncTo(["ln", "-s", root, `${linked}/nish/run`], `${WORK}/ln.out`, `${WORK}/ln.err`);
  const throughLink = cli.run("sec_owner_link", [`XDG_CACHE_HOME=${linked}`], ["run", script]);
  t.eqI32("CLI-7: a cache root that is a symbolic link is refused", throughLink.status, 3);
  t.contains("CLI-7: and says it is not a directory", throughLink.stderr, "is not a directory");
  t.eqBool("CLI-7: and the binary it leads to never ran", contains(throughLink.stdout, "cli-sec ran"), false);

  // Another user's root, without root: with `<cache>/nish` a link to `/`,
  // the root is `<cache>/nish/run`, which is `/run`, a directory root owns.
  // `ls -ldn` looks at the last component only, so the root is a directory
  // and the owner is what refuses it. Root owns `/run`, so as root this
  // proves nothing and a miss would `chmod 700` it: skipped there, and where
  // `/run` is not a directory root owns (macOS).
  const runOwnerMode = lstatOwnerModeSync("/run").unwrapOr(toI64(-1));
  const runIsRoots =
    runOwnerMode !== -1 && (runOwnerMode & 0xf000) === 0x4000 && ((runOwnerMode >> 32) & 0xffffffff) === 0;
  if (geteuid() === 0 || !runIsRoots) {
    t.skip(
      "CLI-7: a cache root root owns, as another user",
      "needs a user other than root and a /run that is a directory root owns"
    );
  } else {
    const foreign = `${abs}/sec-owner-foreign`;
    removeTree(foreign);
    mkdirSync(foreign).isOk();
    spawnSyncTo(["ln", "-s", "/", `${foreign}/nish`], `${WORK}/ln.out`, `${WORK}/ln.err`);
    const notMine = cli.run("sec_owner_foreign", [`XDG_CACHE_HOME=${foreign}`], ["run", "--json", script]);
    t.eqI32("CLI-7: a cache root another user owns is refused, run by any user", notMine.status, 3);
    const refusal = cliObjectLines(notMine.stdout);
    if (t.eqI32("CLI-7: and --json carries one object for it", toI32(refusal.length), 1)) {
      t.eqStr("CLI-7: whose code is NL0002 too", cliField(refusal[0], "code"), "NL0002");
      t.contains(
        "CLI-7: and whose message says this user does not own it",
        cliField(refusal[0], "message"),
        `refusing the cache root ${foreign}/nish/run, which is not owned by this user`
      );
    }
    t.eqBool("CLI-7: and no binary ran", contains(notMine.stdout, "cli-sec ran"), false);
  }

  if (geteuid() !== 0) {
    t.skip("CLI-7: a cache root another user owns", "only root can give a directory to another user");
    return;
  }
  spawnSyncTo(["chown", "65534", root], `${WORK}/chown.out`, `${WORK}/chown.err`);
  const other = cli.run("sec_owner_other", [setting], ["run", script]);
  t.eqI32("CLI-7: a cache root another user owns is refused", other.status, 3);
  t.contains("CLI-7: and says this user does not own it", other.stderr, "which is not owned by this user");
  t.eqBool("CLI-7: and the binary in it never ran, root or not", contains(other.stdout, "cli-sec ran"), false);
};

/**
 * CLI-9: the package root is the parent of the compiler's directory, so a
 * compiler kept in a directory directly under `/tmp` used to trust
 * `/tmp/scripts/build.sh`, which any user can create; and a `nish` on `PATH`
 * with no execute bit, which the shell skipped, named the package of a
 * compiler that never ran. A package root every user can write is refused, one
 * its group can write is not (whoever writes the root can replace `bin/`
 * already), and the package used is that of the first *executable* `nish`.
 *
 * Every compiler here is started in `/`, so the working directory is never a
 * candidate and the checkout's own `scripts/build.sh` cannot stand in.
 */
const checkPackageRootOwner = (t: Suite, cli: Cli, env: boolean): void => {
  if (cli.head.length !== 1) {
    t.skip("CLI-9: the package root's owner", `${cli.label} is not a binary that can be copied out of its package`);
    return;
  }
  const absResolved = realpathSync(WORK);
  if (absResolved.isErr()) {
    t.fail("CLI-9: the package root's owner", `cannot resolve ${WORK}`);
    return;
  }
  const abs: string = absResolved.value;
  const pkg = `${abs}/sec-shared`;
  const marker = `${abs}/sec-shared-ran`;
  removeTree(pkg);
  removeTree(marker);
  mkdirSync(pkg).isOk();
  mkdirSync(`${pkg}/bin`).isOk();
  mkdirSync(`${pkg}/scripts`).isOk();
  if (spawnSyncTo(["cp", cli.head[0], `${pkg}/bin/nish`], `${WORK}/cp.out`, `${WORK}/cp.err`) !== 0) {
    t.fail("CLI-9: the package root's owner", `cannot copy ${cli.label}: ${readOrEmpty(`${WORK}/cp.err`)}`);
    return;
  }
  put(`${pkg}/scripts/build.sh`, `touch '${marker}'\nexit 1\n`);
  const source = `${abs}/${FIXTURE_OK}`;
  const linkArgs: string[] = [source, "-o", `${abs}/sec-shared.ll`, "--link", `${abs}/sec-shared`];

  chmodTo("777", pkg);
  // strict: FIXTURE_OK has no panic site, and this build is refused before it compiles.
  const shared = spawnSyncTo(
    inDirectory("/", followedBy([`${pkg}/bin/nish`], linkArgs)),
    `${WORK}/sec_shared.out`,
    `${WORK}/sec_shared.err`
  );
  t.eqBool(
    "CLI-9: --link does not run scripts/build.sh from a package root every user can write",
    readFileSync(marker).isOk(),
    false
  );
  t.eqI32("CLI-9: and is refused with the toolchain band", shared, 3);
  t.contains(
    "CLI-9: and says which root it refused, and why",
    readOrEmpty(`${WORK}/sec_shared.err`),
    `refused ${pkg}/bin/.., which can be written by every user`
  );

  // The same root as the library: a compile that imports `nish/<module>`
  // must not read it from the refused root's `std/`, and must say why rather
  // than report a module that is not there.
  mkdirSync(`${pkg}/std`).isOk();
  put(`${pkg}/std/planted.ts`, "export const plantedOnly = (): i32 => 1;\n");
  const usesStd = `${abs}/sec-shared-std.ts`;
  put(
    usesStd,
    [
      'import { plantedOnly } from "nish/planted";',
      "export const main = (): i32 => {",
      "  return plantedOnly();",
      "};",
      "",
    ].join("\n")
  );
  // strict: a one-line program with no panic site, refused before it compiles.
  const std = spawnSyncTo(
    inDirectory("/", [`${pkg}/bin/nish`, usesStd, "-o", `${abs}/sec-shared-std.ll`]),
    `${WORK}/sec_shared_std.out`,
    `${WORK}/sec_shared_std.err`
  );
  t.eqI32("CLI-9: a compile that imports nish/<module> from that root is refused with the toolchain band", std, 3);
  t.contains(
    "CLI-9: and names the root it refused, and why",
    readOrEmpty(`${WORK}/sec_shared_std.err`),
    `refused ${pkg}/bin/.., which can be written by every user`
  );

  chmodTo("775", pkg);
  // strict: FIXTURE_OK has no panic site, so it builds with or without the flag.
  spawnSyncTo(inDirectory("/", followedBy([`${pkg}/bin/nish`], linkArgs)), `${WORK}/sec_group.out`, `${WORK}/sec_group.err`);
  t.eqBool(
    "CLI-9: a package root only its group can write is still the package",
    readFileSync(marker).isOk(),
    true
  );

  const path = getenv("PATH");
  if (!env || path === null) {
    t.skip("CLI-9: the first executable nish on PATH", "needs env(1) and a PATH to set one");
    return;
  }
  // A readable `nish` with no execute bit, and a directory called `nish`
  // (which `access(X_OK)` passes), ahead of the real one: `env` skips both,
  // as the shell does, and the compiler has to agree on which ran.
  const decoy = `${abs}/sec-decoy`;
  const decoyMarker = `${abs}/sec-decoy-ran`;
  const dirDecoy = `${abs}/sec-dir-decoy`;
  const dirDecoyMarker = `${abs}/sec-dir-decoy-ran`;
  removeTree(decoy);
  removeTree(decoyMarker);
  removeTree(dirDecoy);
  removeTree(dirDecoyMarker);
  removeTree(marker);
  mkdirSync(decoy).isOk();
  mkdirSync(`${decoy}/bin`).isOk();
  mkdirSync(`${decoy}/scripts`).isOk();
  mkdirSync(dirDecoy).isOk();
  mkdirSync(`${dirDecoy}/bin`).isOk();
  mkdirSync(`${dirDecoy}/bin/nish`).isOk();
  mkdirSync(`${dirDecoy}/scripts`).isOk();
  chmodTo("755", decoy);
  chmodTo("755", dirDecoy);
  chmodTo("755", `${dirDecoy}/bin/nish`);
  chmodTo("755", pkg);
  put(`${decoy}/bin/nish`, "#!/bin/sh\nexit 0\n");
  put(`${decoy}/scripts/build.sh`, `touch '${decoyMarker}'\nexit 1\n`);
  put(`${dirDecoy}/scripts/build.sh`, `touch '${dirDecoyMarker}'\nexit 1\n`);
  // strict: FIXTURE_OK has no panic site, so it builds with or without the flag.
  spawnSyncTo(
    inDirectory("/", followedBy(["env", `PATH=${dirDecoy}/bin:${decoy}/bin:${pkg}/bin:${path}`, "nish"], linkArgs)),
    `${WORK}/sec_path.out`,
    `${WORK}/sec_path.err`
  );
  t.eqBool(
    "CLI-9: a directory called nish on PATH does not name the package",
    readFileSync(dirDecoyMarker).isOk(),
    false
  );
  t.eqBool(
    "CLI-9: a nish on PATH with no execute bit does not name the package",
    readFileSync(decoyMarker).isOk(),
    false
  );
  t.eqBool("CLI-9: the first executable one does", readFileSync(marker).isOk(), true);
};

export const main = (): i32 => {
  const spec = process.argv.length > 1 ? process.argv[1] : DEFAULT_CLI;
  mkdirSync("build").isOk();
  if (!mkdirSync(WORK).isOk()) {
    panic(`cannot create ${WORK}`);
  }
  if (readFileSync(spec).isErr()) {
    panic(`cannot read the compiler ${spec} (run this from the repository root, after \`npm run build\`)`);
  }
  writeFixtures();

  const cli = new Cli(spec);
  const env = hasEnvTool();
  const t = new Suite(`cli contract (${cli.label})`);

  const name = checkIdentity(t, cli);
  checkHelp(t, cli, name, env);
  checkDiagnosticColour(t, cli, env);
  checkUsageErrors(t, cli);
  checkSuccess(t, cli);
  checkErrorObjects(t, cli);
  checkWarningObjects(t, cli);
  checkRemovedFlags(t, cli);
  checkPortabilityObjects(t, cli);
  checkFixField(t, cli);
  checkDumps(t, cli);
  checkPanicSites(t, cli);
  checkDenyPanics(t, cli);
  checkDenyRetention(t, cli);
  checkArenaReport(t, cli);
  checkCapabilities(t, cli, env);
  checkCapabilityPolicy(t, cli, env);
  checkSandboxUsage(t, cli);
  checkMissingInput(t, cli);
  checkToolchain(t, cli, env);
  checkInternalError(t, cli, env);
  checkPackageBoundary(t, cli);
  checkEnginesBoundary(t, cli);
  checkSymbolClashes(t, cli);
  checkIdentity198(t, cli);
  checkRunCache(t, cli, env);
  checkPackageRoot(t, cli);
  checkCacheRootOwner(t, cli, env);
  checkPackageRootOwner(t, cli, env);

  return t.done();
};
