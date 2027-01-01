// The compiler's own help: the text `--help` and a bare `nish` print. How it
// is painted, and whether it is painted at all, is the standard library's
// `std/cli.ts` (`styleFor`, `agentDriven`, `HelpMenu`), imported by a relative
// path so the last release can compile it as part of the compiler.
//
// An agent gets the plain help and the section it needs before it writes a
// line of Nish (`guide`).
//
// Diagnostics, the one-line hint an unknown flag ends with among them, are not
// painted. Their text is pinned byte for byte by the
// goldens and read by editors and CI logs, and a change to how they look is
// its own decision.

import { HelpMenu, Style } from "../../std/cli"
import { CLI, VERSION } from "./branding"

/** Where a help row's description starts, counted from the start of the line. */
const DESCRIPTION_COLUMN: i32 = 35

/** Where a usage line's description starts: past the longest command shape. */
const USAGE_COLUMN: i32 = 46

/**
 * The help: every flag a user passes -- not `--strict-exports`, which only
 * restates the default, the removed `--nsw`, `--wrapping` and
 * `--unchecked-indexing`, which are refused, or the test hooks
 * `--range-reference` and `--no-elision` -- grouped by the axis it belongs to (the dialect, the build, the
 * output, the diagnostics, the policy checks), each under exactly one, one per line, inside 80
 * columns but for an agent's path to the card, as long as the install made
 * it. `--help` prints it on stdout and a bare `nish` on stderr, each styled
 * for its own stream; with colour off the two are the same bytes. `guide`,
 * when it is not empty, is where the rules card is, and adds the section for
 * an agent (`agentDriven`). `tests/run.js` checks its width and its own list
 * of flags; `tests/nish/cli.ts` checks the flags it advertises.
 */
export const helpText = (style: Style, guide: string): string => {
  const menu = new HelpMenu(style, CLI, DESCRIPTION_COLUMN, USAGE_COLUMN)
  const tagline = "a static subset of TypeScript, compiled ahead of time"
  menu.title(VERSION, tagline)
  menu.line(wall(style, CLI.length + VERSION.length + tagline.length + 3))
  menu.line("")
  menu.usage("<file.ts> [more.ts ...] [flags]", "compile to LLVM IR")
  menu.usage("run [flags] <file.ts> [args ...]", "build, cache and run it")
  menu.usage("run nish/<module> [args ...]", "run a standard library program")
  menu.usage("run --watch <file.ts> [args ...]", "rebuild and rerun it on each edit")
  menu.usage("upgrade [<version>] [--check]", "install a newer release")
  menu.usage("proto <file.proto> -o <out.ts>", "write message classes from .proto")
  menu.usage("schema <schema.json> -o <out.ts>", "write JSON classes from a schema")
  menu.usage("-v, --version | -h, --help", "")

  menu.section("Dialect")
  menu.row("--compat[=<feature>,...]", "", "compatibility dialect; implies f64 numbers")
  menu.row("--number-mode", "i32|f64", "what a bare number is; i32 by default")

  menu.section("Build")
  menu.row("--link", "<exe>", "link a native binary; the entry exports main")
  menu.row("--lib", "static|shared", "--link a C library; needs --emit-header")
  menu.row("--profile", "speed|size|debug|wasi", "the link recipe; speed is -O3 with LTO")
  menu.row("--cpu", "x86-64-v3|simd128", "allow AVX2, or wasm's 128-bit vectors")
  menu.row("--pgo-generate", "", "link a binary that writes a .profraw per run")
  menu.row("--pgo-use", "<file.profdata>", "optimise the link with a merged profile")
  menu.row("--target", "<triple>|host", "the IR's data layout; --link cross-links")
  menu.row("--threads", "", "an arena per thread, for --emit-napi-async")
  menu.row("--debug-arena", "", "trap a stale arena reference; for tests, slow")
  menu.row("--host", "<file.ts>", "a page module whose functions wasm imports")
  menu.row("--memories", "1|2", "wasm32 memories, 2 by default; 1 for Safari")
  menu.row("--plain", "", "the IR without LLVM's attributes")
  menu.row("--no-strict-exports", "", "keep every function externally visible")
  menu.row("--no-stack-alloc", "", "keep every value off the stack")
  menu.row("--compact", "on|off", "off keeps every class's links full pointers")

  menu.section("Output")
  menu.row("-o, --output", "<file.ll>|<dir>/", "where the IR goes; a dir gets one per module")
  menu.row("-g", "", "DWARF debug info, for gdb and lldb")
  menu.row("--runtime-decls", "", "declare the runtime even when unused")
  menu.row("--emit-header", "<file.h>", "a C header for the exports")
  menu.row("--emit-hpp", "<file.hpp>", "a C++ header over that one")
  menu.row("--emit-rust", "<file.rs>", "safe Rust bindings over that one")
  menu.row("--emit-cargo", "<file.rs>", "a build.rs module that builds and links them")
  menu.row("--emit-dts", "<file.d.ts>", "their typings, and a <file>.mjs loader")
  menu.row("--emit-link", "<file>", "a page's nish.link, for build.sh --link-file")
  menu.row("--emit-napi", "<shim.c>", "a Node-API shim, to load them from Node")
  menu.row("--emit-napi-async", "<shim.c>", "the same, plus a promise for each export")
  menu.row("--emit-ts", "<dir>", "the program as TypeScript, instead of IR")
  menu.row("--emit-ast", "", "print the parse tree, one line per node")
  menu.row("--emit-checked", "", "print what the checker recorded")
  menu.row("--emit-panics", "<file.json>", "list every place the program can panic")
  menu.row("--emit-arena", "<file.json>", "write the arena retention report")
  menu.row("--emit-capabilities", "<file.json>", "write the capability report")

  menu.section("Diagnostics")
  menu.row("--fix", "", "apply the safe fixes in place, then recheck")
  menu.row("--json", "", "each diagnostic as one JSON line on stdout")
  menu.row("--warn-portability", "", "warn where TypeScript would answer otherwise")
  menu.row("--no-warn-performance", "", "silence the performance warnings")
  menu.row("--explain-memory", "", "why loops and functions keep their memory")
  menu.row("--explain-layout", "", "which classes the compact-class rule picks")
  menu.row("--capabilities", "", "print what the program can reach, on stderr")

  menu.section("Policy")
  menu.row("--allow", "<cap>[,<cap>...]", "refuse a program that reaches more")
  menu.row("--deny", "<cap>[,<cap>...]", "refuse a program that reaches these")
  menu.row("--deny-panics", "", "refuse an unproven panic site (the default)")
  menu.row("--allow-panics", "", "hold only the noPanic list to no panic")
  menu.row("--deny-misuse", "", "refuse a nish:panic misuse call too")
  menu.row("--deny-retention", "", "refuse retained arena memory in your package")
  menu.row("--deterministic", "", "same float bits everywhere, no clock or I/O")
  menu.row("--embed-tzdata[=named]", "", "embed the time zones (named: only its own)")
  menu.row("--sandbox[=best-effort]", "", "confine a Linux binary to what main reaches")
  menu.row("--update-capability-lock", "", "record what each dependency reaches")

  if (guide.length > 0) {
    menu.section("Agents")
    menu.note("before writing Nish, read the language as rules, traps first:")
    menu.value(guide)
    menu.row("--json", "", "diagnostics as JSON lines, fixes included")
    menu.row("--fix", "", "apply those fixes; read only what is left")
    menu.row(`${CLI} run <file.ts>`, "", "what the program prints, once it compiles")
    menu.note("a panic refused (NL2457, NL2458): add the guard it names; never")
    menu.note("--allow-panics, nish:unsafe or a guard that proves nothing")
  }

  menu.section("Exit codes")
  menu.note("0 ok, 1 rejected, 2 usage, 3 toolchain, 70 a compiler bug: report it")

  menu.section("Examples")
  menu.row(`${CLI} run hello.ts`, "", "build, cache and run a program")
  menu.row(`${CLI} app.ts --link app`, "", "write app.ll and a binary, app")
  menu.row(`${CLI} --fix src/*.ts`, "", "rewrite what the compiler can fix")
  menu.row(`NO_COLOR=1 ${CLI} --help`, "", "this text, without colour")
  return menu.text()
}

/**
 * The rule under the help's title, as wide as the title: a course of bricks,
 * dim like the other quiet text, with one knocked out. It is the only mark of
 * `nish break` in the help (`src/compile.ts`, `main`), and it is meant to pass
 * for decoration.
 */
const wall = (style: Style, width: i32): string => {
  const count: i32 = ((width + 1) / 5) | 0
  const bricks: string[] = []
  for (let i: i32 = 0; i < count; i++) {
    bricks.push(i === count - 4 ? "    " : "▀▀▀▀")
  }
  return style.dim(bricks.join(" "))
}

/**
 * What an unknown flag's refusal ends with, in place of the whole help: the
 * refusal is the news, and the help is one command away. Plain, as every
 * diagnostic is.
 */
export const helpHint = (): string => `run \`${CLI} --help\` for the flags`
