/**
 * The nish command, its cache, and the terminal modules a command line program uses.
 */
import { spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import net from "node:net"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { ALLOW_PANICS, withAllowPanics } from "../allow-panics.js"
import { spawnSeed } from "../self/seed.js"
import { standsAlone, typeCheckDeclarations } from "../typecheck.js"
import { runPageCallChecks } from "../page-c/calls.js"
import { PAGE_LIBC_CODE_BUDGET } from "../runtime-budgets.js"
import { NODE_FLAGS as emitTsNodeFlags } from "../differential/emit-ts.js"
import {
  HAS_CLANG,
  LINK_JOBS,
  NISH,
  WASI_SYSROOT,
  buildCaseIn,
  buildDir,
  caseLl,
  cases,
  casesDir,
  check,
  dealtHere,
  diagnosticsOf,
  has,
  linkDir,
  linkNative,
  only,
  root,
  runCaseUnderPrelude,
  runFixtureUnderNode,
  runUnderPrelude,
  seed,
  selectedCases,
  selects,
  shown,
  skip,
  snakeKeys,
  spawnNish,
  stripHeader,
  picks,
  wasmHostLink,
} from "./harness.js"

export const termSections = async () => {
  // ---- `nish:term`, over a pipe and a pseudo-terminal -------------------------------
  //
  // What a golden cannot say about stdin and the terminal, because the case runner
  // gives every program `/dev/null` for stdin and a pipe for stdout: end of stream
  // and no terminal, always. Here a pipe carries bytes in, a pipe held open with
  // nothing in it times `waitStdin` out, and `script` puts a pseudo-terminal under
  // `tests/cases/term_pty`, where raw mode takes and each way out (returning, a
  // panic, SIGTERM) leaves `stty -g` as it found it.
  if (dealtHere("term")) {
    const termDir = path.join(buildDir, "term")
    fs.rmSync(termDir, { recursive: true, force: true })
    fs.mkdirSync(termDir, { recursive: true })

    // The bytes are in the pipe before the program starts, so `readStdin`'s `select`,
    // which does not wait, finds them; `waitStdin(50)` then sees the writer's end.
    const callsExe = buildCaseIn(termDir, "term_calls")
    if (callsExe !== null) {
      const r = spawnSync("sh", ["-c", 'printf abcd | { sleep 0.2; exec "$0"; }', callsExe], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "term_calls: over a pipe readStdin reads the four bytes waiting, waitStdin sees the end, and the terminal questions answer false and -25",
        r.status === 0 && r.stdout === "4\ntrue\nfalse\nfalse\n2 -25 0\n-25\n0\n",
        shown(r)
      )

      // Open with nothing written: `readStdin` answers -11 at once and `waitStdin(50)`
      // gives up after its 50 ms rather than at once or never.
      const held = await new Promise((resolve) => {
        const start = process.hrtime.bigint()
        const child = spawn(callsExe, [], { cwd: root, stdio: ["pipe", "pipe", "pipe"] })
        let out = ""
        let err = ""
        const timer = setTimeout(() => child.kill("SIGKILL"), 10000)
        child.stdout.on("data", (chunk) => {
          out += chunk
        })
        child.stderr.on("data", (chunk) => {
          err += chunk
        })
        child.on("close", (code, signal) => {
          clearTimeout(timer)
          child.stdin.destroy()
          resolve({ code, signal, out, err, ms: Number(process.hrtime.bigint() - start) / 1e6 })
        })
      })
      check(
        "term_calls: over a pipe held open with nothing in it readStdin answers -11 and waitStdin(50) times out after at least 50 ms",
        held.code === 0 && held.out === "-11\nfalse\nfalse\nfalse\n2 -25 0\n-25\n0\n" && held.ms >= 50,
        `exit ${held.code} signal ${held.signal} after ${held.ms.toFixed(1)} ms\nstdout: ${JSON.stringify(held.out)}\nstderr: ${held.err}`
      )
    }

    // A thousand bytes in sixteen-byte reads, the key loop of the guide page.
    const importExe = buildCaseIn(termDir, "term_import")
    if (importExe !== null) {
      const r = spawnSync(importExe, [], { cwd: root, encoding: "utf8", input: "k".repeat(1000) })
      check(
        "term_import: waitStdin and readStdin drain a thousand piped bytes and stop at the end of the stream",
        r.status === 0 && r.stdout === "-25\n1000\n",
        shown(r)
      )
    }

    // Under a pseudo-terminal. The script saves `stty -g`, runs each mode of
    // term_pty, and compares after each; `hold` is asked about `icanon` while it
    // waits in raw mode, then sent SIGTERM; a second `hold` is sent SIGSEGV, the
    // fault handlers' path. Its stdin is `/dev/tty` because a
    // background job of a non-interactive shell otherwise reads `/dev/null`. A
    // third runs in the foreground under job control (`set -m`) and is stopped
    // by SIGTSTP, Ctrl-Z's signal, from a background helper: the terminal is as
    // it was while it is stopped, because the shell puts back nothing, still so
    // once `bg` continues it, because it stops again by SIGTTOU entering raw
    // mode from the background, and raw again once `fg` continues it, its wait
    // going on rather than ending early. Where `jobs` names the signal (dash:
    // "Stopped (tty output)"), a SIGTTIN stop, a background read that never
    // re-entered raw mode, does not count. A fourth, `deadline`, is stopped for
    // three seconds inside a two-second wait and must end within a second of
    // `fg`, before a helper's SIGTERM: a retry that asked for the whole
    // timeout again, or for ever, would die of it. The stop comes half a
    // second after `ready`, so the wait has read its clock, and only while the
    // program has said `ready` but not `timed`, so it reaches a pid that has
    // gone only if the program ends between that look and the signal. The
    // line gives the status the stop left, then `fg`'s; only SIGTSTP's status
    // (`NISH_PTY_TSTP`) starts the SIGTERM helper and `fg`, and the helper's
    // process group is killed once `fg` returns, so a wait never stopped fails
    // with `-`.
    const ptyExe = has("script") ? buildCaseIn(termDir, "term_pty") : null
    const tstpStatus = 128 + os.constants.signals.SIGTSTP
    // Signals that end a program by default and that the list of named signals
    // runtime-term.c caught once missed (docs/security/term.md, TERM-1): Linux's
    // SIGIO, SIGPWR and SIGSTKFLT, and glibc's SIGRTMIN, 34.
    const { SIGIO, SIGPWR, SIGSTKFLT } = os.constants.signals
    const extraSigs = process.platform === "linux" ? [SIGIO, SIGPWR, SIGSTKFLT, 34] : []
    if (!has("script")) {
      skip("term_pty: no `script` on this host, so no pseudo-terminal to run it under")
    } else if (ptyExe !== null) {
      const sh = path.join(termDir, "pty.sh")
      fs.writeFileSync(
        sh,
        [
          'E="$1"; D="$2"',
          'if [ -t 0 ]; then echo pty; else echo "no pty"; exit 0; fi',
          'same() { stty -g | cmp -s - "$D/before" && echo same || echo changed; }',
          'stty -g > "$D/before"',
          '"$E" probe',
          'echo "probe stty $(same)"',
          '"$E" exit',
          'echo "exit $? stty $(same)"',
          '"$E" panic 2>/dev/null',
          'echo "panic $? stty $(same)"',
          ': > "$D/hold.out"',
          '"$E" hold </dev/tty > "$D/hold.out" & pid=$!',
          'i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/hold.out"; do sleep 0.1; i=$((i + 1)); done',
          "echo \"held $(stty -a | tr ' ;' '\\n\\n' | grep -x -- '-\\{0,1\\}icanon')\"",
          "kill -TERM $pid; wait $pid",
          "echo \"hold $? stty $(same) said $(tr '\\n' ' ' < \"$D/hold.out\")\"",
          ': > "$D/hold.out"',
          '"$E" hold </dev/tty > "$D/hold.out" & pid=$!',
          'i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/hold.out"; do sleep 0.1; i=$((i + 1)); done',
          "kill -SEGV $pid; wait $pid",
          'echo "fault $? stty $(same)"',
          "for s in $NISH_PTY_SIGS; do",
          '  : > "$D/hold.out"',
          '  "$E" hold </dev/tty > "$D/hold.out" & pid=$!',
          '  i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/hold.out"; do sleep 0.1; i=$((i + 1)); done',
          '  kill -"$s" $pid; wait $pid',
          '  echo "signal $s $? stty $(same)"',
          "done",
          "n=0; k=0",
          "while [ $k -lt 200 ]; do",
          '  : > "$D/hold.out"',
          '  "$E" flip </dev/tty > "$D/hold.out" & pid=$!',
          '  while ! grep -q ready "$D/hold.out"; do :; done',
          "  kill -TERM $pid; wait $pid",
          '  if [ "$(same)" != same ]; then n=$((n + 1)); stty "$(cat "$D/before")"; fi',
          "  k=$((k + 1))",
          "done",
          'echo "flipped $n raw"',
          "icanon() { stty -a | tr ' ;' '\\n\\n' | grep -x -- '-\\{0,1\\}icanon'; }",
          "set -m",
          ': > "$D/hold.out"',
          '( i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/hold.out"; do sleep 0.1; i=$((i + 1)); done',
          '  echo "$(icanon)" > "$D/stop.out"; kill -TSTP "$(cat "$D/hold.pid")" ) &',
          'sh -c \'echo $$ > "$2/hold.pid"; exec "$1" hold > "$2/hold.out"\' sh "$E" "$D"',
          'echo "stopped $? stty $(same) was $(cat "$D/stop.out")"',
          "bg > /dev/null",
          'i=0; while [ $i -lt 50 ]; do jobs > "$D/jobs"; grep -q Stopped "$D/jobs" && break; sleep 0.1; i=$((i + 1)); done',
          'echo "background $(grep Stopped "$D/jobs" | grep -vc "tty input") stty $(same) $(icanon)"',
          '( i=0; while [ $i -lt 50 ] && [ "$(icanon)" != -icanon ]; do sleep 0.1; i=$((i + 1)); done',
          '  echo "$(icanon)" > "$D/cont.out"; kill -TERM "$(cat "$D/hold.pid")" ) &',
          "fg > /dev/null",
          'echo "continued $? stty $(same) was $(cat "$D/cont.out") said $(tr \'\\n\' \' \' < "$D/hold.out")"',
          ': > "$D/hold.out"',
          '( i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/hold.out"; do sleep 0.1; i=$((i + 1)); done',
          '  sleep 0.5; grep -q ready "$D/hold.out" && ! grep -q timed "$D/hold.out" && kill -TSTP "$(cat "$D/hold.pid")" ) &',
          'sh -c \'echo $$ > "$2/hold.pid"; exec "$1" deadline > "$2/hold.out"\' sh "$E" "$D"; t=$?',
          's=-; if [ "$t" -eq "$NISH_PTY_TSTP" ]; then sleep 3',
          '  ( sleep 1; kill -TERM "$(cat "$D/hold.pid")" 2>/dev/null ) & k=$!',
          "  fg %?deadline > /dev/null; s=$?; kill -TERM -$k 2>/dev/null; fi",
          "echo \"deadline $t $s stty $(same) said $(tr '\\n' ' ' < \"$D/hold.out\")\"",
          "",
        ].join("\n")
      )
      const argv =
        process.platform === "darwin"
          ? ["-q", "/dev/null", "sh", sh, ptyExe, termDir]
          : ["-qec", 'sh "$NISH_PTY_SH" "$NISH_PTY_EXE" "$NISH_PTY_DIR"', "/dev/null"]
      // The util-linux command is a shell string, so the paths go in by the
      // environment and a space in the checkout's path stays one argument.
      const r = spawnSync("script", argv, {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          NISH_PTY_SH: sh,
          NISH_PTY_EXE: ptyExe,
          NISH_PTY_DIR: termDir,
          NISH_PTY_TSTP: String(tstpStatus),
          NISH_PTY_SIGS: extraSigs.join(" "),
        },
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 60000,
      })
      const lines = String(r.stdout).replaceAll("\r", "").split("\n")
      if (!lines.includes("pty")) {
        skip(`term_pty: \`script\` gave no pseudo-terminal here (${shown(r).replaceAll("\n", " ")})`)
      } else {
        const want = [
          "true true true true",
          "0 0 0 0",
          "probe stty same",
          "exit 0 stty same",
          "panic 1 stty same",
          "held -icanon",
          "hold 143 stty same said raw 0 ready ",
          "fault 139 stty same",
          `stopped ${tstpStatus} stty same was -icanon`,
          "background 1 stty same icanon",
          "continued 143 stty same was -icanon said raw 0 ready ",
          `deadline ${tstpStatus} 0 stty same said raw 0 ready timed false `,
        ]
        const caught = extraSigs.map((sig) => `signal ${sig} ${128 + sig} stty same`)
        check(
          "term_pty: under a pseudo-terminal raw mode takes, and returning, a panic, SIGTERM and SIGSEGV each leave the terminal as it was, and so does a stop by SIGTSTP, through `bg` too, after which `fg` gives raw mode back and the wait goes on rather than ending early, and once stopped mid-wait only until its deadline",
          want.every((line) => lines.includes(line)),
          `want every line of ${JSON.stringify(want)}\n${shown(r)}`
        )
        if (extraSigs.length > 0) {
          check(
            "term_pty: SIGIO, SIGPWR, SIGSTKFLT and SIGRTMIN each leave the terminal as it was",
            caught.every((line) => lines.includes(line)),
            `want every line of ${JSON.stringify(caught)}\n${shown(r)}`
          )
        }
        // Before the fix about one SIGTERM in fifty landed between the switch
        // into raw mode and the flag that says so, and left the terminal raw.
        check(
          "term_pty: SIGTERM sent while a loop enters and leaves raw mode never leaves the terminal raw (200 tries)",
          lines.includes("flipped 0 raw"),
          shown(r)
        )
      }
    }

    // `setTerminalRestore` under a pseudo-terminal: each mode of term_restore
    // keeps `<old>`, is refused past the cap, enters raw mode and swaps in
    // `BYTES`, prints `last <mode>` and leaves by returning, a panic, SIGTERM
    // or SIGSEGV; `cleared` clears its bytes first. The line the script
    // echoes next follows the program's output directly, so what lies between
    // `last <mode>` and it is exactly what the runtime wrote on the way out:
    // `BYTES`, once, nothing for `cleared` and all 4,096 bytes for `full`.
    // `<old>` never appears, and `<bye>` once per run that keeps it, so nothing
    // went out early or twice. On Linux one more `exit` runs with a preloaded
    // `tcsetattr` that writes `<tcsetattr>` before it sets the termios, so
    // the bytes before the mark are the ones written before the restore.
    const restoreExe = has("script") ? buildCaseIn(termDir, "term_restore") : null
    if (restoreExe !== null) {
      const sh = path.join(termDir, "restore.sh")
      let shim = ""
      if (process.platform === "linux") {
        const c = path.join(termDir, "order.c")
        fs.writeFileSync(
          c,
          [
            "#define _GNU_SOURCE",
            "#include <dlfcn.h>",
            "#include <termios.h>",
            "#include <unistd.h>",
            "int tcsetattr(int fd, int when, const struct termios *t) {",
            "  static int (*real)(int, int, const struct termios *);",
            '  if (!real) real = (int (*)(int, int, const struct termios *))dlsym(RTLD_NEXT, "tcsetattr");',
            '  write(1, "<tcsetattr>", 11);',
            "  return real(fd, when, t);",
            "}",
            "",
          ].join("\n")
        )
        shim = path.join(termDir, "order.so")
        const cc = spawnSync("clang", ["-shared", "-fPIC", "-o", shim, c, "-ldl"], { encoding: "utf8" })
        if (!check("term_restore: the preloaded tcsetattr builds", cc.status === 0, shown(cc))) {
          shim = ""
        }
      }
      fs.writeFileSync(
        sh,
        [
          'E="$1"; D="$2"; S="$3"',
          'if [ -t 0 ]; then echo pty; else echo "no pty"; exit 0; fi',
          'same() { stty -g | cmp -s - "$D/before" && echo same || echo changed; }',
          'stty -g > "$D/before"',
          '"$E" exit',
          'echo "end exit $? stty $(same)"',
          '"$E" cleared',
          'echo "end cleared $? stty $(same)"',
          '"$E" panic 2>/dev/null',
          'echo "end panic $? stty $(same)"',
          '"$E" full',
          'echo "end full $? stty $(same)"',
          'if [ -n "$S" ]; then LD_PRELOAD="$S" "$E" exit; echo "end order $? stty $(same)"; fi',
          // The shell's own "Terminated" goes to its stderr, which is the pty.
          "exec 2>/dev/null",
          "for sig in TERM SEGV; do",
          '  : > "$D/ready"',
          '  "$E" hold </dev/tty 2> "$D/ready" & pid=$!',
          '  i=0; while [ $i -lt 100 ] && ! grep -q ready "$D/ready"; do sleep 0.1; i=$((i + 1)); done',
          "  kill -$sig $pid; wait $pid",
          '  echo "end $sig $? stty $(same)"',
          "done",
          "",
        ].join("\n")
      )
      const argv =
        process.platform === "darwin"
          ? ["-q", "/dev/null", "sh", sh, restoreExe, termDir, shim]
          : ["-qec", 'sh "$NISH_PTY_SH" "$NISH_PTY_EXE" "$NISH_PTY_DIR" "$NISH_PTY_SO"', "/dev/null"]
      const r = spawnSync("script", argv, {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          NISH_PTY_SH: sh,
          NISH_PTY_EXE: restoreExe,
          NISH_PTY_DIR: termDir,
          NISH_PTY_SO: shim,
        },
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 30000,
      })
      const out = String(r.stdout).replaceAll("\r", "")
      if (!out.split("\n").includes("pty")) {
        skip(`term_restore: \`script\` gave no pseudo-terminal here (${shown(r).replaceAll("\n", " ")})`)
      } else {
        const bytes = "\u001b[?25h<bye>"
        const want = [
          `last exit\n${bytes}end exit 0 stty same\n`,
          "last cleared\nend cleared 0 stty same\n",
          `last panic\n${bytes}end panic 1 stty same\n`,
          `full 0\nlast full\n${"a".repeat(4096)}end full 0 stty same\n`,
          `last hold\n${bytes}end TERM 143 stty same\n`,
          `last hold\n${bytes}end SEGV 139 stty same\n`,
        ]
        if (shim !== "") {
          want.push(`last exit\n${bytes}<tcsetattr>end order 0 stty same\n`)
        }
        const runs = shim === "" ? 6 : 7
        check(
          "term_restore: under a pseudo-terminal the restore bytes are what follows the last output, once, on returning, a panic, SIGTERM and SIGSEGV, before the termios on Linux, all 4,096 at the cap, none once cleared, and the terminal is as it was",
          want.every((part) => out.includes(part)) &&
            out.split("set 0 -7 0 0\n").length === runs + 1 &&
            out.split("<bye>").length === runs - 1 &&
            !out.includes("<old>"),
          `want every part of ${JSON.stringify(want)}\n${shown(r)}`
        )
      }
    }

    // Under Node the two questions answer and the four others fail loudly.
    const answered = runCaseUnderPrelude("caps_tty", [])
    check(
      "caps_tty: under the prelude terminalSize answers -25 off a terminal, as natively",
      answered.status === 0 && answered.stdout === "-25\n",
      shown(answered)
    )
    const loud = runCaseUnderPrelude("term_calls", [])
    check(
      "term_calls: under the prelude readStdin fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`readStdin` has no synchronous reading under Node"),
      shown(loud)
    )
    const restoreLoud = runCaseUnderPrelude("term_restore", [])
    check(
      "term_restore: under the prelude setTerminalRestore fails loudly rather than answering",
      restoreLoud.status !== 0 &&
        restoreLoud.stdout === "" &&
        restoreLoud.stderr.includes("`setTerminalRestore` has no reading under Node"),
      shown(restoreLoud)
    )
  }

  // `nish/term-io` against the fake terminal `tests/term-io/relay.mjs` plays
  // under script(1): the guide's program (the `runTerminal` block of
  // docs/guide/using-nish/terminal.md) quits on `q` and on kitty's Ctrl-C and
  // refuses a pipe on either side; a panic mid-frame leaves the restore string
  // as the last bytes and the termios as it was, mouse and focus reports among
  // what it turns off when they are on; over a slow modelled link the
  // tier falls, no more than one frame is ever in flight, a key still reaches
  // `update` within a frame of the lowest rate, no terminal reply reaches
  // `update`, and a cell size answered late is learned; closing waits out the
  // acknowledgements still on the link, so none is echoed after exit; the key
  // state's watermark holds while an answer is in and lapses after a second
  // without one; a present loop of each backend draws with that backend and
  // keeps its memory while one that leaks 0.27 MB a frame does not; and
  // examples/term-probe.ts reports what it found, from a silent terminal within
  // the probe's timeout, and what NO_COLOR and NISH_TERM_FPS forced. Linux only:
  // the relay finds the program through /proc. It is dealt (`DEALT_SECTIONS`)
  // rather than run by every shard, which cost each of them about 55 s.
  if (dealtHere("termIo")) {
    const ioDir = path.join(buildDir, "term-io")
    if (process.platform !== "linux" || !has("script")) {
      skip("term-io: needs Linux and `script` for the pseudo-terminal the relay plays the terminal on")
    } else {
      fs.rmSync(ioDir, { recursive: true, force: true })
      fs.mkdirSync(ioDir, { recursive: true })
      const { relay, KITTY_REPLY } = await import("../term-io/relay.mjs")
      const guidePage = path.join(root, "docs", "guide", "using-nish", "terminal.md")
      // The fence's marker may carry flags (`<!-- nish:ok --allow-panics -->`),
      // which the build passes as the docs harness does.
      const guideFence = [
        ...fs
          .readFileSync(guidePage, "utf8")
          .matchAll(/^<!-- nish:ok((?: --?[\w-]+)*) -->\n```ts\n([\s\S]*?)```/gm),
      ].find((m) => m[2].includes("runTerminal"))
      const guideSrc = guideFence?.[2]
      const guideFlags = guideFence === undefined ? [] : guideFence[1].trim().split(/\s+/).filter(Boolean)
      const build = (name, src, extra = []) => {
        const dir = path.join(ioDir, name)
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, "app")
        const r = spawnNish([src, ...extra, "-o", dir + path.sep, "--link", exe], {
          cwd: root,
          encoding: "utf8",
        })
        return check(`term-io: ${name} links`, r.status === 0, shown(r)) ? exe : null
      }
      const guideTs = path.join(ioDir, "guide.ts")
      if (guideSrc === undefined) {
        check("term-io: docs/guide/using-nish/terminal.md has a nish:ok block that calls runTerminal", false)
      } else {
        fs.writeFileSync(guideTs, guideSrc)
      }
      const guideExe = guideSrc === undefined ? null : build("guide", guideTs, guideFlags)
      const loopExe = build("loop", path.join(root, "tests", "link", "std_term_io_relay", "loop.ts"))
      const probeExe = build("term-probe", path.join(root, "examples", "term-probe.ts"))
      const at = (name) => path.join(ioDir, "runs", name)
      const said = (r) =>
        `exit ${r.status}${r.timedOut ? " (timed out)" : ""}, frames ${r.frames}, same stty ${r.sameStty}\n` +
        `stderr: ${r.err}${r.scriptErr}\nstdout tail: ${JSON.stringify(r.out.slice(-400))}`
      if (guideExe !== null) {
        for (const [how, bytes] of [
          ["q", "q"],
          ["kitty's Ctrl-C", "\x1b[99;5u"],
        ]) {
          const r = await relay(guideExe, "", {
            dir: at(`guide-${how.length}`),
            keys: [{ afterFrames: 5, bytes }],
          })
          check(
            `term-io: the guide's program quits on ${how} with 0, and the terminal is as it was`,
            r.status === 0 && r.sameStty && !r.timedOut && r.frames >= 5,
            said(r)
          )
        }
        for (const [side, options, needle] of [
          ["stdin", { stdinNull: true }, "stdin is not a terminal"],
          ["stdout", { stdoutPipe: true }, "stdout is not a terminal"],
        ]) {
          const r = await relay(guideExe, "", { dir: at(`refuse-${side}`), ...options })
          check(
            `term-io: the guide's program refuses ${side} off a terminal with one sentence on stderr and 1`,
            r.status === 1 && r.err.trim().split("\n").length === 1 && r.err.includes(needle) && r.sameStty,
            said(r)
          )
        }
      }
      if (probeExe !== null) {
        // A terminal that answers nothing: the probe gives up after 250 ms and
        // the first frame follows, with CI's slack; a missing timeout hangs.
        const silent = await relay(probeExe, "", { dir: at("probe-silent"), reply: null, timeoutMs: 20000 })
        const [r, noColor, fps, fpsCapped] = await Promise.all([
          relay(probeExe, "", { dir: at("probe"), timeoutMs: 20000 }),
          relay(probeExe, "", { dir: at("probe-no-color"), env: { NO_COLOR: "1" }, timeoutMs: 20000 }),
          relay(probeExe, "", { dir: at("probe-fps"), env: { NISH_TERM_FPS: "20" }, timeoutMs: 20000 }),
          relay(probeExe, "", {
            dir: at("probe-fps-capped"),
            env: { NISH_TERM_FPS: "500" },
            timeoutMs: 20000,
          }),
        ])
        const stats = (run, backend = "\\w+") =>
          run.out
            .split("\n")
            .filter((l) => new RegExp(`^\\ds frames \\d+ tier \\d+ backend ${backend} `).test(l))
        const statsLines = stats(r, "kitty")
        check(
          "term-io: examples/term-probe.ts prints the caps it found under kitty field by field and a stats line a second for 5 s",
          r.status === 0 &&
            r.sameStty &&
            [
              "name kitty(0.49.2)",
              "answered true",
              "graphics kitty",
              "cellWidthPx 10",
              "multiplexer none",
            ].every((l) => r.out.includes(`${l}\n`)) &&
            statsLines.length === 5,
          `${said(r)}\nstats lines ${JSON.stringify(statsLines)}`
        )
        check(
          "term-io: examples/term-probe.ts under a silent terminal reports answered false and 5 stats lines, its first frame within 1500 ms of the start",
          silent.status === 0 &&
            silent.sameStty &&
            silent.out.includes("answered false\n") &&
            stats(silent).length === 5 &&
            silent.firstFrameMs >= 0 &&
            silent.firstFrameMs < 1500,
          `${said(silent)}\nfirst frame at ${Math.round(silent.firstFrameMs)} ms, stats lines ${JSON.stringify(stats(silent))}`
        )
        check(
          "term-io: examples/term-probe.ts under NO_COLOR reports 16 colours and the override that forced them",
          noColor.status === 0 &&
            noColor.out.includes("colors 16\n") &&
            /^overrides .*NO_COLOR: 16 colours/m.test(noColor.out) &&
            stats(noColor).length === 5,
          said(noColor)
        )
        const fpsLines = stats(fps)
        check(
          "term-io: examples/term-probe.ts under NISH_TERM_FPS=20 holds tier 20 throughout and reports the override",
          fps.status === 0 &&
            /^overrides .*NISH_TERM_FPS=20: 20 frames a second/m.test(fps.out) &&
            fpsLines.length === 5 &&
            fpsLines.every((l) => / tier 20 /.test(l)),
          `${said(fps)}\nstats lines ${JSON.stringify(fpsLines)}`
        )
        const cappedLines = stats(fpsCapped)
        check(
          "term-io: examples/term-probe.ts under NISH_TERM_FPS=500 holds the 240 cap and reports it in the override",
          fpsCapped.status === 0 &&
            /^overrides .*NISH_TERM_FPS=500: 240 frames a second/m.test(fpsCapped.out) &&
            cappedLines.length === 5 &&
            cappedLines.every((l) => / tier 240 /.test(l)),
          `${said(fpsCapped)}\nstats lines ${JSON.stringify(cappedLines)}`
        )
      }
      if (loopExe !== null) {
        const panic = await relay(loopExe, "panic", { dir: at("panic") })
        const restore =
          "\x18\x1b[?2026l\x1b_Ga=d,d=I,i=1,q=2\x1b\\\x1b[<u\x1b[?2004l\x1b[0m\x1b[?25h\x1b[?1049l"
        const afterPanic = panic.out.slice(panic.out.lastIndexOf("<panic>") + "<panic>".length)
        check(
          "term-io: a panic in the tenth render leaves the restore string as the last bytes and the termios as it was",
          panic.status === 1 &&
            panic.err.includes("index out of range: 10 >= 3") &&
            panic.out.includes("<panic>") &&
            afterPanic === restore &&
            panic.sameStty,
          `${said(panic)}\nafter <panic>: ${JSON.stringify(afterPanic)}\nwant: ${JSON.stringify(restore)}`
        )
        // With mouse and focus reports on, the restore string turns them off
        // too: pixel mouse (1016) first, then SGR (1006) and the mode, before
        // paste and focus. A terminal that answers the cell size only after the
        // probe has 1016 turned on late, and the restore string must follow it.
        const cellSize = "\x1b[6;20;10t\x1b[4;480;800t"
        const mouseRestore =
          "\x18\x1b[?2026l\x1b_Ga=d,d=I,i=1,q=2\x1b\\\x1b[<u\x1b[?1016l\x1b[?1006l\x1b[?1003l\x1b[?2004l\x1b[?1004l\x1b[0m\x1b[?25h\x1b[?1049l"
        for (const [when, options] of [
          ["in the probe", {}],
          [
            "after the probe",
            { reply: KITTY_REPLY.replace(cellSize, ""), keys: [{ afterFrames: 3, bytes: "\x1b[6;20;10t" }] },
          ],
        ]) {
          const r = await relay(loopExe, "panic-mouse", {
            dir: at(`panic-mouse-${when.replaceAll(" ", "-")}`),
            ...options,
          })
          const after = r.out.slice(r.out.lastIndexOf("<panic>") + "<panic>".length)
          check(
            `term-io: a panic with mouse and focus reports on, the cell size answered ${when}, turns them off`,
            r.status === 1 && r.out.includes("<panic>") && after === mouseRestore && r.sameStty,
            `${said(r)}\nafter <panic>: ${JSON.stringify(after)}\nwant: ${JSON.stringify(mouseRestore)}`
          )
        }

        const throttle = await relay(loopExe, "throttle", {
          dir: at("throttle"),
          link: { rttMs: 60, bytesPerSec: 300000 },
          keys: [
            { afterFrames: 30, bytes: "k" },
            { afterFrames: 90, bytes: "q" },
          ],
          timeoutMs: 60000,
        })
        const tier = /tier (\d+) (\d+)/.exec(throttle.out)
        const keyNs = /key (\d+)/.exec(throttle.out)
        const peak = /peak (\d+) B\/s cost (\S+) ms/.exec(throttle.out)
        const final = /final (\d+) B\/s/.exec(throttle.out)
        const latencyMs =
          keyNs === null || throttle.keySentNs.length === 0
            ? -1
            : Number(BigInt(keyNs[1]) - throttle.keySentNs[0]) / 1e6
        const linkMs = (throttle.maxFrameBytes * 1000) / 300000
        const measured = `final ${final?.[1]} B/s, peak ${peak?.[1]} B/s, peak cost ${peak?.[2]} ms, largest frame ${throttle.maxFrameBytes} bytes (${Math.round(linkMs)} ms on the link)`
        // The limit is `RateOptions.maxUnacked`, 1 unless a program asks for 2;
        // the relay counts it, as the program cannot see past its own gate.
        check(
          "term-io: over a 60 ms, 300 kB/s link the tier falls, no more frames go unacknowledged than the limit of one, and a key reaches update within 250 ms",
          throttle.status === 0 &&
            tier !== null &&
            Number(tier[2]) < Number(tier[1]) &&
            throttle.maxUnacked <= 1 &&
            latencyMs >= 0 &&
            latencyMs < 250,
          `${said(throttle)}\ntier ${tier?.slice(1)}, relay saw ${throttle.maxUnacked} unacknowledged, key latency ${latencyMs} ms, ${measured}`
        )
        // The estimate on the last frame, once the tier has fallen and the frames
        // have been 1.5 kB for about 12 s (so `q` comes after 90 frames, not
        // sooner): the round trip is most of each answer's wait, so an
        // estimator that divides bytes by the whole trip drifts down towards
        // bytes over the round trip, far under the link. term-rate keeps what
        // the large frames measured until a sample replaces it or the trips
        // contradict it. A send time taken after the write, which blocks while
        // the link drains, leaves the transmission out and reads several times
        // the rate.
        check(
          "term-io: over a 300 kB/s link the bandwidth estimate on the last, small frames is within 0.5×–2× of the link's",
          final !== null && Number(final[1]) >= 150000 && Number(final[1]) <= 600000,
          `${said(throttle)}\n${measured}`
        )
        // A write the link holds back for over a second is not the frame's cost.
        check(
          "term-io: a frame's cost excludes its write: under 25 ms while the link needs over 250 ms for the largest frame",
          peak !== null && Number(peak[2]) < 25 && linkMs > 250,
          `${said(throttle)}\n${measured}`
        )

        // Answers the program did not wait for: the probe's, after its timeout,
        // and a second DA1 and cell size mid-run. None reaches `update`; a cell
        // size the probe missed is learned.
        for (const [name, silent, extra] of [
          ["after the probe timed out", true, KITTY_REPLY],
          ["after DA1", false, "\x1b[?62;52;c\x1b[6;20;10t\x1bP>|kitty(0.49.2)\x1b\\\x1b[?2026;2$y"],
        ]) {
          const r = await relay(loopExe, "throttle", {
            dir: at(`replies-${silent ? "late" : "again"}`),
            ...(silent ? { reply: null } : {}),
            keys: [
              { afterFrames: 3, bytes: extra },
              { afterFrames: 8, bytes: "q" },
            ],
          })
          check(
            `term-io: a terminal's answers that arrive ${name} never reach update` +
              (silent ? ", and the cell size among them is learned" : ""),
            r.status === 0 &&
              r.out.includes("replies 0\n") &&
              (!silent || r.out.includes("cell 10\n")) &&
              r.sameStty,
            said(r)
          )
        }

        // The frame drawn as `q` arrives is answered 150 ms later: closing waits
        // for that answer in raw mode, so it is not echoed into the shell.
        const late = await relay(loopExe, "throttle", {
          dir: at("late-ack"),
          link: { rttMs: 150, bytesPerSec: 10000000 },
          keys: [{ afterFrames: 5, bytes: "q" }],
          lingerMs: 500,
        })
        const afterExit = late.out.slice(late.out.lastIndexOf("\x1b[?1049l"))
        check(
          "term-io: an acknowledgement still in flight when the program quits is read before raw mode ends, not echoed after it",
          late.status === 0 &&
            late.out.includes("\x1b[?1049l") &&
            !afterExit.includes("[0n") &&
            late.sameStty,
          `${said(late)}\nafter leaving the alternate screen: ${JSON.stringify(afterExit)}`
        )

        const watermark = await relay(loopExe, "watermark", { dir: at("watermark") })
        check(
          "term-io: the key state is watermarked once a frame's answer is in, and not after a second without one",
          watermark.status === 0 &&
            watermark.out.includes("answered true watermarked true then false") &&
            watermark.sameStty,
          said(watermark)
        )

        // Each backend's resident memory at frame 50 and at frame 250; 0.27 MB a
        // frame over the 200 between is 54 MB, and the bound is 8.
        const boundKb = 8 * 1024
        const runs = [
          ["kitty", "rss"],
          ["sixel", "rss"],
          ["halfblock", "rss"],
          ["ascii", "rss"],
          ["kitty", "rss-leak"],
        ]
        const rssRuns = await Promise.all(
          runs.map(([backend, mode]) =>
            relay(loopExe, mode, {
              dir: at(`${mode}-${backend}`),
              env: { NISH_TERM_GRAPHICS: backend },
              rssAt: [50, 250],
              keys: [{ afterFrames: 250, bytes: "q" }],
              timeoutMs: 60000,
            })
          )
        )
        // The `GRAPHICS_*` each name forces, which the program prints as `backend N`.
        const graphics = { ascii: 0, halfblock: 1, sixel: 2, kitty: 3 }
        runs.forEach(([backend, mode], i) => {
          const r = rssRuns[i]
          const used = /backend (\d+)/.exec(r.out)
          const grew =
            r.rss.length === 2 && r.rss.every((s) => s.kb > 0) ? r.rss[1].kb - r.rss[0].kb : Number.NaN
          const leaks = mode === "rss-leak"
          check(
            leaks
              ? `term-io: a ${backend} present loop that keeps 0.27 MB a frame grows past the 8 MB bound`
              : `term-io: a ${backend} present loop of 250 frames draws with ${backend} and grows less than 8 MB`,
            r.status === 0 &&
              r.out.includes("frames 250") &&
              used !== null &&
              Number(used[1]) === graphics[backend] &&
              (leaks ? grew > boundKb : grew < boundKb),
            `${said(r)}\nrss ${JSON.stringify(r.rss)}`
          )
        })
        // `TerminalOptions.graphics` picks the backend as NISH_TERM_GRAPHICS
        // does, and the variable, when it is set, wins over it.
        const [optioned, overruled] = await Promise.all([
          relay(loopExe, "graphics-halfblock", { dir: at("graphics-option") }),
          relay(loopExe, "graphics-halfblock", {
            dir: at("graphics-env"),
            env: { NISH_TERM_GRAPHICS: "ascii" },
          }),
        ])
        check(
          'term-io: TerminalOptions.graphics "halfblock" draws in half-blocks on a kitty terminal',
          optioned.status === 0 && optioned.out.includes("backend 1"),
          said(optioned)
        )
        check(
          "term-io: NISH_TERM_GRAPHICS=ascii wins over TerminalOptions.graphics",
          overruled.status === 0 && overruled.out.includes("backend 0"),
          said(overruled)
        )
      }
      // `nish break` on a terminal: Enter leaves the title, Space serves, F3 the
      // stats, p and q pause and leave the level, q quits, each with the screen
      // restored and the termios as it was. F6 changes the graphics setting and
      // keeps the terminal open; F4 closes it and opens it again with the new rate,
      // on whichever scene was showing.
      // A third element is the least gap in milliseconds after the key before.
      // The game steps 120 times a second whatever the frame rate, and the rate
      // starts at the best tier and falls under load, so a count of frames is no
      // measure of game time: the Space that starts play waits out the title's
      // 1 s outro after Enter (OUTRO_STEPS), and two taps of one key are spaced
      // past KeyState's 700 ms, inside which the second is a repeat the game
      // ignores.
      const wallKeys = (...keys) =>
        keys.map(([afterFrames, bytes, afterMs]) => ({ afterFrames, bytes, afterMs }))
      const OUTRO_GAP_MS = 1300
      const TAP_GAP_MS = 1000
      // Keys after a wait would otherwise go out together, into one step.
      const STEP_GAP_MS = 250
      // The cells `out` leaves on the screen by its `n`th frame (`CSI 5 n`): plays
      // cursor moves, SGR and text, starts afresh at each `?1049h`, skips the rest.
      const escByte = "\u001b"
      const TOKENS = new RegExp(
        String.raw`${escByte}\[([0-9;?>$]*)([A-Za-z@])|${escByte}[P_\]][^${escByte}]*${escByte}\\|${escByte}.|([^${escByte}]+)`,
        "gs"
      )
      const wallCells = (out, n) => {
        const cells = new Map()
        let [row, col, sgr, seen] = [1, 1, "", 0]
        for (const m of out.matchAll(TOKENS)) {
          if (m[3] !== undefined) {
            for (const ch of m[3].replaceAll("\n", "")) {
              cells.set(`${row};${col++}`, sgr + ch)
            }
          } else if (m[2] === "H") {
            const [r, c] = (m[1] || "1;1").split(";")
            ;[row, col] = [Number(r) || 1, Number(c) || 1]
          } else if (m[2] === "m") {
            sgr = m[1] === "0" ? "" : m[1]
          } else if (m[2] === "h" && m[1] === "?1049") {
            cells.clear()
          } else if (m[2] === "n" && m[1] === "5" && ++seen === n) {
            break
          }
        }
        return cells
      }
      // The share of `a`'s cells in its top `rows` rows that `b` has the same,
      // above the toast and the reopening's note at the bottom.
      const wallSame = (a, b, rows) => {
        const top = [...a].filter(([k]) => Number(k.split(";")[0]) <= rows)
        return top.filter(([k, v]) => b.get(k) === v).length / Math.max(top.length, 1)
      }
      // The relay keeps only the last megabyte, a fraction of one kitty frame at this
      // size: the play run looks for the image's deletion at close, and the reopen runs
      // draw in ascii, whose frames are small enough to keep both openings. The stage
      // run pauses before F4 so the reopened stage can be held to the one it left;
      // 120 frames is past the title's outro at any rate the relay draws. The play and
      // stage runs skip the opening (the wall being carved) with a space at frame 2,
      // so the title is up by frame 5. Each run keeps its settings in a config
      // directory of its own, never the real `~/.config/nish/break`.
      const configs = [0, 1, 2].map(() => fs.mkdtempSync(path.join(os.tmpdir(), "nish-break-config-")))
      const [played, reopened, staged] = await Promise.all([
        relay(NISH, "break", {
          dir: at("wall-play"),
          env: { XDG_CONFIG_HOME: configs[0] },
          keys: wallKeys(
            [2, " "],
            [6, "\r"],
            [123, " ", OUTRO_GAP_MS],
            [128, "\x1bOR", STEP_GAP_MS],
            [133, "p", STEP_GAP_MS],
            [138, "q", STEP_GAP_MS],
            [153, "q", TAP_GAP_MS]
          ),
          timeoutMs: 30000,
        }),
        relay(NISH, "break", {
          dir: at("wall-reopen"),
          env: { NISH_TERM_GRAPHICS: "ascii", XDG_CONFIG_HOME: configs[1] },
          keys: wallKeys([3, "\x1b[17~"], [10, "\x1bOS"], [30, "q"]),
          timeoutMs: 30000,
        }),
        relay(NISH, "break", {
          dir: at("wall-stage"),
          env: { NISH_TERM_GRAPHICS: "ascii", XDG_CONFIG_HOME: configs[2] },
          keys: wallKeys(
            [2, " "],
            [6, "\r"],
            [123, " ", OUTRO_GAP_MS],
            [133, "p", STEP_GAP_MS],
            [143, "\x1bOS", STEP_GAP_MS],
            [173, "q", TAP_GAP_MS],
            [183, "q", TAP_GAP_MS],
            [193, "q", TAP_GAP_MS]
          ),
          timeoutMs: 30000,
        }),
      ]).finally(() => {
        for (const config of configs) {
          fs.rmSync(config, { recursive: true, force: true })
        }
      })
      const restored = (r) => r.status === 0 && r.sameStty && r.out.endsWith("\x1b[?1049l") && r.err === ""
      check(
        "nish break on a terminal: draws kitty images, and q quits with the screen restored, exit 0",
        restored(played) && played.out.includes("\x1b_Ga=d,d=I,i=1"),
        said(played)
      )
      check(
        "nish break on a terminal: F6 keeps it open and F4 opens it again, exit 0",
        restored(reopened) && reopened.out.split("\x1b[?1049h").length === 3,
        said(reopened)
      )
      const opened = staged.out.lastIndexOf("\x1b[?1049h")
      const leftAt = staged.out.slice(0, opened).split("\x1b[5n").length - 1
      const [title, paused, back] = [5, leftAt, leftAt + 3].map((n) => wallCells(staged.out, n))
      const [asTitle, asPaused] = [wallSame(paused, title, 40), wallSame(paused, back, 40)]
      const seen = `${said(staged)}\nthe paused screen matches the title in ${asTitle.toFixed(3)}, the reopened in ${asPaused.toFixed(3)}`
      check(
        "nish break on a terminal: Enter leaves the title card for the stage",
        restored(staged) && staged.out.split("\x1b[?1049h").length === 3 && paused.size > 0 && asTitle < 0.5,
        seen
      )
      check(
        "nish break on a terminal: F4 on the stage opens it again on the same stage, as it was",
        restored(staged) && staged.out.split("\x1b[?1049h").length === 3 && asPaused > 0.9,
        seen
      )
    }
  }

  // The same two reading programs as `--profile wasi` builds under Node's WASI,
  // where `readStdin` reads without asking whether stdin is ready (runtime-term.c) and the terminal
  // questions answer "not a terminal", so the native expected lines hold; and a
  // `waitStdin(0)`, which there polls for 10 ms rather than not at all.
  if (dealtHere("termWasi")) {
    if (WASI_SYSROOT && has("wasm-ld")) {
      const wasiDir = path.join(buildDir, "term_wasi")
      fs.rmSync(wasiDir, { recursive: true, force: true })
      fs.mkdirSync(wasiDir, { recursive: true })
      // `waitStdin(0)` with bytes already waiting, which a poll with no wait
      // under Node's WASI would answer false.
      fs.writeFileSync(
        path.join(wasiDir, "term_wait0.ts"),
        "export const main = (): i32 => {\n  console.log(waitStdin(0));\n  return 0;\n};\n"
      )
      for (const [name, feed, want] of [
        ["term_calls", "printf abcd", "4\ntrue\nfalse\nfalse\n2 -25 0\n-25\n0\n"],
        ["term_import", "head -c 1000 /dev/zero", "-25\n1000\n"],
        ["term_wait0", "printf abcd", "true\n"],
        ["term_restore", "true", "-25 0 -25 -7\n"],
      ]) {
        const wasm = path.join(wasiDir, `${name}.wasm`)
        const built = spawnNish(
          [
            path.join(name === "term_wait0" ? wasiDir : casesDir, `${name}.ts`),
            "-o",
            wasiDir + path.sep,
            "--link",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const ran =
          built.status === 0
            ? spawnSync(
                "sh",
                ["-c", `${feed} | { sleep 0.2; exec node --no-warnings examples/wasi-host.mjs "$0"; }`, wasm],
                {
                  cwd: root,
                  encoding: "utf8",
                }
              )
            : built
        let what = "reads piped stdin and answers -25 for the terminal, as natively"
        if (name === "term_wait0") {
          what = "waitStdin(0) sees bytes already piped"
        } else if (name === "term_restore") {
          what = 'setTerminalRestore answers -25, 0 for "" and -7 past the cap, as natively off a terminal'
        }
        check(
          `${name}: under the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) ${what}`,
          built.status === 0 && ran.status === 0 && ran.stdout === want,
          shown(ran)
        )
      }
    } else {
      skip(
        `skipped: term_calls, term_import, term_wait0, term_restore: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi builds of the stdin readers are not run`
      )
    }
  }
}

export const spawnFdsSections = () => {
  // `spawnWithFds` under the prelude, by its global spelling: it starts a child
  // as `spawn` does, so it throws, naming itself, for `spawn`'s reason
  // (`tests/cases/spawn_fds_child` is the native half). `--emit-ts` imports it
  // from `nish/runtime`, which throws the same way, as it imports `spawnPiped`:
  // without its `AMBIENT_NAMES` entry the module calls a global Node never had.
  if (picks("spawnFds") && (!only || "spawn_fds".includes(only))) {
    const fdsDir = path.join(buildDir, "spawn-fds-prelude")
    fs.mkdirSync(fdsDir, { recursive: true })
    const entry = path.join(fdsDir, "spawn-with-fds.ts")
    fs.writeFileSync(entry, 'export const main = (): i32 => spawnWithFds(["true"], [0]);\n')
    const loud = runUnderPrelude(entry, [])
    check(
      "spawn_fds: under the prelude spawnWithFds fails loudly rather than answering",
      loud.status !== 0 && loud.stderr.includes("`spawnWithFds` has no synchronous reading under Node"),
      shown(loud)
    )
    const emitted = path.join(fdsDir, "emitted")
    fs.rmSync(emitted, { recursive: true, force: true })
    const ts = spawnNish([entry, "--emit-ts", emitted], { cwd: root, encoding: "utf8" })
    const module = path.join(emitted, "spawn-with-fds.ts")
    const text = ts.status === 0 && fs.existsSync(module) ? fs.readFileSync(module, "utf8") : ""
    check(
      "spawn_fds: --emit-ts imports spawnWithFds from nish/runtime",
      text.startsWith('import { spawnWithFds } from "nish/runtime"\n'),
      `exit ${ts.status}\n${ts.stderr}\n${text}`
    )
  }

  // `misuse` from `nish:panic`, by how its import is spelled and by what a
  // module's own `misuse` is not. `--emit-ts` renames every `misuse` specifier
  // to `nish/runtime`'s `panic` (`misuseImports` in src/emit-ts/edits.ts) and
  // writes the calls as spelled, so the module runs under Node and stops as
  // `panic` does. An alias ends a path and is an allowed site, so a caller of a
  // certain `misuse` lists none; a function named `misuse` is an ordinary call
  // on both counts, and `--emit-ts` does not take it for the builtin and stub
  // the generic bodies that call it.
  if (picks("misuse") && (!only || "misuse".includes(only))) {
    const dir = path.join(buildDir, "misuse-checks")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const write = (name, text) => {
      const file = path.join(dir, name)
      fs.writeFileSync(file, text)
      return file
    }
    const pickBody = (name, call) =>
      `export const ${name} = (mode: i32): i32 => {\n  if (mode === 0) return 10;\n  ${call}("${name}: mode is 0");\n};\n`

    write("plain.ts", `import { misuse } from "nish:panic";\n\n${pickBody("pickPlain", "misuse")}`)
    write("renamed.ts", `import { misuse as bad } from "nish:panic";\n\n${pickBody("pickRenamed", "bad")}`)
    const entry = write(
      "app.ts",
      'import { misuse, misuse as worse } from "nish:panic";\n' +
        'import { pickPlain } from "./plain";\n' +
        'import { pickRenamed } from "./renamed";\n\n' +
        pickBody("pickBoth", "misuse") +
        pickBody("pickWorse", "worse") +
        "\nexport const main = (): i32 => {\n" +
        "  console.log(pickPlain(0) + pickRenamed(0) + pickBoth(0) + pickWorse(0));\n" +
        "  console.log(pickRenamed(1));\n  return 0;\n};\n"
    )
    const emitted = path.join(dir, "emitted")
    const ts = spawnNish([entry, "--emit-ts", emitted], { cwd: root, encoding: "utf8" })
    const panicImport = (name) => {
      const file = path.join(emitted, name)
      const text = ts.status === 0 && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
      return text.split("\n").filter((line) => line.includes("panic"))
    }
    const imports = {
      "plain.ts": 'import { panic as misuse } from "nish/runtime";',
      "renamed.ts": 'import { panic as bad } from "nish/runtime";',
      "app.ts": 'import { panic as misuse, panic as worse } from "nish/runtime";',
    }
    for (const [name, want] of Object.entries(imports)) {
      check(
        `misuse: --emit-ts writes ${name}'s nish:panic import as ${want}`,
        JSON.stringify(panicImport(name)) === JSON.stringify([want]),
        `exit ${ts.status}\n${ts.stderr}\n${panicImport(name).join("\n")}`
      )
    }
    const run = spawnSync("node", [...emitTsNodeFlags, path.join(emitted, "entry.ts")], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "misuse: the --emit-ts module runs under Node and a broken contract stops it as panic does",
      run.status === 1 && run.stdout === "40\n" && run.stderr.includes("pickRenamed: mode is 0"),
      shown(run)
    )

    const alias = write(
      "alias.ts",
      'import { misuse as m } from "nish:panic";\n\n' +
        pickBody("pick", "m") +
        "\nexport const main = (): i32 => pick(2);\n"
    )
    const aliasPanics = path.join(dir, "alias.panics.json")
    const aliased = spawnNish(
      [alias, "-o", path.join(dir, "alias.ll"), "--deny-panics", "--emit-panics", aliasPanics],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const sites = (file) =>
      fs.existsSync(file)
        ? Object.fromEntries(
            JSON.parse(fs.readFileSync(file, "utf8")).functions.map((f) => [f.name, f.panics])
          )
        : {}
    const aliasSites = aliased.status === 0 ? sites(aliasPanics) : {}
    check(
      "misuse: an alias of misuse ends a path and is an allowed site, and a caller of a certain one lists none",
      aliased.status === 0 &&
        JSON.stringify(aliasSites.pick) === '[{"kind":"misuse","line":5,"column":3,"allowed":true}]' &&
        JSON.stringify(aliasSites.main) === "[]",
      `${shown(aliased)}\n${JSON.stringify(aliasSites)}`
    )

    const ordinary = write(
      "ordinary.ts",
      "const misuse = (message: string): i32 => message.length;\n\n" +
        pickBody("pick", "misuse") +
        "\nexport const main = (): i32 => pick(0);\n"
    )
    const notEnded = spawnNish([ordinary, "-o", path.join(dir, "ordinary.ll")], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "misuse: a path that ends in a module's own misuse has not ended",
      notEnded.status === 1 && notEnded.stderr.includes("must return a value of type i32 on every path"),
      shown(notEnded)
    )
    const own = write(
      "own.ts",
      "const misuse = (message: string): void => {\n  panic(message);\n};\n\n" +
        'const pick = (mode: i32): i32 => {\n  if (mode !== 0) misuse("pick: mode is 0");\n  return 10;\n};\n\n' +
        "export const main = (): i32 => pick(0);\n"
    )
    const ownPanics = path.join(dir, "own.panics.json")
    const owned = spawnNish(
      [own, "-o", path.join(dir, "own.ll"), "--allow-panics", "--emit-panics", ownPanics],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const ownSites = owned.status === 0 ? sites(ownPanics) : {}
    check(
      "misuse: a call to a module's own misuse is an ordinary call, not an allowed site",
      owned.status === 0 &&
        !JSON.stringify(ownSites).includes('"misuse","line"') &&
        JSON.stringify(ownSites.pick) ===
          '[{"kind":"call","line":6,"column":19,"callee":"misuse","via":"panic"}]',
      `${shown(owned)}\n${JSON.stringify(ownSites)}`
    )

    const generic = write(
      "generic.ts",
      "const misuse = (message: string): i32 => message.length;\n\n" +
        'const viaMisuse = <T>(x: T): i32 => {\n  return misuse("never");\n};\n\n' +
        'class Box<T> {\n  viaMisuse(): i32 {\n    return misuse("never");\n  }\n}\n\n' +
        'export const main = (): i32 => {\n  console.log(misuse("four"));\n  return 0;\n};\n'
    )
    const genericOut = path.join(dir, "generic-emitted")
    const gts = spawnNish([generic, "--emit-ts", genericOut], { cwd: root, encoding: "utf8" })
    const genericFile = path.join(genericOut, "generic.ts")
    const genericText =
      gts.status === 0 && fs.existsSync(genericFile) ? fs.readFileSync(genericFile, "utf8") : ""
    check(
      "misuse: --emit-ts writes a generic body that calls a module's own misuse as spelled, not as a stub",
      genericText.split('return misuse("never");').length === 3 &&
        !genericText.includes("a generic no instance reaches"),
      `exit ${gts.status}\n${gts.stderr}\n${genericText}`
    )

    const astRun = spawnNish([alias, "--emit-ast", "--deny-misuse"], { cwd: root, encoding: "utf8" })
    check(
      "misuse: --emit-ast refuses --deny-misuse, which reports on a checked program, with exit 2",
      astRun.status === 2 && astRun.stderr.includes("`--deny-misuse` reports on a checked program"),
      shown(astRun)
    )

    const misuseCase = path.join(root, "tests/cases/misuse_panic.ts")
    const irOf = (extra) => {
      const out = path.join(dir, `misuse_panic${extra.length}.ll`)
      const built = spawnNish([misuseCase, "-o", out, "--allow-panics", ...extra], {
        cwd: root,
        encoding: "utf8",
      })
      return built.status === 0 && fs.existsSync(out)
        ? fs.readFileSync(out, "utf8")
        : `exit ${built.status}\n${built.stderr}`
    }
    const irPlain = irOf([])
    const irDenied = irOf(["--deny-misuse"])
    check(
      "misuse: --deny-misuse changes only the check: misuse_panic's IR is byte-identical with and without it",
      irPlain.startsWith("; ") && irPlain === irDenied,
      `${irPlain.slice(0, 400)}\n---\n${irDenied.slice(0, 400)}`
    )
  }
}

export const ioNishImportSections = () => {
  // ---- A `nish:` import is the same builtin, not another one -----------------------
  // The whole claim a builtin module makes: importing a name *renames* a builtin
  // rather than introducing one, so the program that imports and the program that
  // reaches for the global have to emit the same body. A golden cannot say that —
  // two goldens generated together only prove they were generated together — so
  // the two outputs are compared directly, with the one line that is allowed to
  // differ (the source file each was compiled from) taken out.
  // Both cases have to be in the run: a filter such as `port_` selects
  // `io_nish_import_global` alone, and the comparison would read a stale file or none.
  if (
    picks("nishImport") &&
    selectedCases.includes("io_nish_import") &&
    selectedCases.includes("io_nish_import_global")
  ) {
    const ir = (name) => {
      const file = caseLl(name)
      return fs.existsSync(file)
        ? stripHeader(fs.readFileSync(file, "utf8")).split(root).join("<root>").trim()
        : null
    }
    const imported = ir("io_nish_import")
    const global = ir("io_nish_import_global")
    check(
      "io_nish_import: the imported spelling emits the IR the global one does",
      imported !== null && imported === global,
      imported === null
        ? "(one of the two cases did not compile)"
        : `--- global\n${global}\n--- imported\n${imported}`
    )
  }
}

export const cliChecksSections = () => {
  if (dealtHere("cliChecks")) {
    // ---- The CLI contract checked in Nish ------------------------------------------------
    // `tests/nish/cli.ts` asks the questions the WP12 block below asks — the streams and
    // the exit-code bands, `--help` against a usage error, and one flat `--json` object
    // per diagnostic — from a *consumer written in the language*: it reads the objects
    // with `std/json`, the streams with `std/text` and reports through `std/testing`,
    // and it takes the version it expects from `package.json` with the same reader.
    //
    // Unlike the golden runner above this one runs in full, because it spawns eighteen
    // compilers rather than four hundred: the contract is what every wrapper depends on,
    // and a check of it that only CI runs is a check that rots. `npm run test:cli` is
    // the same pass by hand, and `build/nish-cli build/nish` points it at the
    // self-hosted compiler.
    if (!only || "nish-cli".includes(only) || "contract".includes(only)) {
      const irDir = path.join(buildDir, "nish-cli.ir") + path.sep
      const cliExe = path.join(buildDir, "nish-cli")
      const built = spawnNish([path.join("tests", "nish", "cli.ts"), "-o", irDir, "--link", cliExe], {
        cwd: root,
      })
      if (check("tests/nish/cli.ts compiles and links", built.status === 0, String(built.stderr))) {
        // cwd is the repository root: the harness addresses the compiler and
        // `package.json` by relative path, as the golden runner addresses the
        // corpus. Its one argument is the compiler to hold to the contract.
        const ran = spawnSync(cliExe, [path.relative(root, NISH)], { cwd: root, encoding: "utf8" })
        const report = String(ran.stdout)
        check(
          "a Nish program reading the CLI's own output agrees with its documented contract",
          ran.status === 0 && / 0 failed, /.test(report),
          report + String(ran.stderr)
        )
        // The program counts its own skips, and its report is shown only when it
        // fails, so each is passed on: a check it did not run is not proved here either.
        for (const [, reason] of report.matchAll(/^SKIP {2}(.*)$/gm)) {
          skip(`nish-cli: ${reason}`)
        }
      }
    }

    // The `.d.ts` files the two interop sections below write, as `{ stem, file }`.
    // Each section queues its files where it used to spawn tsc on them, and all of
    // them are checked together after the second section (tests/typecheck.js).
    const declarationsForTsc = []

    // ---- WP8: interop ------------------------------------------------------------------
    // runtime/nish.h is the public C ABI; --emit-header / --emit-dts / --emit-napi derive
    // host-side declarations from the same checked program the IR came from. Checks:
    //   - every function in the compiler's runtime table (what `--runtime-decls` declares)
    //     has a prototype in nish.h, and the header is clean under -Wall -Wextra -Werror as
    //     C11 and as C++
    //   - generated headers compile under the same flags and link a C driver (including a
    //     function named `double`, bound through NISH_SYMBOL), strings map to nish_str, and
    //     --strict-exports hides internal functions
    //   - the generated .d.ts type-checks with tsc (queued, and checked with interop_rng's
    //     after that section); string functions are commented out
    //   - the N-API shim compiles warning-free, builds into a .node addon with the napi
    //     profile, loads in Node, type-checks its arguments, and agrees with the wasm build
    //     of the same module (skipped when the Node headers are not installed)
    if (!only || "interop".includes(only)) {
      const interopDir = path.join(buildDir, "interop")
      fs.mkdirSync(interopDir, { recursive: true })
      const runtimeDir = path.join(root, "runtime")
      const publicHeader = fs.readFileSync(path.join(runtimeDir, "nish.h"), "utf8")
      // The table is the compiler's own: `--runtime-decls` declares every runtime
      // function whether or not the module calls it, so its `declare` lines are
      // `src/codegen/runtime.ts` as the compiler under test was built from it. An LLVM
      // intrinsic is not the runtime's and is never declared there.
      const declsLl = path.join(interopDir, "runtime_decls.ll")
      const decls = spawnNish([path.join(casesDir, "string_params.ts"), "--runtime-decls", "-o", declsLl], {
        cwd: root,
        encoding: "utf8",
      })
      const declared =
        decls.status === 0
          ? [...fs.readFileSync(declsLl, "utf8").matchAll(/^declare .*?@(nish_\w+)\(/gm)].map((m) => m[1])
          : []
      const runtimeNames = [...declared, "nish_alloc_struct"]
      const undeclared = runtimeNames.filter((n) => !new RegExp(`\\b${n}\\s*\\(`).test(publicHeader))
      check(
        `nish.h declares every function the runtime table does (${runtimeNames.length}) and the arena global`,
        declared.length > 0 &&
          undeclared.length === 0 &&
          publicHeader.includes("extern NISH_TLS struct nish_arena nish_arena;"),
        declared.length === 0
          ? `--runtime-decls declared nothing:\n${decls.stderr}`
          : `missing: ${undeclared.join(", ")}`
      )
      // WP20 T0: `NISH_TLS` is the storage class of the arena, and a host that
      // includes this header has to agree with the runtime about it. The macro is
      // defined in three places that are one contract — the header a host reads,
      // and the two runtimes — so the three spellings are compared rather than
      // trusted.
      const tlsMacro = /#ifdef NISH_THREADS\n#define NISH_TLS _Thread_local\n#else\n#define NISH_TLS\n#endif/
      const tlsSources = ["nish.h", "runtime.c", "runtime-wasm.c"]
      const withoutMacro = tlsSources.filter(
        (f) => !tlsMacro.test(fs.readFileSync(path.join(runtimeDir, f), "utf8"))
      )
      check(
        "NISH_TLS is defined the same way in nish.h, runtime.c and runtime-wasm.c",
        withoutMacro.length === 0,
        `missing or different in: ${withoutMacro.join(", ")}`
      )

      const strictC = [
        "-std=c11",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-Wno-override-module",
        `-I${runtimeDir}`,
        `-I${interopDir}`,
      ]
      /** Compile <src> to build/test/interop/<stem>.ll (or <stem>/ for a multi-module program) plus the requested sidecars. */
      const emit = (src, extra, stem = path.basename(src, ".ts"), multi = false) => {
        const out = multi ? path.join(interopDir, stem) + path.sep : path.join(interopDir, `${stem}.ll`)
        const r = spawnNish([src, "-o", out, ...extra], { cwd: root })
        return { stem, status: r.status, stderr: String(r.stderr) }
      }
      const sidecar = (stem, ext) => path.join(interopDir, `${stem}.${ext}`)

      // Headers.
      const add = emit("examples/add.ts", [
        "--emit-header",
        sidecar("add", "h"),
        "--emit-dts",
        sidecar("add", "d.ts"),
        "--emit-napi",
        sidecar("add", "napi.c"),
      ])
      check(
        "--emit-header/--emit-dts/--emit-napi write their files",
        add.status === 0 && ["h", "d.ts", "napi.c"].every((e) => fs.existsSync(sidecar("add", e))),
        add.stderr
      )
      const addHeader = fs.existsSync(sidecar("add", "h")) ? fs.readFileSync(sidecar("add", "h"), "utf8") : ""
      check(
        "add.h declares `nish_result_i32_i32_word add(int32_t a, int32_t b);` with guards and nish.h",
        addHeader.includes("nish_result_i32_i32_word add(int32_t a, int32_t b);") &&
          addHeader.includes("#ifndef NISH_ADD_H") &&
          addHeader.includes('#include "nish.h"') &&
          addHeader.includes('extern "C"'),
        addHeader
      )

      const strings = emit("examples/strings.ts", [
        "--emit-header",
        sidecar("strings", "h"),
        "--emit-dts",
        sidecar("strings", "d.ts"),
        "--emit-napi",
        sidecar("strings", "napi.c"),
      ])
      const stringsHeader = strings.status === 0 ? fs.readFileSync(sidecar("strings", "h"), "utf8") : ""
      check(
        "strings.h maps string to `nish_str *` (const parameters) and boolean to bool",
        stringsHeader.includes("nish_str *pick(bool flag, const nish_str *a, const nish_str *b);") &&
          stringsHeader.includes("int32_t len2(const nish_str *s);"),
        stringsHeader || strings.stderr
      )

      // The arrays sidecars are written here rather than beside their own checks
      // (further down, "arrays and strings across the boundary") because the N-API
      // compile loop below covers all three stems and only sees a file that already
      // exists. Emitted late, `arrays.napi.c` was silently skipped on a clean
      // build/ and compiled the *previous* run's copy on a dirty one.
      const arrays = emit("examples/arrays.ts", [
        "--emit-header",
        sidecar("arrays", "h"),
        "--emit-dts",
        sidecar("arrays", "d.ts"),
        "--emit-napi",
        sidecar("arrays", "napi.c"),
      ])

      // A `readonly T[]` parameter *declares* the `const` that the whole-program
      // fixpoint otherwise has to prove, and the comment above the prototype shows
      // the annotation that earned it. The mutable `fill` beside it is the control:
      // it writes, so it stays `nish_array *` and its comment stays `number[]`.
      const readonlyArrays = emit("tests/cases/arr_readonly_header.ts", [
        "--emit-header",
        sidecar("arr_readonly_header", "h"),
      ])
      const readonlyHeader =
        readonlyArrays.status === 0 ? fs.readFileSync(sidecar("arr_readonly_header", "h"), "utf8") : ""
      check(
        "a `readonly T[]` parameter is `const nish_array *`, and the comment shows the annotation that promised it",
        readonlyHeader.includes("/* sum(xs: readonly number[]): number -- xs: int32_t elements */") &&
          readonlyHeader.includes("int32_t sum(const nish_array *xs);") &&
          readonlyHeader.includes("/* fill(xs: number[], v: number): void -- xs: int32_t elements */") &&
          readonlyHeader.includes("void fill(nish_array *xs, int32_t v);"),
        readonlyHeader || readonlyArrays.stderr
      )

      // The `const` survives an escape. `writesThrough` is a may-write that every
      // escape sets, so a `readonly` parameter that is returned or stored in a field
      // would lose its `const` if the header consulted the fixpoint for one — and
      // for a while the disagreement aborted the compile with exit 70 instead.
      const escaped = emit("tests/cases/arr_readonly_escape.ts", [
        "--emit-header",
        sidecar("arr_readonly_escape", "h"),
      ])
      const escapedHeader =
        escaped.status === 0 ? fs.readFileSync(sidecar("arr_readonly_escape", "h"), "utf8") : ""
      check(
        "a `readonly T[]` that escapes (returned, stored in a field) keeps its `const`, and compiling it is not an internal error",
        escaped.status === 0 &&
          escapedHeader.includes("const nish_array *first(const nish_array *xs);") &&
          escapedHeader.includes("int32_t hold(const nish_array *xs);") &&
          escapedHeader.includes("int32_t touch(const nish_array *rows, int32_t v);"),
        escapedHeader || escaped.stdout + escaped.stderr
      )

      // A returned `readonly T[]` is `const` too: it may be a constant table, whose
      // header and data are in read-only memory, so a host handed a writable
      // pointer to it would fault on the first store.
      const tableSrc = path.join(interopDir, "const_table_return.ts")
      fs.writeFileSync(
        tableSrc,
        "const TAB: readonly u8[] = [1, 2, 3];\nexport const table = (): readonly u8[] => TAB;\nexport const at = (i: u8): u8 => TAB[i % 3];\n"
      )
      const tableEmit = emit(tableSrc, ["--emit-header", sidecar("const_table_return", "h")])
      const tableHeader =
        tableEmit.status === 0 ? fs.readFileSync(sidecar("const_table_return", "h"), "utf8") : ""
      check(
        "a function returning a constant table is `const nish_array *` in the C header",
        tableHeader.includes("const nish_array *table(void);") && !/^nish_array \*table/m.test(tableHeader),
        tableHeader || tableEmit.stdout + tableEmit.stderr
      )
      // The wasm typings hand the same table out as a Uint8Array the loader copies,
      // so a host's store into it never reaches the read-only data (#1640).
      const tableDts = emit(tableSrc, ["--emit-dts", sidecar("const_table_return", "d.ts")])
      const tableTypings =
        tableDts.status === 0 ? fs.readFileSync(sidecar("const_table_return", "d.ts"), "utf8") : ""
      check(
        "a function returning a constant table is `table(): Uint8Array` in the wasm typings",
        tableTypings.includes("  table(): Uint8Array;") && tableTypings.includes("  at(i: number): number;"),
        tableTypings || tableDts.stderr
      )
      if (tableDts.status === 0 && has("wasm-ld")) {
        const tableWasm = path.join(interopDir, "const_table_return.wasm")
        const tw = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("const_table_return", "ll"),
            "runtime/runtime-wasm.c",
            "-o",
            tableWasm,
            "--profile",
            "wasm",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const script = [
          'import { readFileSync } from "node:fs";',
          `const { load } = await import(${JSON.stringify(sidecar("const_table_return", "mjs"))});`,
          `const api = await load(readFileSync(${JSON.stringify(tableWasm)}));`,
          "const t = api.table(); t[0] = 9;",
          "console.log(t.constructor.name, Array.from(api.table()).join(','), api.at(4));",
        ].join("\n")
        const tr =
          tw.status === 0
            ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root, encoding: "utf8" })
            : null
        check(
          "wasm: a returned constant table is a copy, so a store into it leaves the table as it was",
          tr !== null && tr.stdout.trim() === "Uint8Array 1,2,3 2",
          tw.stderr + (tr ? tr.stdout + tr.stderr : "")
        )
      } else {
        skip("wasm: a returned constant table is a copy: wasm-ld is not installed")
      }

      // A `Secret` is opaque at the boundary, as a `Map` is: the header names its
      // struct and keeps the layout, so a C host holds the key's pointer but has no
      // field to read it through. A holder is opaque the same way, so a host cannot
      // allocate one and skip the constructor that sets its key. The wasm typings
      // and the N-API shim bridge no function that takes or returns either.
      const secretSrc = path.join(interopDir, "secret_export.ts")
      fs.writeFileSync(
        secretSrc,
        [
          'import { Secret, expose, secret, wipe } from "nish:secret";',
          "const width = (k: u8[]): i32 => toI32(k.length);",
          "export class Keyed {",
          "  readonly k: Secret<u8[]>;",
          "  constructor(n: i32) {",
          "    this.k = secret(new Array<u8>(n));",
          "  }",
          "  wipe(): void {",
          "    wipe(this.k);",
          "  }",
          "}",
          "export const make = (n: i32): Keyed => {",
          "  return new Keyed(n);",
          "};",
          "export const size = (h: Keyed): i32 => {",
          "  return expose(h.k, width);",
          "};",
          "export const measure = (s: Secret<u8[]>): i32 => {",
          "  return expose(s, width);",
          "};",
          "export const fresh = (n: i32): Secret<u8[]> => {",
          "  return secret(new Array<u8>(n));",
          "};",
          "",
        ].join("\n")
      )
      const secretOut = emit(secretSrc, [
        "--emit-header",
        sidecar("secret_export", "h"),
        "--emit-dts",
        sidecar("secret_export", "d.ts"),
        "--emit-napi",
        sidecar("secret_export", "napi.c"),
      ])
      const readSidecar = (ext) =>
        secretOut.status === 0 && fs.existsSync(sidecar("secret_export", ext))
          ? fs.readFileSync(sidecar("secret_export", ext), "utf8")
          : ""
      const secretHeader = readSidecar("h")
      const secretDts = readSidecar("d.ts")
      const secretNapi = readSidecar("napi.c")
      const secretDriver = path.join(interopDir, "secret_export_driver.c")
      fs.writeFileSync(secretDriver, '#include "secret_export.h"\nint main(void) { return 0; }\n')
      const secretCc = spawnSync("clang", [...strictC, "-fsyntax-only", secretDriver], { encoding: "utf8" })
      check(
        "nish:secret: --emit-header keeps a Secret and its holder opaque, and --emit-dts / --emit-napi bridge neither",
        secretOut.status === 0 &&
          secretHeader.includes("typedef struct nish_gen_Secret_arr_u8 nish_gen_Secret_arr_u8;") &&
          !secretHeader.includes("struct nish_gen_Secret_arr_u8 {") &&
          secretHeader.includes("typedef struct Keyed Keyed;") &&
          !secretHeader.includes("struct Keyed {") &&
          !secretHeader.includes("*k;") &&
          secretHeader.includes("int32_t measure(struct nish_gen_Secret_arr_u8 *s);") &&
          secretHeader.includes("struct nish_gen_Secret_arr_u8 *fresh(int32_t n);") &&
          secretHeader.includes("int32_t size(struct Keyed *h);") &&
          secretCc.status === 0 &&
          secretDts.includes("// make(n: number): Keyed  -- not exported to JS") &&
          secretDts.includes("// size(h: Keyed): number  -- not exported to JS") &&
          secretDts.includes("// measure(s: Secret$arr.u8): number  -- not exported to JS") &&
          secretDts.includes("// fresh(n: number): Secret$arr.u8  -- not exported to JS") &&
          secretNapi.includes("make(n: number): Keyed -- not bridged") &&
          secretNapi.includes("size(h: Keyed): number -- not bridged") &&
          secretNapi.includes("measure(s: Secret$arr.u8): number -- not bridged") &&
          secretNapi.includes("fresh(n: number): Secret$arr.u8 -- not bridged"),
        secretOut.stderr + secretCc.stderr + secretHeader + secretDts + secretNapi
      )

      const keyword = emit("tests/cases/export_fn.ts", ["--emit-header", sidecar("export_fn", "h")])
      const keywordHeader = keyword.status === 0 ? fs.readFileSync(sidecar("export_fn", "h"), "utf8") : ""
      check(
        'a function named `double` is declared as double_ bound with NISH_SYMBOL("double")',
        keywordHeader.includes('int32_t double_(int32_t n) NISH_SYMBOL("double");') &&
          keywordHeader.includes("int32_t next(int32_t n);"),
        keywordHeader || keyword.stderr
      )
      // WP15 §3: `internal` linkage is the default, so a non-exported function is
      // not a C-ABI symbol and must not be promised by the header either.
      check(
        "the header leaves the non-exported `helper` out by default",
        keyword.status === 0 && !keywordHeader.includes("helper"),
        keywordHeader || keyword.stderr
      )

      const strict = emit(
        "tests/cases/export_strict.ts",
        ["--strict-exports", "--emit-header", sidecar("export_strict", "h")],
        "export_strict"
      )
      const strictHeader = strict.status === 0 ? fs.readFileSync(sidecar("export_strict", "h"), "utf8") : ""
      check(
        "--strict-exports (the default, spelled out) keeps internal functions out of the header",
        strictHeader.includes("int32_t next(int32_t n);") && !strictHeader.includes("helper"),
        strictHeader || strict.stderr
      )

      // The other direction: --no-strict-exports puts every function back on the ABI,
      // so the header has to declare the ones it hid.
      const loose = emit(
        "tests/cases/export_strict.ts",
        ["--no-strict-exports", "--emit-header", sidecar("export_loose", "h")],
        "export_loose"
      )
      const looseHeader = loose.status === 0 ? fs.readFileSync(sidecar("export_loose", "h"), "utf8") : ""
      check(
        "--no-strict-exports puts the non-exported function back in the header",
        looseHeader.includes("int32_t next(int32_t n);") &&
          looseHeader.includes("int32_t helper(int32_t n);"),
        looseHeader || loose.stderr
      )

      // A header declares the exports of the files the build names, so math.ts is named too.
      const entry = emit(
        "examples/multi/main.ts",
        ["examples/multi/math.ts", "--emit-header", sidecar("multi", "h")],
        "multi",
        true
      )
      const entryHeader = entry.status === 0 ? fs.readFileSync(sidecar("multi", "h"), "utf8") : ""
      check(
        "the entry `export const main` is omitted; named modules are listed",
        !entryHeader.includes("main(") &&
          entryHeader.includes("nish_result_i32_i32_word square(int32_t n);") &&
          entryHeader.includes("/* examples/multi/math.ts */"),
        entryHeader || entry.stderr
      )

      // multi's `square` at its edge: 46340² is the last square that fits i32, so
      // 46340 is Ok and 46341 the overflow `Err(1)`; a negative n squares to Ok.
      const math = emit("examples/multi/math.ts", ["--emit-header", sidecar("multi_math", "h")], "multi_math")
      if (math.status === 0) {
        const mathDriver = path.join(interopDir, "multi_math_driver.c")
        fs.writeFileSync(
          mathDriver,
          [
            "#include <stdio.h>",
            '#include "multi_math.h"',
            "static void show(int32_t n) {",
            "  nish_result_i32_i32_word r = square(n);",
            '  printf("%d: %s %d\\n", n, r.ok ? "ok" : "err", r.ok ? r.as.value : r.as.error);',
            "}",
            "int main(void) {",
            "  show(46340);",
            "  show(46341);",
            "  show(-46340);",
            "  show(-7);",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const mathExe = path.join(interopDir, "multi_math_driver")
        const mathCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("multi_math", "ll"),
            path.join(runtimeDir, "runtime.c"),
            mathDriver,
            "-o",
            mathExe,
          ],
          { cwd: root }
        )
        const mathRun = mathCc.status === 0 ? spawnSync(mathExe, { encoding: "utf8" }) : null
        check(
          "multi's square answers Ok(46340²) at 46340, Err(1) at 46341 and Ok for a negative n",
          mathRun !== null &&
            mathRun.status === 0 &&
            mathRun.stdout === "46340: ok 2147395600\n46341: err 1\n-46340: ok 2147395600\n-7: ok 49\n",
          String(mathCc.stderr) + (mathRun ? mathRun.stdout + mathRun.stderr : "")
        )
      } else {
        check("examples/multi/math.ts compiles on its own with its header", false, math.stderr)
      }

      const cxx = spawnSync("clang", [
        "-std=c++17",
        "-x",
        "c++",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-fsyntax-only",
        path.join(runtimeDir, "nish.h"),
      ])
      const c11 = spawnSync("clang", [
        ...strictC,
        "-pedantic",
        "-fsyntax-only",
        "-x",
        "c",
        path.join(runtimeDir, "nish.h"),
      ])
      check(
        "nish.h compiles under -Wall -Wextra -Werror as C11 (-pedantic) and as C++17",
        cxx.status === 0 && c11.status === 0,
        String(cxx.stderr) + String(c11.stderr)
      )
      const wasmRt = spawnSync("clang", [
        "--target=wasm32-unknown-unknown",
        "-std=c11",
        "-Wall",
        "-Wextra",
        "-Werror",
        "-pedantic",
        "-mbulk-memory",
        "-fsyntax-only",
        path.join(runtimeDir, "runtime-wasm.c"),
      ])
      check(
        "runtime/runtime-wasm.c compiles for wasm32 under -std=c11 -Wall -Wextra -Werror -pedantic",
        wasmRt.status === 0,
        String(wasmRt.stderr)
      )

      for (const stem of ["add", "strings", "export_fn", "export_strict", "export_loose", "multi"]) {
        if (!fs.existsSync(sidecar(stem, "h"))) {
          continue
        }
        const r = spawnSync("clang", [...strictC, "-fsyntax-only", "-x", "c", sidecar(stem, "h")])
        check(`${stem}.h compiles under -std=c11 -Wall -Wextra -Werror`, r.status === 0, String(r.stderr))
      }

      // A C driver that calls through the generated header, including the keyword-named `double`.
      const driver = path.join(interopDir, "header_driver.c")
      fs.writeFileSync(
        driver,
        [
          "#include <stdio.h>",
          '#include "add.h"',
          '#include "export_fn.h"',
          "int main(void) {",
          "  nish_result_i32_i32_word r = add(40, 2);",
          "  nish_str *s = nish_str_from_i32(r.ok ? r.as.value : r.as.error);",
          '  printf("add(40, 2) = %s; double_(21) = %d; next(20) = %d\\n", s->data, double_(21), next(20));',
          "  nish_free_arena();",
          "  return 0;",
          "}",
          "",
        ].join("\n")
      )
      const exe = path.join(interopDir, "header_driver")
      const cc = spawnSync(
        "clang",
        [
          ...strictC,
          "-O2",
          sidecar("add", "ll"),
          sidecar("export_fn", "ll"),
          path.join(runtimeDir, "runtime.c"),
          path.join(runtimeDir, "runtime-text.c"),
          driver,
          "-o",
          exe,
        ],
        { cwd: root }
      )
      const run = cc.status === 0 ? spawnSync(exe) : null
      check(
        "a -Werror C driver links through the generated headers and runtime.c",
        run !== null && String(run.stdout).trim() === "add(40, 2) = 42; double_(21) = 42; next(20) = 41",
        String(cc.stderr) + (run ? String(run.stdout) + String(run.stderr) : "")
      )

      // TypeScript declarations for the wasm build.
      const addDts = fs.existsSync(sidecar("add", "d.ts"))
        ? fs.readFileSync(sidecar("add", "d.ts"), "utf8")
        : ""
      const stringsDts = fs.existsSync(sidecar("strings", "d.ts"))
        ? fs.readFileSync(sidecar("strings", "d.ts"), "utf8")
        : ""
      // nish-function: the wasm interop's .d.ts text, not a Nish program
      check(
        "add.d.ts declares `add` answering `{ ok, value } | { ok, error }` and `load(bytes: BufferSource): Promise<Exports>`",
        addDts.includes(
          "  add(a: number, b: number): { ok: true; value: number } | { ok: false; error: number };"
        ) && addDts.includes("export function load(bytes: BufferSource): Promise<Exports>;"),
        addDts
      )
      check(
        "strings.d.ts declares every string function",
        stringsDts.includes("  pick(flag: boolean, a: string, b: string): string;") &&
          !stringsDts.includes("not exported to JS"),
        stringsDts
      )
      for (const stem of ["add", "strings"]) {
        if (!fs.existsSync(sidecar(stem, "d.ts"))) {
          continue
        }
        declarationsForTsc.push({ stem, file: sidecar(stem, "d.ts") })
      }

      // N-API addon.
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      const hasNodeHeaders = fs.existsSync(path.join(nodeInclude, "node_api.h"))

      // The N-API shim hands a returned constant table to JavaScript as a Uint8Array
      // over a fresh ArrayBuffer it copies the elements into, so a store into the
      // result never reaches the table's read-only data (#1640).
      const tableNapi = emit(path.join(interopDir, "const_table_return.ts"), [
        "--emit-napi",
        sidecar("const_table_return", "napi.c"),
      ])
      const tableShim =
        tableNapi.status === 0 ? fs.readFileSync(sidecar("const_table_return", "napi.c"), "utf8") : ""
      check(
        "napi: a function returning a constant table copies it into a new Uint8Array",
        tableShim.includes("const nish_array *result = table();") &&
          tableShim.includes("nish_napi_array_result(env, result, napi_uint8_array, 1, &out)") &&
          tableShim.includes("napi_create_arraybuffer(env, a->len * elem_size, &data, &buffer);") &&
          tableShim.includes("memcpy(data, a->data, a->len * elem_size);"),
        tableShim || tableNapi.stderr
      )
      if (tableNapi.status === 0 && !hasNodeHeaders) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): the constant-table addon is not built`
        )
      } else if (tableNapi.status === 0) {
        const tableAddon = path.join(interopDir, "const_table_return.node")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("const_table_return", "ll"),
            "runtime/runtime.c",
            sidecar("const_table_return", "napi.c"),
            "-o",
            tableAddon,
            "--profile",
            "napi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const script = [
          `const api = require(${JSON.stringify(tableAddon)});`,
          "const t = api.table(); t[0] = 9;",
          "console.log(t.constructor.name, Array.from(api.table()).join(','), api.at(4));",
        ].join("\n")
        const r = b.status === 0 ? spawnSync("node", ["-e", script], { cwd: root, encoding: "utf8" }) : null
        check(
          "napi: a returned constant table is a copy, so a store into it leaves the table as it was",
          r !== null && r.stdout.trim() === "Uint8Array 1,2,3 2",
          b.stderr + (r ? r.stdout + r.stderr : "")
        )
      }
      const shim = fs.existsSync(sidecar("add", "napi.c"))
        ? fs.readFileSync(sidecar("add", "napi.c"), "utf8")
        : ""
      const stringsShim = fs.existsSync(sidecar("strings", "napi.c"))
        ? fs.readFileSync(sidecar("strings", "napi.c"), "utf8")
        : ""
      check(
        "add.napi.c registers `add` with type checks and a NAPI_MODULE_INIT",
        shim.includes('{"add", nish_shim_sync_add},') &&
          shim.includes("type != napi_number") &&
          shim.includes("NAPI_MODULE_INIT()"),
        shim
      )
      check(
        "strings.napi.c bridges string functions (arena strings in, napi_create_string_utf8 out, released per call) and exposes nish_reset_arena",
        stringsShim.includes('{"pick", nish_shim_sync_pick},') &&
          stringsShim.includes("nish_napi_string_arg(env, argv[1])") &&
          stringsShim.includes("napi_create_string_utf8(env, result->data, result->len, &out)") &&
          stringsShim.includes("uint64_t mark = nish_arena_mark();") &&
          stringsShim.includes('{"nish_reset_arena", nish_napi_reset_arena},'),
        stringsShim
      )
      if (!hasNodeHeaders) {
        skip(`Node headers not found (${path.join(nodeInclude, "node_api.h")}): N-API addon build skipped`)
      } else {
        for (const stem of ["add", "strings", "arrays"]) {
          if (!fs.existsSync(sidecar(stem, "napi.c"))) {
            const label = `${stem}.napi.c compiles under -std=c11 -Wall -Wextra -Werror`
            check(label, false, "--emit-napi wrote no file")
            continue
          }
          const r = spawnSync("clang", [
            ...strictC,
            `-I${nodeInclude}`,
            "-fsyntax-only",
            sidecar(stem, "napi.c"),
          ])
          check(
            `${stem}.napi.c compiles under -std=c11 -Wall -Wextra -Werror`,
            r.status === 0,
            String(r.stderr)
          )
        }
        const addon = path.join(interopDir, "add.node")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("add", "ll"),
            "runtime/runtime.c",
            sidecar("add", "napi.c"),
            "-o",
            addon,
            "--profile",
            "napi",
          ],
          { cwd: root }
        )
        check("napi profile builds add.node", b.status === 0, String(b.stderr))
        if (b.status === 0) {
          const ex = spawnSync("node", ["examples/node-addon.mjs", addon], { cwd: root })
          const lines = String(ex.stdout).trim().split("\n")
          check(
            'examples/node-addon.mjs prints add(2, 3) = 5 and the TypeError for add("2", 3)',
            ex.status === 0 &&
              lines[0] === "add(2, 3) = 5" &&
              lines[1] === 'add("2", 3) throws: add: argument 1 (a) must be a number',
            String(ex.stdout) + String(ex.stderr)
          )

          if (has("wasm-ld")) {
            const wasm = path.join(interopDir, "add.wasm")
            const w = spawnSync(
              "bash",
              ["scripts/build.sh", sidecar("add", "ll"), "-o", wasm, "--profile", "wasm"],
              { cwd: root }
            )
            const script = [
              'import { readFileSync } from "node:fs";',
              'import { createRequire } from "node:module";',
              `const addon = createRequire(import.meta.url)(${JSON.stringify(addon)});`,
              `const { load } = await import(${JSON.stringify(pathToFileURL(sidecar("add", "mjs")).href)});`,
              `const wasm = await load(readFileSync(${JSON.stringify(wasm)}));`,
              // The last two pairs are one past INT_MAX and INT_MIN: add answers its Err arm,
              // 1 above and -1 below, in both builds, where it used to panic.
              "const pairs = [[2, 3], [40, 2], [-7, 7], [2147483646, 1], [-2147483647, -1], [2147483647, 1], [-2147483648, -1]];",
              "const show = (r) => (r.ok ? String(r.value) : `err ${r.error}`);",
              "const same = pairs.every(([a, b]) => show(addon.add(a, b)) === show(wasm.add(a, b)));",
              'console.log(same ? pairs.map(([a, b]) => show(addon.add(a, b))).join(" ") : "mismatch");',
            ].join("\n")
            const cmp =
              w.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
            check(
              "the .node and .wasm builds of add.ts return the same Result up to INT_MAX and INT_MIN, and the Err arm one past each",
              cmp !== null && String(cmp.stdout).trim() === "5 42 0 2147483647 -2147483648 err 1 err -1",
              String(w.stderr) + (cmp ? String(cmp.stdout) + String(cmp.stderr) : "")
            )
          }
        }
      }

      // ---- WP18 G5: an instantiated generic in the generated header --------------------
      // `Box<i32>` is `%struct.Box$i32`, and `-pedantic` refuses a `$` in a C identifier,
      // so the header has to spell it another way. If that way were the bare `$`-to-`_`
      // collapse it would not be injective — `class Box_i32` declared in the same module
      // collapses to the same thing — and the generator's one promise is to describe the
      // ABI the module really defines. `cStructName` gives the instantiation the reserved
      // `nish_gen_` prefix, which a declared name can never carry, so the fixture declares
      // both and the header has to compile with both in it.
      const genHeader = emit("tests/cases/gen_export_header.ts", [
        "--emit-header",
        sidecar("gen_export_header", "h"),
      ])
      const genHeaderText =
        genHeader.status === 0 ? fs.readFileSync(sidecar("gen_export_header", "h"), "utf8") : ""
      check(
        "gen_export_header.h spells `Box<i32>` and a declared `Box_i32` as two different C structs",
        genHeaderText.includes("struct nish_gen_Box_i32 {") &&
          genHeaderText.includes("struct Box_i32 {") &&
          genHeaderText.includes("struct nish_gen_Box_i32 *makeGeneric(int32_t v);") &&
          genHeaderText.includes("struct Box_i32 *makeDeclared(int32_t v);"),
        genHeaderText
      )
      if (genHeader.status === 0) {
        const syn = spawnSync("clang", [
          ...strictC,
          "-pedantic",
          "-fsyntax-only",
          "-x",
          "c",
          sidecar("gen_export_header", "h"),
        ])
        check(
          "gen_export_header.h compiles under -std=c11 -Wall -Wextra -Werror -pedantic",
          syn.status === 0,
          String(syn.stderr)
        )
      }

      // ---- WP18 G8: exported instantiations, named for C and JavaScript ------------------
      // An instantiation's symbol holds `$`, and a `.` when an argument is an array, a
      // readonly array, a nullable or a `Result` (`identity$arr.i32`). C can spell neither
      // and JavaScript cannot spell the `.`, so every sidecar calls an instantiation by its
      // C name, `nish_gen_` and the escaped collapse, which a declared name cannot take
      // (`nish_` is reserved). The fixture instantiates `identity` at each mangling tag, a
      // class and a string, and each sidecar is compiled by the tool a host would use and
      // then called: clang for the header, tsc for the `.d.ts`, Node for the wasm loader
      // and the addon.
      const genFnSrc = "tests/cases/interop_generic_fn.ts"
      const genFn = emit(genFnSrc, [
        "--emit-header",
        sidecar("interop_generic_fn", "h"),
        "--emit-dts",
        sidecar("interop_generic_fn", "d.ts"),
        "--emit-napi",
        sidecar("interop_generic_fn", "napi.c"),
      ])
      check("interop_generic_fn: every sidecar is written", genFn.status === 0, genFn.stderr)
      const genFnText = (ext) =>
        genFn.status === 0 && fs.existsSync(sidecar("interop_generic_fn", ext))
          ? fs.readFileSync(sidecar("interop_generic_fn", ext), "utf8")
          : ""
      const genFnHeader = genFnText("h")
      const genFnJsNames = [
        "nish_gen_identity_i32",
        "nish_gen_identity_arr_i32",
        "nish_gen_identity_roarr_i32",
        "nish_gen_identity_res_i32_i32",
      ]
      check(
        "interop_generic_fn.h declares each instantiation as nish_gen_<escaped collapse>, bound to its symbol",
        genFnHeader.includes('int32_t nish_gen_identity_i32(int32_t x) NISH_SYMBOL("identity$i32");') &&
          genFnHeader.includes(
            'nish_array *nish_gen_identity_arr_i32(nish_array *x) NISH_SYMBOL("identity$arr.i32");'
          ) &&
          genFnHeader.includes(
            'nish_gen_identity_roarr_i32(const nish_array *x) NISH_SYMBOL("identity$roarr.i32");'
          ) &&
          genFnHeader.includes('NISH_SYMBOL("identity$opt.$Box$i32");') &&
          genFnHeader.includes("nish_gen_identity_opt__Box_i32(") &&
          genFnHeader.includes(
            'nish_gen_identity_res_i32_i32(nish_result_i32_i32_word x) NISH_SYMBOL("identity$res.i32.i32");'
          ) &&
          genFnHeader.includes(
            'nish_str *nish_gen_identity_str(const nish_str *x) NISH_SYMBOL("identity$str");'
          ) &&
          genFnHeader.includes(
            'int32_t nish_gen_Box_i32_get(struct nish_gen_Box_i32 *this_) NISH_SYMBOL("Box$i32.get");'
          ),
        genFnHeader
      )
      check(
        "interop_generic_fn.h says an instantiation is one, and never calls it a C keyword",
        genFnHeader.includes("(an instantiation of identity: call it as nish_gen_identity_i32)") &&
          genFnHeader.includes("(a method of an instantiation of Box: call it as nish_gen_Box_i32_get)") &&
          !genFnHeader.includes("a C keyword"),
        genFnHeader
      )
      if (genFn.status === 0) {
        const syn = spawnSync("clang", [
          ...strictC,
          "-pedantic",
          "-fsyntax-only",
          "-x",
          "c",
          sidecar("interop_generic_fn", "h"),
        ])
        check(
          "interop_generic_fn.h compiles under -std=c11 -Wall -Wextra -Werror -pedantic",
          syn.status === 0,
          String(syn.stderr)
        )
        const genDriver = path.join(interopDir, "interop_generic_fn_driver.c")
        fs.writeFileSync(
          genDriver,
          [
            "#include <stdio.h>",
            '#include "interop_generic_fn.h"',
            "int main(void) {",
            "  int32_t buf[3] = {7, 8, 9};",
            "  nish_array xs = {3, 3, (char *)buf};",
            "  struct nish_gen_Box_i32 box = {5};",
            "  nish_array *same = nish_gen_identity_arr_i32(&xs);",
            "  nish_str *s = nish_gen_identity_str(nish_str_from_i32(nish_gen_identity_i32(41)));",
            "  nish_result_i32_i32_word r = {1, {.value = 6}};",
            '  printf("%s %d %d %d %d\\n", s->data, ((int32_t *)same->data)[2], nish_gen_Box_i32_get(nish_gen_identity__Box_i32(&box)),',
            "         nish_gen_identity_opt__Box_i32(NULL) == NULL, nish_gen_identity_res_i32_i32(r).as.value);",
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const genExe = path.join(interopDir, "interop_generic_fn_driver")
        const genCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("interop_generic_fn", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            genDriver,
            "-o",
            genExe,
          ],
          { cwd: root }
        )
        const genRun = genCc.status === 0 ? spawnSync(genExe) : null
        check(
          "a -Werror C driver calls every kind of instantiation through interop_generic_fn.h",
          genRun !== null && String(genRun.stdout).trim() === "41 9 5 1 6",
          String(genCc.stderr) + (genRun ? String(genRun.stdout) + String(genRun.stderr) : "")
        )
      }

      const genFnDts = genFnText("d.ts")
      const members = [...genFnDts.matchAll(/^ {2}([^\s/*(]+)\(/gm)].map((m) => m[1])
      check(
        "interop_generic_fn.d.ts names every export with an identifier, an array argument's included",
        genFnJsNames.every((name) => members.includes(name)) &&
          members.every((name) => /^[A-Za-z_][A-Za-z0-9_$]*$/.test(name)),
        genFnDts
      )
      if (genFnDts.length > 0) {
        declarationsForTsc.push({ stem: "interop_generic_fn", file: sidecar("interop_generic_fn", "d.ts") })
      }
      if (genFn.status === 0 && has("wasm-ld")) {
        const genWasm = path.join(interopDir, "interop_generic_fn.wasm")
        const w = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("interop_generic_fn", "ll"),
            "runtime/runtime-wasm.c",
            "-o",
            genWasm,
            "--profile",
            "wasm",
          ],
          { cwd: root }
        )
        const script = [
          'import { readFileSync } from "node:fs";',
          `const api = await (await import(${JSON.stringify(sidecar("interop_generic_fn", "mjs"))})).load(readFileSync(${JSON.stringify(genWasm)}));`,
          "console.log([api.nish_gen_identity_i32(7), Array.from(api.nish_gen_identity_arr_i32(new Int32Array([1, 2]))).join(','),",
          "  Array.from(api.nish_gen_identity_roarr_i32(new Int32Array([3]))).join(','),",
          "  JSON.stringify(api.nish_gen_identity_res_i32_i32({ ok: false, error: 9 }))].join(' '));",
        ].join("\n")
        const r =
          w.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
        check(
          "wasm: the companion loader calls each instantiation by its JavaScript name, `.`-mangled ones included",
          r !== null && String(r.stdout).trim() === '7 1,2 3 {"ok":false,"error":9}',
          String(w.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      }
      const genFnShim = genFnText("napi.c")
      check(
        "interop_generic_fn.napi.c exports and wraps each instantiation under its C name",
        genFnJsNames.every((name) => genFnShim.includes(`{"${name}", nish_shim_sync_${name}},`)) &&
          genFnShim.includes('{"nish_gen_identity_str", nish_shim_sync_nish_gen_identity_str},') &&
          !/nish_shim_[A-Za-z0-9_]*[$.]/.test(genFnShim),
        genFnShim
      )
      if (genFn.status === 0 && !hasNodeHeaders) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): interop_generic_fn addon build skipped`
        )
      } else if (genFn.status === 0) {
        const syn = spawnSync("clang", [
          ...strictC,
          `-I${nodeInclude}`,
          "-fsyntax-only",
          sidecar("interop_generic_fn", "napi.c"),
        ])
        check(
          "interop_generic_fn.napi.c compiles under -std=c11 -Wall -Wextra -Werror",
          syn.status === 0,
          String(syn.stderr)
        )
        const genAddon = path.join(interopDir, "interop_generic_fn.node")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("interop_generic_fn", "ll"),
            "runtime/runtime.c",
            sidecar("interop_generic_fn", "napi.c"),
            "-o",
            genAddon,
            "--profile",
            "napi",
          ],
          { cwd: root }
        )
        const script = [
          `const api = require(${JSON.stringify(genAddon)});`,
          "let err = ''; try { api.nish_gen_identity_i32('x'); } catch (e) { err = e.message; }",
          "console.log([api.nish_gen_identity_i32(7), api.nish_gen_identity_str('caf\\u00e9'),",
          "  Array.from(api.nish_gen_identity_arr_i32(new Int32Array([1, 2]))).join(','), err].join(' | '));",
        ].join("\n")
        const r = b.status === 0 ? spawnSync("node", ["-e", script], { cwd: root }) : null
        check(
          "napi: the addon calls each instantiation by the name the .d.ts gives it",
          r !== null &&
            String(r.stdout).trim() ===
              "7 | café | 1,2 | nish_gen_identity_i32: argument 1 (x) must be a number",
          String(b.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      }

      // ---- WP18 G8: an exported class's generic method ----------------------------------
      // An instantiation of a generic method is a method whose symbol holds a `$`
      // (`Holder.pick$i32`, `Box$i32.with$bool`), so the header declares it under the
      // same `nish_gen_` spelling a generic function's takes and says which method it
      // instantiates, and a C host calls it with the object first. The JavaScript
      // sidecars bridge no method, because `this` is a struct pointer; what they must
      // not do is name one with a `$` or a `.`.
      const genMethod = emit("tests/cases/gen_method_export.ts", [
        "--emit-header",
        sidecar("gen_method_export", "h"),
        "--emit-dts",
        sidecar("gen_method_export", "d.ts"),
        "--emit-napi",
        sidecar("gen_method_export", "napi.c"),
      ])
      check("gen_method_export: every sidecar is written", genMethod.status === 0, genMethod.stderr)
      const genMethodText = (ext) =>
        genMethod.status === 0 && fs.existsSync(sidecar("gen_method_export", ext))
          ? fs.readFileSync(sidecar("gen_method_export", ext), "utf8")
          : ""
      const genMethodHeader = genMethodText("h")
      check(
        "gen_method_export.h declares each generic-method instantiation as nish_gen_<escaped collapse>, bound to its symbol",
        genMethodHeader.includes(
          'int32_t nish_gen_Holder_pick_i32(struct Holder *this_, int32_t a, int32_t b) NISH_SYMBOL("Holder.pick$i32");'
        ) &&
          genMethodHeader.includes(
            'nish_str *nish_gen_Holder_pick_str(struct Holder *this_, const nish_str *a, const nish_str *b) NISH_SYMBOL("Holder.pick$str");'
          ) &&
          genMethodHeader.includes(
            'int32_t nish_gen_Box_i32_with_bool(struct nish_gen_Box_i32 *this_, bool other) NISH_SYMBOL("Box$i32.with$bool");'
          ) &&
          genMethodHeader.includes(
            "(an instantiation of the generic method Holder.pick: call it as nish_gen_Holder_pick_i32)"
          ),
        genMethodHeader
      )
      if (genMethod.status === 0) {
        const syn = spawnSync("clang", [
          ...strictC,
          "-pedantic",
          "-fsyntax-only",
          "-x",
          "c",
          sidecar("gen_method_export", "h"),
        ])
        check(
          "gen_method_export.h compiles under -std=c11 -Wall -Wextra -Werror -pedantic",
          syn.status === 0,
          String(syn.stderr)
        )
        const methodDriver = path.join(interopDir, "gen_method_export_driver.c")
        fs.writeFileSync(
          methodDriver,
          [
            "#include <stdio.h>",
            '#include "gen_method_export.h"',
            "int main(void) {",
            "  struct Holder h = {1};",
            "  struct nish_gen_Box_i32 box = {5};",
            "  nish_str *s = nish_gen_Holder_pick_str(&h, nish_str_from_i32(1), nish_str_from_i32(22));",
            '  printf("%d %s %d %d\\n", nish_gen_Holder_pick_i32(&h, 3, 4), s->data, nish_gen_Box_i32_with_bool(&box, 0), run(&h));',
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const methodExe = path.join(interopDir, "gen_method_export_driver")
        const methodCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("gen_method_export", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            methodDriver,
            "-o",
            methodExe,
          ],
          { cwd: root }
        )
        const methodRun = methodCc.status === 0 ? spawnSync(methodExe) : null
        check(
          "a -Werror C driver calls generic-method instantiations through gen_method_export.h",
          methodRun !== null && String(methodRun.stdout).trim() === "4 22 5 3",
          String(methodCc.stderr) + (methodRun ? String(methodRun.stdout) + String(methodRun.stderr) : "")
        )
      }
      const genMethodDts = genMethodText("d.ts")
      const genMethodShim = genMethodText("napi.c")
      check(
        "gen_method_export's JavaScript sidecars bridge no method and name nothing with a `$` or a `.`",
        genMethodDts.includes(
          "Holder.pick<i32>(this: Holder, a: number, b: number): number  -- not exported to JS"
        ) &&
          ![...genMethodDts.matchAll(/^ {2}([^\s/*(]+)\(/gm)].some((m) => /[$.]/.test(m[1])) &&
          !/nish_shim_[A-Za-z0-9_]*[$.]/.test(genMethodShim) &&
          !genMethodShim.includes("nish_shim_sync_nish_gen_Holder"),
        genMethodDts + genMethodShim
      )
      if (genMethodDts.length > 0) {
        declarationsForTsc.push({ stem: "gen_method_export", file: sidecar("gen_method_export", "d.ts") })
      }
      if (genMethod.status === 0 && hasNodeHeaders) {
        const syn = spawnSync("clang", [
          ...strictC,
          `-I${nodeInclude}`,
          "-fsyntax-only",
          sidecar("gen_method_export", "napi.c"),
        ])
        check(
          "gen_method_export.napi.c compiles under -std=c11 -Wall -Wextra -Werror",
          syn.status === 0,
          String(syn.stderr)
        )
      }

      // A declared `identity_i32` beside `identity<i32>`: before G8 both were `identity_i32`
      // in C, and the header declared it twice with two meanings.
      const genClash = emit("tests/cases/interop_generic_collision.ts", [
        "--emit-header",
        sidecar("interop_generic_collision", "h"),
      ])
      const genClashText =
        genClash.status === 0 ? fs.readFileSync(sidecar("interop_generic_collision", "h"), "utf8") : ""
      check(
        "interop_generic_collision.h declares the user's identity_i32 and identity<i32> as two functions",
        genClashText.includes("int32_t identity_i32(int32_t x);") &&
          genClashText.includes('int32_t nish_gen_identity_i32(int32_t x) NISH_SYMBOL("identity$i32");'),
        genClash.stderr + genClashText
      )
      if (genClash.status === 0) {
        const clashDriver = path.join(interopDir, "interop_generic_collision_driver.c")
        fs.writeFileSync(
          clashDriver,
          [
            "#include <stdio.h>",
            '#include "interop_generic_collision.h"',
            "int main(void) {",
            '  printf("%d %d\\n", identity_i32(40), nish_gen_identity_i32(40));',
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const clashExe = path.join(interopDir, "interop_generic_collision_driver")
        const clashCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-pedantic",
            sidecar("interop_generic_collision", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            clashDriver,
            "-o",
            clashExe,
          ],
          { cwd: root }
        )
        const clashRun = clashCc.status === 0 ? spawnSync(clashExe) : null
        check(
          "a -pedantic C driver calls both identity_i32 and nish_gen_identity_i32 through one header",
          clashRun !== null && String(clashRun.stdout).trim() === "41 40",
          String(clashCc.stderr) + (clashRun ? String(clashRun.stdout) + String(clashRun.stderr) : "")
        )
      }

      // §8 message 9 is a property of the *sidecar*, not of the program: every sidecar flag
      // refuses an exported generic nothing instantiates and writes nothing, and the same
      // program with no sidecar flag compiles.
      const unusedSrc = "tests/cases/reject_interop_generic_unused.ts"
      for (const [flag, ext] of [
        ["--emit-header", "h"],
        ["--emit-dts", "d.ts"],
        ["--emit-napi", "napi.c"],
      ]) {
        const out = sidecar("reject_interop_generic_unused", ext)
        fs.rmSync(out, { force: true })
        fs.rmSync(sidecar("reject_interop_generic_unused", "ll"), { force: true })
        const r = emit(unusedSrc, [flag, out])
        check(
          `${flag} refuses an exported generic with no instantiation, and writes neither the IR nor the sidecar`,
          r.status === 1 &&
            r.stderr.includes("`identity` is generic, so it has no single C signature") &&
            r.stderr.includes("`Box` is generic, so it has no single C layout") &&
            !fs.existsSync(out) &&
            !fs.existsSync(sidecar("reject_interop_generic_unused", "ll")),
          r.stderr
        )
      }
      // NL4008 is about C prototypes, so only a file that declares both halves refuses: the
      // header declares every function, and the N-API shim only those it bridges, which a
      // method taking a `Point` is not.
      const clashNapi = emit("tests/cases/reject_interop_generic_clash.ts", [
        "--emit-napi",
        sidecar("reject_interop_generic_clash", "napi.c"),
      ])
      check(
        "--emit-napi alone accepts a method/function C-name pair the shim bridges neither half of",
        clashNapi.status === 0 && fs.existsSync(sidecar("reject_interop_generic_clash", "napi.c")),
        clashNapi.stderr
      )
      const unusedPlain = emit(unusedSrc, [])
      check(
        "the same program with no sidecar flag compiles: message 9 is about the sidecar",
        unusedPlain.status === 0 && fs.existsSync(sidecar("reject_interop_generic_unused", "ll")),
        unusedPlain.stderr
      )

      // WP18 G8: the same rule for a generic method of an exported class, which a header
      // would otherwise describe without the method. Refused under each sidecar flag,
      // and compiled without one.
      const unusedMethodSrc = "tests/cases/reject_generic_method_unused.ts"
      for (const [flag, ext] of [
        ["--emit-header", "h"],
        ["--emit-dts", "d.ts"],
        ["--emit-napi", "napi.c"],
      ]) {
        const out = sidecar("reject_generic_method_unused", ext)
        fs.rmSync(out, { force: true })
        const r = emit(unusedMethodSrc, [flag, out])
        check(
          `${flag} refuses an exported class's generic method with no instantiation, and writes no sidecar`,
          r.status === 1 &&
            r.stderr.includes("`Holder.pick` is generic, so it has no single C signature") &&
            !fs.existsSync(out),
          r.stderr
        )
      }
      const unusedMethodPlain = emit(unusedMethodSrc, [])
      check(
        "a generic method nothing instantiates compiles when no sidecar is asked for",
        unusedMethodPlain.status === 0,
        unusedMethodPlain.stderr
      )

      // ---- WP24 A1: asynchronous N-API exports (--emit-napi-async) --------------------
      // The shim runs the Nish function on whatever thread N-API handed it, which for a
      // `require()`d addon is Node's main thread, so a 200 ms call blocked Node's event
      // loop for 200 ms (wp24-async.md 5.1). `--emit-napi-async` adds a promise-returning
      // `<name>Async` beside every bridged export and runs it on libuv's thread pool. The
      // compiled function does not change, so what is under test is the generated C: that
      // the flag is additive and inert when absent,
      // that a build without the thread-local arena is refused rather than raced, and that
      // the two call shapes agree on every answer.
      const asyncSrc = "tests/self/interop-async.ts"
      const asyncSync = emit(
        asyncSrc,
        ["--emit-napi", sidecar("interop_async_sync", "napi.c")],
        "interop_async_sync"
      )
      // `--emit-napi-async` requires `--threads`: its exports allocate on a libuv
      // worker, so the module has to reference the thread-local arena as well. No
      // sidecar's text depends on the flag -- only the IR's storage class does.
      const asyncShim = emit(
        asyncSrc,
        ["--threads", "--emit-napi-async", sidecar("interop-async", "napi.c")],
        "interop-async"
      )
      const asyncNoThreads = spawnNish(
        [
          asyncSrc,
          "-o",
          sidecar("interop_async_bad", "ll"),
          "--emit-napi-async",
          sidecar("interop_async_bad", "napi.c"),
        ],
        { cwd: root }
      )
      check(
        "--emit-napi-async without --threads is a usage error, not a silently non-thread-local arena",
        asyncNoThreads.status === 2 &&
          String(asyncNoThreads.stderr).includes("--emit-napi-async requires --threads") &&
          !fs.existsSync(sidecar("interop_async_bad", "napi.c")),
        String(asyncNoThreads.stderr)
      )
      check(
        "--emit-napi-async writes its shim",
        asyncShim.status === 0 && fs.existsSync(sidecar("interop-async", "napi.c")),
        asyncShim.stderr
      )
      const shimAsync = fs.existsSync(sidecar("interop-async", "napi.c"))
        ? fs.readFileSync(sidecar("interop-async", "napi.c"), "utf8")
        : ""
      const shimPlain = fs.existsSync(sidecar("interop_async_sync", "napi.c"))
        ? fs.readFileSync(sidecar("interop_async_sync", "napi.c"), "utf8")
        : ""
      check(
        "interop-async.napi.c registers spinAsync/digestAsync beside the synchronous exports and queues them on libuv",
        shimAsync.includes('{"spin", nish_shim_sync_spin},') &&
          shimAsync.includes('{"spinAsync", nish_shim_async_spin},') &&
          shimAsync.includes('{"digestAsync", nish_shim_async_digest},') &&
          // A `void` result is the shape whose work item has no `result` field and
          // whose completion callback boxes `undefined` without reading one.
          shimAsync.includes('{"touchAsync", nish_shim_async_touch},') &&
          shimAsync.includes("napi_get_undefined(env, &out) != napi_ok)") &&
          shimAsync.includes("napi_create_promise(env, &nish_deferred, &nish_promise)") &&
          shimAsync.includes(
            "napi_create_async_work(env, NULL, nish_name, nish_shim_exec_spin, nish_shim_done_spin,"
          ) &&
          shimAsync.includes("napi_queue_async_work(env, nish_w->work)") &&
          shimAsync.includes("napi_resolve_deferred(env, nish_w->deferred, out)"),
        shimAsync
      )
      check(
        "the exec callback brackets the call with the worker's own arena mark/release and never touches env",
        shimAsync.includes("static void nish_shim_exec_spin(napi_env env, void *nish_data) {") &&
          shimAsync.includes("(void)env; /* N-API forbids reaching the JS engine here") &&
          shimAsync.includes("uint64_t nish_mark = nish_arena_mark();") &&
          shimAsync.includes("nish_arena_release(nish_mark);"),
        shimAsync
      )
      check(
        "a bad argument to an asynchronous export rejects the promise instead of throwing",
        shimAsync.includes(
          'return nish_napi_reject(env, nish_deferred, nish_promise, "spinAsync: argument 1 (rounds) must be a number");'
        ) &&
          shimAsync.includes(
            "static napi_value nish_napi_reject(napi_env env, napi_deferred deferred, napi_value promise,"
          ),
        shimAsync
      )
      check(
        "a string result and an array argument have an asynchronous twin, and a copy to cross with",
        shimAsync.includes('{"labelAsync", nish_shim_async_label},') &&
          shimAsync.includes('{"totalAsync", nish_shim_async_total},') &&
          shimAsync.includes("nish_napi_array_copy(&") &&
          shimAsync.includes("nish_napi_string_copy(") &&
          !shimAsync.includes("-- no `"),
        shimAsync
      )
      // The copy costs a scalar call nothing: `spinAsync` is the text it was before an
      // array or a string could cross, apart from the names of its functions, struct and locals.
      const spinAsyncStart = shimAsync.indexOf(
        "/* tests/self/interop-async.ts: spin(rounds: number): number -- asynchronously"
      )
      const spinAsyncText = shimAsync.slice(
        spinAsyncStart,
        shimAsync.indexOf("/* tests/self/interop-async.ts: digest(", spinAsyncStart)
      )
      check(
        "a scalar export's asynchronous twin is the same text, apart from the names, as before strings and arrays crossed",
        spinAsyncText === fs.readFileSync(path.join(linkDir, "napi_async_bytes/spin.napi.c"), "utf8"),
        spinAsyncText
      )
      check(
        "an asynchronous shim refuses to compile without the thread-local arena, rather than racing it",
        shimAsync.includes("#if !defined(NISH_THREADS)") &&
          shimAsync.includes(
            '#error "--emit-napi-async needs the thread-local arena: build with scripts/build.sh --threads"'
          ),
        shimAsync
      )
      // The flag has to be inert: an addon adopts it one call site at a time, so
      // --emit-napi keeps writing exactly the shim it wrote before A1 existed.
      check(
        "--emit-napi is unchanged by the flag existing: no promise, no async work, no NISH_THREADS guard",
        asyncSync.status === 0 &&
          shimPlain.length > 0 &&
          !shimPlain.includes("napi_create_promise") &&
          !shimPlain.includes("napi_create_async_work") &&
          !shimPlain.includes("NISH_THREADS") &&
          !shimPlain.includes("Async"),
        shimPlain
      )

      if (!hasNodeHeaders) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): the asynchronous N-API addon is skipped`
        )
      } else if (shimAsync.length === 0) {
        check("interop-async.napi.c compiles and runs", false, "--emit-napi-async wrote no file")
      } else {
        const withThreads = spawnSync("clang", [
          ...strictC,
          `-I${nodeInclude}`,
          "-DNISH_THREADS=1",
          "-fsyntax-only",
          sidecar("interop-async", "napi.c"),
        ])
        check(
          "interop-async.napi.c compiles under -std=c11 -Wall -Wextra -Werror with -DNISH_THREADS",
          withThreads.status === 0,
          String(withThreads.stderr)
        )
        // An addon can be unloaded, and a parked pool worker would outlive the code it
        // runs, so an addon's runtime creates and joins its threads per call as before
        // the pool (runtime/runtime-parallel.c). The switch is a constructor nish.h
        // defines only after <node_api.h>, which the shim includes first: this reads
        // the preprocessed shim for it, so a shim that included the two the other way
        // round, and silently started a pool in the addon, fails here.
        const preprocessed = spawnSync(
          "clang",
          [...strictC, `-I${nodeInclude}`, "-DNISH_THREADS=1", "-E", sidecar("interop-async", "napi.c")],
          { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
        )
        check(
          "interop-async.napi.c includes <node_api.h> before nish.h, whose constructor keeps an addon's runtime off the worker pool",
          preprocessed.status === 0 &&
            /__attribute__\(\(constructor\)\) static void nish_napi_unpooled\(void\) \{ nish_pool_disable\(\); \}/.test(
              preprocessed.stdout
            ),
          String(preprocessed.stderr)
        )
        // The guard is the whole defence against two threads bumping one arena, so
        // it is checked by compiling, not only by reading the `#error` out of the text.
        const noThreads = spawnSync("clang", [
          ...strictC,
          `-I${nodeInclude}`,
          "-fsyntax-only",
          sidecar("interop-async", "napi.c"),
        ])
        check(
          "the same file is rejected without -DNISH_THREADS, naming --threads",
          noThreads.status !== 0 &&
            String(noThreads.stderr).includes("build with scripts/build.sh --threads"),
          String(noThreads.stderr)
        )

        const asyncAddon = path.join(interopDir, "interop-async.node")
        const ab = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("interop-async", "ll"),
            "runtime/runtime.c",
            sidecar("interop-async", "napi.c"),
            "-o",
            asyncAddon,
            "--profile",
            "napi",
            "--threads",
          ],
          { cwd: root }
        )
        check("napi profile builds interop-async.node with --threads", ab.status === 0, String(ab.stderr))
        if (ab.status === 0) {
          // 4000 rounds rather than the 20000 of the documented measurement: enough
          // work that a blocked loop is unambiguous, little enough that the suite does
          // not spend a second on it. The numbers in wp24-async.md 11c are the harness
          // run by hand at the larger size.
          const ax = spawnSync("node", ["examples/node-addon-async.mjs", asyncAddon, "20000"], { cwd: root })
          const out = String(ax.stdout)
          // `call <n> ms ... worst loop stall <n> ms`, for each call shape.
          const timings = (label) => {
            const m = out.match(
              new RegExp(`${label}[^\\n]*call\\s+([0-9.]+) ms[^\\n]*worst loop stall\\s+([0-9.]+) ms`)
            )
            return m === null ? null : { call: Number(m[1]), stall: Number(m[2]) }
          }
          const syncRun = timings("sync spin\\(\\)")
          const asyncRun = timings("async spinAsync\\(\\)")
          check(
            "node-addon-async.mjs: both call shapes agree, concurrent calls agree, and a bad argument rejects",
            ax.status === 0 &&
              out.includes("same answer from both: true") &&
              out.includes("32 concurrent digestAsync calls agree with digest: true") &&
              out.includes("touchAsync(1000) resolves to undefined") &&
              out.includes('spinAsync("nope") rejects: spinAsync: argument 1 (rounds) must be a number'),
            out + String(ax.stderr)
          )
          // The asynchronous call takes just as long; what changes is whether the loop
          // is stalled for it. The claim is compared against each call's *own*
          // duration rather than against a fixed number of milliseconds, so this
          // stays a check about scheduling instead of a speed test on whatever
          // machine it runs on: a slow box makes both numbers bigger together.
          check(
            "the synchronous call stalls the event loop for its whole duration and the asynchronous one does not",
            syncRun !== null &&
              asyncRun !== null &&
              syncRun.stall > 0.5 * syncRun.call &&
              asyncRun.stall < 0.25 * asyncRun.call,
            `sync ${JSON.stringify(syncRun)}, async ${JSON.stringify(asyncRun)}\n${out}`
          )
        }
      }

      // ---- WP17: a `Result` across the host boundary ----------------------------------
      // WP16 skipped every function whose signature mentioned a `Result` and left a note.
      // Now: --emit-header declares both C shapes (the packed word a small `Result` travels
      // in, either direction, and the arena object for the rest), a -Werror C driver calls
      // all four functions through it — including one that *takes* a `Result` the C side
      // built itself — the N-API shim speaks `{ ok, value }` / `{ ok, error }` both ways,
      // and the wasm loader packs and unpacks the i64. The point of the driver is that it
      // *calls across*, so the register agreement is checked rather than only the header
      // compiling.
      const res = emit("tests/cases/res_export.ts", [
        "--emit-header",
        sidecar("res_export", "h"),
        "--emit-dts",
        sidecar("res_export", "d.ts"),
        "--emit-napi",
        sidecar("res_export", "napi.c"),
      ])
      const resHeader = res.status === 0 ? fs.readFileSync(sidecar("res_export", "h"), "utf8") : ""
      check(
        "res_export.h declares the packed word a small Result travels in both ways, the arena object for the rest, and asserts the word is 8 bytes",
        resHeader.includes("typedef struct nish_result_i32_i32_word {") &&
          resHeader.includes("union { int32_t value; int32_t error; } as;") &&
          resHeader.includes("NISH_RESULT_ASSERT(sizeof(nish_result_i32_i32_word) == 8,") &&
          resHeader.includes("nish_result_i32_i32_word half(int32_t n);") &&
          resHeader.includes("nish_result_void_i32_word checkPort(int32_t port);") &&
          resHeader.includes("struct nish_result_i32__IoError *openFile(const nish_str *path);") &&
          resHeader.includes("int32_t describe(nish_result_i32_i32_word r);"),
        resHeader
      )
      const resDts = res.status === 0 ? fs.readFileSync(sidecar("res_export", "d.ts"), "utf8") : ""
      check(
        "res_export.d.ts declares a by-value Result as a tagged union in both positions and leaves the pointer one out",
        resDts.includes("half(n: number): { ok: true; value: number } | { ok: false; error: number };") &&
          resDts.includes("checkPort(port: number): { ok: true } | { ok: false; error: number };") &&
          resDts.includes(
            "describe(r: { ok: true; value: number } | { ok: false; error: number }): number;"
          ) &&
          resDts.includes("// openFile(path: string): Result<number, IoError>  -- not exported to JS"),
        resDts
      )
      if (fs.existsSync(sidecar("res_export", "d.ts"))) {
        declarationsForTsc.push({ stem: "res_export", file: sidecar("res_export", "d.ts") })
      }
      if (res.status === 0) {
        const syn = spawnSync("clang", [
          ...strictC,
          "-pedantic",
          "-fsyntax-only",
          "-x",
          "c",
          sidecar("res_export", "h"),
        ])
        check(
          "res_export.h compiles under -std=c11 -Wall -Wextra -Werror -pedantic",
          syn.status === 0,
          String(syn.stderr)
        )
        const resDriver = path.join(interopDir, "res_driver.c")
        fs.writeFileSync(
          resDriver,
          [
            "#include <stdio.h>",
            '#include "res_export.h"',
            "int main(void) {",
            "  for (int32_t n = 8; n <= 9; n++) {",
            "    nish_result_i32_i32_word r = half(n);",
            '    printf("half(%d) %s %d via %d\\n", n, r.ok ? "ok" : "err",',
            "           r.ok ? r.as.value : r.as.error, describe(r));",
            "  }",
            "  /* a Result the C side builds itself, handed to Nish by value */",
            "  nish_result_i32_i32_word made = { 1, { 41 } };",
            '  printf("C-built %d ", describe(made));',
            "  made.ok = 0; made.as.error = 5;",
            '  printf("%d\\n", describe(made));',
            "  nish_result_void_i32_word v = checkPort(0), w = checkPort(443);",
            '  printf("checkPort %d %d %d\\n", v.ok, v.as.error, w.ok);',
            '  struct nish_result_i32__IoError *o = openFile(nish_str_new("", 0));',
            '  printf("openFile %d %d\\n", o->ok, o->error->code);',
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const resExe = path.join(interopDir, "res_driver")
        const resCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("res_export", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            resDriver,
            "-o",
            resExe,
          ],
          { cwd: root }
        )
        const resRun = resCc.status === 0 ? spawnSync(resExe) : null
        check(
          "a -Werror C driver calls a by-value Result in and out, and a pointer Result, through res_export.h",
          resRun !== null &&
            String(resRun.stdout).trim().split("\n").join(" | ") ===
              "half(8) ok 4 via 4 | half(9) err 9 via -9 | C-built 41 -5 | checkPort 0 0 1 | openFile 0 2",
          String(resCc.stderr) + (resRun ? String(resRun.stdout) + String(resRun.stderr) : "")
        )
        // The header ABI is the host's: a C caller reads one word, so the
        // sidecar's exports still return the packed `i64` even though a Nish
        // module caller of the same Result takes its arms (res_module_arms).
        const resIr = fs.existsSync(sidecar("res_export", "ll"))
          ? fs.readFileSync(sidecar("res_export", "ll"), "utf8")
          : ""
        check(
          "an export under --emit-header still returns a word-sized Result as the packed i64",
          /^define noundef i64 @half\(/m.test(resIr) && /^define noundef i64 @checkPort\(/m.test(resIr),
          resIr
            .split("\n")
            .filter((l) => /^define .*@(half|checkPort)\(/.test(l))
            .join("\n") || "no res_export.ll"
        )
      }

      // An all-scalar Result too wide for the word, Result<i64, i32>, passes
      // between Nish functions by value as its arms `{ i1, i64, i64 }`. That is
      // a private calling convention: an export under --emit-header keeps the
      // arena pointer the header has always declared, both ways, and a private
      // function the export calls (and that calls it back) converts at the edge.
      const wideSrc = path.join(interopDir, "res_wide.ts")
      fs.writeFileSync(
        wideSrc,
        `const halve = (n: i64): Result<i64, i32> => {
  if (n % toI64(2) !== toI64(0)) {
    return Err(toI32(n));
  }
  return Ok(n / toI64(2));
};

export const describeWide = (r: Result<i64, i32>): i64 => {
  if (r.isErr()) {
    return -toI64(r.error);
  }
  return r.value;
};

const relay = (r: Result<i64, i32>): i64 => (describeWide(r) < toI64(0) ? toI64(-1) : toI64(1));

export const halfWide = (n: i64): Result<i64, i32> => halve(n);

export const roundTrip = (n: i64): i64 => relay(halve(n));
`
      )
      const wide = emit(wideSrc, ["--emit-header", sidecar("res_wide", "h")])
      const wideHeader = wide.status === 0 ? fs.readFileSync(sidecar("res_wide", "h"), "utf8") : ""
      const wideIr = wide.status === 0 ? fs.readFileSync(sidecar("res_wide", "ll"), "utf8") : ""
      check(
        "res_wide.h keeps the arena pointer for a Result<i64, i32> export, returned and passed",
        wideHeader.includes("struct nish_result_i64_i32 *halfWide(int64_t n);") &&
          wideHeader.includes("int64_t describeWide(struct nish_result_i64_i32 *r);") &&
          wideHeader.includes("int64_t roundTrip(int64_t n);"),
        wide.stderr + wideHeader
      )
      check(
        "res_wide.ll passes Result<i64, i32> as { i1, i64, i64 } between private functions and as a pointer at the exports",
        /^define internal \{ i1, i64, i64 \} @halve\(/m.test(wideIr) &&
          /^define internal noundef i64 @relay\(\{ i1, i64, i64 \} %r\)/m.test(wideIr) &&
          /^define [^\n]*%struct\.nish_result\.i64\.i32\* @halfWide\(/m.test(wideIr) &&
          /^define noundef i64 @describeWide\(%struct\.nish_result\.i64\.i32\* /m.test(wideIr),
        wideIr
          .split("\n")
          .filter((l) => l.startsWith("define"))
          .join("\n")
      )
      // The golden case tests/cases/result_wide_scalars runs Result<u64, i32>
      // and Result<f64, i32> through a call, a parameter, a function value and a
      // method; its IR must carry each as the arms, never a struct pointer.
      const scalarsIr = fs.readFileSync(path.join("tests", "cases", "result_wide_scalars.ll"), "utf8")
      const scalarsSigs = [
        /^define internal \{ i1, i64, i64 \} @big\(i64 /m,
        /^define internal \{ i1, i64, i64 \} @scale\(double /m,
        /^define internal \{ i1, i64, i64 \} @relayF\(\{ i1, i64, i64 \} %r\)/m,
        /^define internal \{ i1, i64, i64 \} @Meter\.read\(/m,
        /^define internal \{ i1, i64, i64 \} @Meter\.half\([^\n]*\{ i1, i64, i64 \} %r\)/m,
        /^define internal \{ i1, i64, i64 \} @\$ref\.[^\n]*\.res\.u64\.i32\./m,
        /^define internal \{ i1, i64, i64 \} @\$ref\.[^\n]*\.res\.f64\.i32\./m,
      ]
      check(
        "result_wide_scalars.ll passes Result<u64, i32> and Result<f64, i32> as { i1, i64, i64 } through calls, parameters, function values and methods",
        scalarsSigs.every((re) => re.test(scalarsIr)) && !scalarsIr.includes("@nish_alloc_struct"),
        scalarsSigs.filter((re) => !re.test(scalarsIr)).join(", ")
      )
      if (wide.status === 0) {
        const wideDriver = path.join(interopDir, "res_wide_driver.c")
        fs.writeFileSync(
          wideDriver,
          [
            "#include <stdio.h>",
            '#include "res_wide.h"',
            "int main(void) {",
            "  for (int64_t n = 8; n <= 9; n++) {",
            "    struct nish_result_i64_i32 *r = halfWide(n);",
            '    printf("halfWide(%lld) %s %lld via %lld round %lld\\n", (long long)n, r->ok ? "ok" : "err",',
            "           r->ok ? (long long)r->value : (long long)r->error, (long long)describeWide(r),",
            "           (long long)roundTrip(n));",
            "  }",
            "  /* a Result the C side builds itself, handed to Nish by pointer */",
            "  struct nish_result_i64_i32 made = { true, 5000000000LL, 0 };",
            '  printf("C-built %lld ", (long long)describeWide(&made));',
            "  made.ok = false; made.error = 7;",
            '  printf("%lld\\n", (long long)describeWide(&made));',
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const wideExe = path.join(interopDir, "res_wide_driver")
        const wideCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("res_wide", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            wideDriver,
            "-o",
            wideExe,
          ],
          { cwd: root }
        )
        const wideRun = wideCc.status === 0 ? spawnSync(wideExe) : null
        check(
          "a -Werror C driver calls a Result<i64, i32> export in and out by pointer while Nish-to-Nish calls pass it by value",
          wideRun !== null &&
            String(wideRun.stdout).trim().split("\n").join(" | ") ===
              "halfWide(8) ok 4 via 4 round 1 | halfWide(9) err 9 via -9 round -1 | C-built 5000000000 -7",
          String(wideCc.stderr) + (wideRun ? String(wideRun.stdout) + String(wideRun.stderr) : "")
        )
      }

      // A generic function's and a generic class's instances are listed in the
      // header like any export, so they keep the pointer too: they are created
      // after pass 1, and a `described` mark set before they existed left them
      // by value while the header declared the pointer. `both` is a root export
      // calling them, so caller and callee must agree as well.
      const wideGenSrc = path.join(interopDir, "res_wide_gen.ts")
      fs.writeFileSync(
        wideGenSrc,
        `export const pick = <T>(x: T, n: i64): Result<i64, i32> => {
  if (n > toI64(0)) {
    return Ok(n);
  }
  return Err(1);
};

export class Box<T> {
  v: T;
  constructor(v: T) {
    this.v = v;
  }
  get(n: i64): Result<i64, i32> {
    if (n > toI64(0)) {
      return Ok(n);
    }
    return Err(2);
  }
}

export const both = (n: i64): i64 => {
  const r = pick(toI32(1), n);
  const s = new Box<i32>(1).get(n);
  if (!r.isOk() || !s.isOk()) {
    return toI64(-1);
  }
  return r.value === s.value ? r.value : toI64(0);
};
`
      )
      const wideGen = emit(wideGenSrc, ["--emit-header", sidecar("res_wide_gen", "h")])
      const wideGenHeader = wideGen.status === 0 ? fs.readFileSync(sidecar("res_wide_gen", "h"), "utf8") : ""
      const wideGenIr = wideGen.status === 0 ? fs.readFileSync(sidecar("res_wide_gen", "ll"), "utf8") : ""
      const wideGenWasiDir = path.join(interopDir, "res_wide_gen_wasi")
      fs.mkdirSync(wideGenWasiDir, { recursive: true })
      const wideGenWasi = spawnNish([wideGenSrc, "-o", wideGenWasiDir + path.sep, "--profile", "wasi"], {
        cwd: root,
      })
      const wideGenWasiLl = path.join(wideGenWasiDir, "res_wide_gen.ll")
      const wideGenWasiIr =
        wideGenWasi.status === 0 && fs.existsSync(wideGenWasiLl) ? fs.readFileSync(wideGenWasiLl, "utf8") : ""
      const wideGenPointer = [
        /^define [^\n]*%struct\.nish_result\.i64\.i32\* @pick\$i32\(/m,
        /^define [^\n]*%struct\.nish_result\.i64\.i32\* @Box\$i32\.get\(/m,
      ]
      check(
        "res_wide_gen: a generic function's and a generic method's instances keep the pointer in the .ll, under --emit-header and --profile wasi, as res_wide_gen.h declares them",
        wideGenHeader.includes(
          'struct nish_result_i64_i32 *nish_gen_pick_i32(int32_t x, int64_t n) NISH_SYMBOL("pick$i32");'
        ) &&
          wideGenHeader.includes(
            'struct nish_result_i64_i32 *nish_gen_Box_i32_get(struct nish_gen_Box_i32 *this_, int64_t n) NISH_SYMBOL("Box$i32.get");'
          ) &&
          wideGenPointer.every((re) => re.test(wideGenIr) && re.test(wideGenWasiIr)),
        wideGen.stderr +
          String(wideGenWasi.stderr) +
          [wideGenIr, wideGenWasiIr]
            .map((ir) =>
              ir
                .split("\n")
                .filter((l) => l.startsWith("define"))
                .join("\n")
            )
            .join("\n--\n")
      )
      if (wideGen.status === 0) {
        const wideGenDriver = path.join(interopDir, "res_wide_gen_driver.c")
        fs.writeFileSync(
          wideGenDriver,
          [
            "#include <stdio.h>",
            '#include "res_wide_gen.h"',
            "int main(void) {",
            "  struct nish_result_i64_i32 *r = nish_gen_pick_i32(1, 6);",
            "  struct nish_result_i64_i32 *e = nish_gen_pick_i32(1, -3);",
            '  printf("%s %lld | %s %lld | both %lld\\n", r->ok ? "ok" : "err", (long long)(r->ok ? r->value : r->error),',
            '         e->ok ? "ok" : "err", (long long)(e->ok ? e->value : e->error), (long long)both(6));',
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const wideGenExe = path.join(interopDir, "res_wide_gen_driver")
        const wideGenCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("res_wide_gen", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            wideGenDriver,
            "-o",
            wideGenExe,
          ],
          { cwd: root }
        )
        const wideGenRun = wideGenCc.status === 0 ? spawnSync(wideGenExe) : null
        check(
          "a -Werror C driver calls a generic Result<i64, i32> instance by pointer, as the header declares it",
          wideGenRun !== null && String(wideGenRun.stdout).trim() === "ok 6 | err 1 | both 6",
          String(wideGenCc.stderr) + (wideGenRun ? String(wideGenRun.stdout) + String(wideGenRun.stderr) : "")
        )
      }

      // A task's entry is called from `nish/threads` with the Result as the
      // module passes it, its arms; an entry exported under --emit-header takes
      // the arena pointer instead. The spawn converts on the spawning thread, so
      // without that conversion the task reads the arms as a pointer and crashes.
      const taskSrc = path.join(interopDir, "res_wide_task.ts")
      fs.writeFileSync(
        taskSrc,
        `// keep is private, orZero is exported: under --emit-header the export takes
// the arena pointer and the private one the arms.
import { scope } from "nish/threads";

const keep = (r: Result<i64, i32>): i64 => r.unwrapOr(toI64(-1));

export const orZero = (r: Result<i64, i32>): i64 => r.unwrapOr(toI64(0));

export const main = (): i32 => {
  const out: i64[] = [toI64(0), toI64(0), toI64(0)];
  const good: Result<i64, i32> = Ok(toI64(50000) * toI64(100000));
  const bad: Result<i64, i32> = Err(7);
  {
    using s = scope();
    s.spawn(keep, good, out, 0);
    s.spawn(orZero, good, out, 1);
    s.spawn(orZero, bad, out, 2);
  }
  console.log(\`\${out[0]} \${out[1]} \${out[2]}\`);
  return 0;
};
`
      )
      const taskExe = path.join(interopDir, "res_wide_task.exe")
      const taskBuild = spawnNish(
        [
          taskSrc,
          "--allow-panics",
          "--emit-header",
          sidecar("res_wide_task", "h"),
          "-o",
          path.join(interopDir, "res_wide_task") + path.sep,
          "--link",
          taskExe,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const taskRun = taskBuild.status === 0 ? spawnSync(taskExe, { encoding: "utf8" }) : null
      check(
        "a spawned task whose entry is a Result<i64, i32> export under --emit-header reads the Result it was handed",
        taskRun !== null && taskRun.status === 0 && taskRun.stdout === "5000000000 5000000000 0\n",
        String(taskBuild.stderr) +
          (taskRun ? `exit ${taskRun.status}\n${taskRun.stdout}${taskRun.stderr}` : "")
      )
      const resShim = res.status === 0 ? fs.readFileSync(sidecar("res_export", "napi.c"), "utf8") : ""
      check(
        "res_export.napi.c boxes a by-value Result as { ok, value } / { ok, error } and skips the pointer ones",
        resShim.includes(
          "static napi_status nish_napi_result(napi_env env, bool ok, napi_value payload, napi_value *out)"
        ) &&
          resShim.includes('napi_set_named_property(env, obj, ok ? "value" : "error", payload)') &&
          resShim.includes('{"half", nish_shim_sync_half},') &&
          resShim.includes('{"describe", nish_shim_sync_describe},') &&
          resShim.includes('napi_get_named_property(env, argv[0], r_flag ? "value" : "error", &r_arm)') &&
          resShim.includes(
            "openFile(path: string): Result<number, IoError> -- not bridged: it returns Result<number, IoError>"
          ),
        resShim
      )
      if (res.status === 0) {
        if (hasNodeHeaders) {
          const addon = path.join(interopDir, "res_export.node")
          const b = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              sidecar("res_export", "ll"),
              "runtime/runtime.c",
              sidecar("res_export", "napi.c"),
              "-o",
              addon,
              "--profile",
              "napi",
            ],
            { cwd: root }
          )
          const script = [
            'import { createRequire } from "node:module";',
            `const api = createRequire(import.meta.url)(${JSON.stringify(addon)});`,
            "const out = [api.half(8), api.half(7), api.checkPort(0), api.checkPort(443)].map((r) => JSON.stringify(r));",
            "out.push(api.describe({ ok: true, value: 41 }), api.describe({ ok: false, error: 5 }), api.describe(api.half(9)));",
            "try { api.describe(7); } catch (e) { out.push(e.message); }",
            "console.log(out.join(' '));",
          ].join("\n")
          const r =
            b.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
          check(
            "N-API: a by-value Result crosses both ways as { ok: true, value } / { ok: false, error }",
            r !== null &&
              String(r.stdout).trim() ===
                '{"ok":true,"value":4} {"ok":false,"error":7} {"ok":false,"error":0} {"ok":true} 41 -5 -9' +
                  " describe: argument 1 (r) must be { ok: true, value } or { ok: false, error }",
            String(b.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
          )
        }
        if (has("wasm-ld")) {
          // The freestanding wasm profile has no string runtime, so the wasm half
          // uses the scalar-only subset of the same four functions.
          const src = path.join(interopDir, "res_wasm.ts")
          fs.writeFileSync(
            src,
            [
              "export const half = (n: i32): Result<i32, i32> => {",
              "  if (n % 2 !== 0) { return Err(n); }",
              "  return Ok(n / 2);",
              "};",
              "export const checkPort = (port: i32): Result<void, i32> => {",
              "  if (port <= 0) { return Err(port); }",
              "  return Ok();",
              "};",
              "export const describe = (r: Result<i32, i32>): i32 => {",
              "  if (r.isErr()) { return -r.error; }",
              "  return r.value;",
              "};",
              "",
            ].join("\n")
          )
          const scalar = emit(src, ["--emit-dts", sidecar("res_wasm", "d.ts")])
          const wasm = path.join(interopDir, "res_wasm.wasm")
          const w =
            scalar.status === 0
              ? spawnSync(
                  "bash",
                  ["scripts/build.sh", sidecar("res_wasm", "ll"), "-o", wasm, "--profile", "wasm"],
                  { cwd: root }
                )
              : { status: 1, stderr: scalar.stderr }
          const script = [
            'import { readFileSync } from "node:fs";',
            `const { load } = await import(${JSON.stringify(sidecar("res_wasm", "mjs"))});`,
            `const api = await load(readFileSync(${JSON.stringify(wasm)}));`,
            "const out = [api.half(8), api.half(7), api.checkPort(0), api.checkPort(443)].map((r) => JSON.stringify(r));",
            "out.push(api.describe({ ok: true, value: 41 }), api.describe({ ok: false, error: 5 }), api.describe(api.half(9)));",
            "try { api.describe(7); } catch (e) { out.push(e.message); }",
            "console.log(out.join(' '));",
          ].join("\n")
          const r =
            w.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
          check(
            "wasm: the companion loader packs and unpacks the i64 a by-value Result crosses in",
            r !== null &&
              String(r.stdout).trim() ===
                '{"ok":true,"value":4} {"ok":false,"error":7} {"ok":false,"error":0} {"ok":true} 41 -5 -9' +
                  " expected { ok: true, value } or { ok: false, error }",
            String(w.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
          )
        }
      }

      // ---- WP15/WP8: the numeric widths across the N-API boundary ---------------------
      // The shim's reader and boxer tables knew i32 / f64 / bool / i64 and nothing else, so
      // a function mentioning u8, u16, u32, u64 or f32 was dropped from the addon instead of
      // bridged. Checks:
      //   - each width is read with the getter of its own family, and the two that N-API has
      //     no getter for (u8 / u16 from ToUint32, f32 from a double) are narrowed explicitly
      //   - the shim still compiles under -std=c11 -Wall -Wextra -Werror
      //   - the built addon truncates an out-of-range JS number exactly as a typed array
      //     store does, hands back a u32 above 2^31 as a positive number, round-trips an f32
      //     through the f64 JS holds it in, and takes both arms of a narrow packed `Result`
      //   - a function that genuinely cannot cross is named in the shim with the position and
      //     the type that stopped it, which is what a silent omission hid
      const widths = emit("tests/self/interop-widths.ts", [
        "--emit-header",
        sidecar("interop-widths", "h"),
        "--emit-napi",
        sidecar("interop-widths", "napi.c"),
      ])
      const widthsShim =
        widths.status === 0 ? fs.readFileSync(sidecar("interop-widths", "napi.c"), "utf8") : ""
      check(
        "interop-widths.napi.c bridges u8/u16/u32/u64/f32 instead of skipping them",
        // u8: ToUint32 into a temporary, then the width's own modulus.
        widthsShim.includes("if (napi_get_value_uint32(env, argv[0], &x_raw) != napi_ok)") &&
          widthsShim.includes("uint8_t x = (uint8_t)x_raw;") &&
          widthsShim.includes("uint16_t x = (uint16_t)x_raw;") &&
          // u32 needs no temporary: the getter already writes its type.
          widthsShim.includes("uint32_t x;\n  if (napi_typeof(env, argv[0], &type)") &&
          widthsShim.includes("napi_get_value_bigint_uint64(env, argv[0], &x, &nish_lossless)") &&
          widthsShim.includes("float x = nish_napi_f32(x_raw);") &&
          widthsShim.includes("static float nish_napi_f32(double value) {") &&
          // The boxers: unsigned goes back through napi_create_uint32, f32 as a double.
          widthsShim.includes("uint32_t result = highBit();") &&
          widthsShim.includes("napi_create_uint32(env, result, &out)") &&
          widthsShim.includes("napi_create_bigint_uint64(env, result, &out)") &&
          // Both arms of Result<f32, u8> narrow, each through its own temporary.
          widthsShim.includes("if (r_flag) r.as.value = nish_napi_f32(r_value_raw);") &&
          widthsShim.includes("if (!r_flag) r.as.error = (uint8_t)r_error_raw;") &&
          !widthsShim.includes("not bridged"),
        widthsShim || widths.stderr
      )

      // A module whose functions cannot cross at all: the shim must name each one
      // and say which position and which type stopped it.
      const skipsSrc = path.join(interopDir, "napi_skips.ts")
      fs.writeFileSync(
        skipsSrc,
        [
          "export class Point {",
          "  x: number = 0;",
          "}",
          "",
          "export const move = (p: Point, dx: number): Point => {",
          "  p.x = p.x + dx;",
          "  return p;",
          "};",
          "",
          "export const origin = (): Point => {",
          "  return new Point();",
          "};",
          "",
        ].join("\n")
      )
      const skips = emit(skipsSrc, ["--emit-napi", sidecar("napi_skips", "napi.c")])
      const skipsShim = skips.status === 0 ? fs.readFileSync(sidecar("napi_skips", "napi.c"), "utf8") : ""
      check(
        "an unbridgeable function is named in the shim with the position and type that stopped it",
        skipsShim.includes("move(p: Point, dx: number): Point -- not bridged: parameter 1 (p) is Point") &&
          skipsShim.includes("origin(): Point -- not bridged: it returns Point") &&
          skipsShim.includes("/* Not bridged, and why."),
        skipsShim || skips.stderr
      )

      if (widths.status === 0) {
        const r = spawnSync("clang", [...strictC, "-fsyntax-only", "-x", "c", sidecar("interop-widths", "h")])
        check(
          "interop-widths.h compiles under -std=c11 -Wall -Wextra -Werror",
          r.status === 0,
          String(r.stderr)
        )
      }
      // The shim needs node_api.h to compile at all, so this is the same skip the
      // other addon checks take when the Node headers are not installed.
      if (hasNodeHeaders && widths.status === 0 && skips.status === 0) {
        for (const stem of ["interop-widths", "napi_skips"]) {
          const r = spawnSync("clang", [
            ...strictC,
            `-I${nodeInclude}`,
            "-fsyntax-only",
            sidecar(stem, "napi.c"),
          ])
          check(
            `${stem}.napi.c compiles under -std=c11 -Wall -Wextra -Werror`,
            r.status === 0,
            String(r.stderr)
          )
        }
      }
      if (widths.status === 0 && hasNodeHeaders) {
        const addon = path.join(interopDir, "interop-widths.node")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            sidecar("interop-widths", "ll"),
            "runtime/runtime.c",
            sidecar("interop-widths", "napi.c"),
            "-o",
            addon,
            "--profile",
            "napi",
          ],
          { cwd: root }
        )
        const script = [
          'import { createRequire } from "node:module";',
          `const a = createRequire(import.meta.url)(${JSON.stringify(addon)});`,
          "const out = [];",
          // Boundaries, and the two out-of-range values whose behaviour is the decision:
          // ToUint32 then the width's modulus, exactly as a typed-array store.
          "out.push(a.echoU8(0), a.echoU8(255), a.echoU8(300), a.echoU8(-1));",
          "out.push(a.echoU16(0), a.echoU16(65535), a.echoU16(65536), a.echoU16(-1));",
          "out.push(a.echoU32(0), a.echoU32(4294967295), a.echoU32(-1));",
          "out.push(String(a.echoU64(0n)), String(a.echoU64((1n << 64n) - 1n)));",
          // 0.1 has no f32, so the round trip must come back as Math.fround(0.1) and not as 0.1.
          "out.push(a.echoF32(0.1) === Math.fround(0.1), a.echoF32(0.1) === 0.1);",
          // A double past the float range must be an infinity, not undefined behaviour.
          "out.push(a.echoF32(1e39), a.echoF32(-1e39), Number.isNaN(a.echoF32(NaN)));",
          "out.push(a.mixWidths(255, 65535, 4294967295, 0.5), a.highBit());",
          "out.push(JSON.stringify(a.halve(9)), JSON.stringify(a.halve(-1)));",
          "out.push(a.orError({ ok: true, value: 0.25 }), a.orError({ ok: false, error: 200 }), a.orError(a.halve(-1)));",
          'try { a.echoU8("x"); } catch (e) { out.push(e.message); }',
          "console.log(out.join(' | '));",
        ].join("\n")
        const r =
          b.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
        const expected = [
          "0 | 255 | 44 | 255",
          "0 | 65535 | 0 | 65535",
          "0 | 4294967295 | 4294967295",
          "0 | 18446744073709551615",
          "true | false",
          "Infinity | -Infinity | true",
          "4295033085.5 | 4294967295",
          '{"ok":true,"value":4.5} | {"ok":false,"error":255}',
          "0.25 | 200 | 255",
          "echoU8: argument 1 (x) must be a number",
        ].join(" | ")
        check(
          "N-API: u8/u16/u32 truncate as a typed-array store, u64 is a bigint, f32 round-trips, and a u32 above 2^31 stays positive",
          r !== null && String(r.stdout).trim() === expected,
          String(b.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      }

      // ---- WP8/WP15: the unsigned widths across the wasm boundary ---------------------
      // The wasm ABI has four value types, so `u8` / `u16` / `u32` share one with `i32` and
      // `u64` shares one with `i64`, and the generated loader is the only place the range
      // can be restored. `--emit-dts` used to declare these signatures while the loader
      // wrote no entry for them at all, so `load()` handed back an object missing the
      // function the `.d.ts` promised. Checks:
      //   - every function the `.d.ts` declares has an entry in the companion `.mjs`
      //     (the two files are generated from one predicate, and this says so)
      //   - the loader masks a narrow argument on the way in, narrows a `u8` / `u16`
      //     result the callee never narrowed, and hands back a `u32` above 2^31 and a
      //     `u64` above 2^63 *positive* rather than as the signed value wasm returns
      const unsignedSrc = "tests/self/interop-unsigned.ts"
      const unsigned = emit(unsignedSrc, ["--emit-dts", sidecar("interop-unsigned", "d.ts")])
      const unsignedDts =
        unsigned.status === 0 ? fs.readFileSync(sidecar("interop-unsigned", "d.ts"), "utf8") : ""
      const unsignedMjs =
        unsigned.status === 0 ? fs.readFileSync(sidecar("interop-unsigned", "mjs"), "utf8") : ""
      check(
        "interop-unsigned.d.ts declares the unsigned widths as `number` / `bigint`",
        unsignedDts.includes("  idU8(x: number): number;") &&
          unsignedDts.includes("  idU32(x: number): number;") &&
          unsignedDts.includes("  idU64(x: bigint): bigint;"),
        unsignedDts
      )
      // The regression guard, and the general one: a `.d.ts` may not promise a function
      // its loader omits. Before the fix `interop-unsigned.mjs` had none of these ten.
      // The expected count is spelled out so a generator that started declaring nothing
      // could not pass this by having nothing to miss. It takes in `nish_reset_arena` and
      // `nish_free_arena` where the module links the arena, as the three of `strings` do.
      for (const [stem, declares] of [
        ["add", 1],
        ["strings", 5],
        ["arrays", 9],
        ["res_wasm", 3],
        ["interop-unsigned", 10],
      ]) {
        if (!fs.existsSync(sidecar(stem, "d.ts")) || !fs.existsSync(sidecar(stem, "mjs"))) {
          continue
        }
        const dts = fs.readFileSync(sidecar(stem, "d.ts"), "utf8")
        const mjs = fs.readFileSync(sidecar(stem, "mjs"), "utf8")
        const exportsAt = dts.indexOf("export interface Exports {")
        const exports = dts.slice(exportsAt, dts.indexOf("\n}\n", exportsAt))
        const declaredExports = [...exports.matchAll(/^ {2}(\w+)\(/gm)].map((m) => m[1])
        const missing = declaredExports.filter((name) => !new RegExp(`^ {4}${name}: `, "m").test(mjs))
        check(
          `${stem}.mjs implements every function ${stem}.d.ts declares (${declares})`,
          declaredExports.length === declares && missing.length === 0,
          `declared ${declaredExports.length}, expected ${declares}; declared but not loaded: ${missing.join(", ")}`
        )
      }
      // Both halves of the skip message: `names`, whose `string[]` result needs the full
      // runtime, and `among`, whose second argument does. A `string` crosses either way
      // (WP50 stage 4, WP97 S10), so `spell` is declared.
      const skipSrc = path.join(interopDir, "skip_reasons.ts")
      fs.writeFileSync(
        skipSrc,
        [
          "export const spell = (n: i32): string => {",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
          "  return `${n}`;",
          "};",
          "export const names = (n: i32): string[] => {",
          // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
          "  return [`${n}`];",
          "};",
          // WP30's negative half. Adding the unsigned widths to the typed-view
          // table moved the line between an element type that crosses and one that
          // does not, and these two are what must stay on the far side of it: a
          // `boolean` element would need 0/1 validation per element rather than a
          // view, and a `string` element is a pointer into the arena. Without this,
          // a future row added to `typedView` by pattern-matching on the others
          // could let either through and nothing would notice.
          "export const countTrue = (flags: boolean[]): i32 => {",
          "  let n = 0;",
          "  for (let i = 0; i < flags.length; i++) {",
          "    if (flags[i]) {",
          "      n = n + 1;",
          "    }",
          "  }",
          "  return n;",
          "};",
          "export const among = (name: string, names: string[]): boolean => names.indexOf(name) >= 0;",
          "export const widest = (names: string[]): i32 => {",
          "  return names.length;",
          "};",
          "",
        ].join("\n")
      )
      const skippedDts = emit(skipSrc, ["--emit-dts", sidecar("skip_reasons", "d.ts")])
      const skipDts = skippedDts.status === 0 ? fs.readFileSync(sidecar("skip_reasons", "d.ts"), "utf8") : ""
      const skipMjs = skippedDts.status === 0 ? fs.readFileSync(sidecar("skip_reasons", "mjs"), "utf8") : ""
      check(
        "a skipped function names the argument or the result, and the type, that stopped it",
        skipDts.includes(
          "  // among(name: string, names: string[]): boolean  -- not exported to JS: argument 2 (names) is `string[]`,"
        ) &&
          skipDts.includes(
            "  // names(n: number): string[]  -- not exported to JS: the result is `string[]`,"
          ) &&
          skipDts.includes("  spell(n: number): string;"),
        skipDts
      )
      check(
        "an element type with no typed array is still declined, and named (boolean[], string[])",
        skipDts.includes(
          "  // countTrue(flags: boolean[]): number  -- not exported to JS: argument 1 (flags) is `boolean[]`,"
        ) &&
          skipDts.includes(
            "  // widest(names: string[]): number  -- not exported to JS: argument 1 (names) is `string[]`,"
          ) &&
          // And they are absent from the loader, not merely commented in the
          // declarations: the two files come from one predicate and this is the
          // half that would notice if they stopped doing so.
          skipMjs.length > 0 &&
          !skipMjs.includes("countTrue") &&
          !skipMjs.includes("widest"),
        skipDts + skipMjs
      )
      // WP58: a generic instance over a union is a struct the freestanding wasm
      // profile cannot hand to JavaScript, so an export returning `Box<Shape>`
      // is declined like any other runtime-backed result: commented with its
      // reason in the declarations, absent from the loader, and the module's
      // scalar export beside it still typed and loaded.
      const unionBoxSrc = path.join(interopDir, "union_generic_dts.ts")
      fs.writeFileSync(
        unionBoxSrc,
        [
          "enum Kind {",
          "  Circle,",
          "  Square,",
          "}",
          "class Circle {",
          "  readonly kind: Kind.Circle = Kind.Circle;",
          "  r: i32 = 1;",
          "}",
          "class Square {",
          "  readonly kind: Kind.Square = Kind.Square;",
          "  side: i32 = 2;",
          "}",
          "type Shape = Circle | Square;",
          "class Box<T> {",
          "  value: T;",
          "  constructor(value: T) {",
          "    this.value = value;",
          "  }",
          "}",
          "export const make = (n: i32): Box<Shape> => new Box<Shape>(n > 0 ? new Circle() : new Square());",
          "export const twice = (n: i32): i32 => n * 2;",
          "",
        ].join("\n")
      )
      const unionBox = emit(unionBoxSrc, ["--emit-dts", sidecar("union_generic_dts", "d.ts")])
      const unionBoxDts =
        unionBox.status === 0 ? fs.readFileSync(sidecar("union_generic_dts", "d.ts"), "utf8") : ""
      const unionBoxMjs =
        unionBox.status === 0 ? fs.readFileSync(sidecar("union_generic_dts", "mjs"), "utf8") : ""
      check(
        "--emit-dts declines an export returning a generic instance over a union, with its reason",
        unionBoxDts.includes(
          "  // make(n: number): Box$un2.$Circle.$Square  -- not exported to JS: the result is `Box$un2.$Circle.$Square`, which needs the Nish runtime the freestanding wasm profile does not include"
        ) &&
          unionBoxDts.includes("  twice(n: number): number;") &&
          unionBoxMjs.length > 0 &&
          !unionBoxMjs.includes("make") &&
          unionBoxMjs.includes("twice"),
        `exit ${unionBox.status}\n${unionBox.stderr ?? ""}\n${unionBoxDts}${unionBoxMjs}`
      )
      // WP30: the same widths as arrays, where the masks above have no
      // counterpart. An element never travels in a wasm value type -- it is a byte
      // in `data` that the typed array reads unsigned -- so a mask here would be
      // wrong rather than redundant, and `& 0xff` appearing in this loader would
      // mean a generator had copied the scalar rule into a place it does not hold.
      const unsignedArrays = emit("tests/self/interop-unsigned-arrays.ts", [
        "--emit-dts",
        sidecar("interop-unsigned-arrays", "d.ts"),
      ])
      const unsignedArraysMjs =
        unsignedArrays.status === 0 ? fs.readFileSync(sidecar("interop-unsigned-arrays", "mjs"), "utf8") : ""
      check(
        "interop-unsigned-arrays.mjs marshals an unsigned element by view and masks only the scalars",
        // Arrays: the constructor and the element size, and nothing else.
        unsignedArraysMjs.includes('arrayIn(xs, Uint8Array, 1, "sumU8: argument 1 (xs)")') &&
          unsignedArraysMjs.includes('arrayIn(xs, Uint16Array, 2, "sumU16: argument 1 (xs)")') &&
          unsignedArraysMjs.includes('arrayIn(xs, BigUint64Array, 8, "sumU64: argument 1 (xs)")') &&
          unsignedArraysMjs.includes("arrayOut(raw.highU8(), Uint8Array)") &&
          unsignedArraysMjs.includes("arrayOut(raw.maxU32(), Uint32Array)") &&
          // `fillU8` is the whole rule in one call: the `u8[]` crosses in memory
          // and is handed over untouched, the scalar `u8` crosses in an i32 value
          // type and is masked, and the arena bytes come back to the caller.
          unsignedArraysMjs.includes("raw.fillU8(xs$, v & 0xff)") &&
          unsignedArraysMjs.includes("copyBack(xs$, xs)") &&
          unsignedArraysMjs.includes("raw.countU8(xs$, needle & 0xff)") &&
          // A scalar `u64` *result* still needs its reading restored, so the two
          // rules coexist in this file rather than one having replaced the other.
          unsignedArraysMjs.includes("BigInt.asUintN(64, raw.sumU64(xs$))") &&
          // And no mask is ever applied to a marshalled array: a `>>> 0` on a
          // `Uint32Array` result would be the scalar rule copied where it is wrong.
          !unsignedArraysMjs.includes("arrayOut(raw.maxU32(), Uint32Array) >>>") &&
          !unsignedArraysMjs.includes("arrayOut(raw.highU8(), Uint8Array) &"),
        unsignedArraysMjs
      )
      check(
        "interop-unsigned.mjs masks a narrow argument in, narrows a narrow result out, and reads u32/u64 unsigned",
        unsignedMjs.includes("idU8: (x) => raw.idU8(x & 0xff) & 0xff,") &&
          unsignedMjs.includes("idU16: (x) => raw.idU16(x & 0xffff) & 0xffff,") &&
          unsignedMjs.includes("idU32: (x) => raw.idU32(x) >>> 0,") &&
          unsignedMjs.includes("idU64: (x) => BigInt.asUintN(64, raw.idU64(x)),") &&
          unsignedMjs.includes("scaleF32: raw.scaleF32,"),
        unsignedMjs
      )
      if (unsigned.status === 0) {
        declarationsForTsc.push({ stem: "interop-unsigned", file: sidecar("interop-unsigned", "d.ts") })
      }
      if (has("wasm-ld")) {
        const wasm = path.join(interopDir, "interop-unsigned.wasm")
        const w =
          unsigned.status === 0
            ? spawnSync(
                "bash",
                ["scripts/build.sh", sidecar("interop-unsigned", "ll"), "-o", wasm, "--profile", "wasm"],
                { cwd: root }
              )
            : { status: 1, stderr: unsigned.stderr }
        // Boundaries on both sides of every width, the truncations on the way in, and the
        // two results a signed read would get wrong: 4294967295 and 2^64 - 1.
        const script = [
          'import { readFileSync } from "node:fs";',
          `const { load } = await import(${JSON.stringify(sidecar("interop-unsigned", "mjs"))});`,
          `const api = await load(readFileSync(${JSON.stringify(wasm)}));`,
          "const out = [];",
          "out.push(api.idU8(0), api.idU8(255), api.idU8(256), api.idU8(300), api.idU8(-1));",
          "out.push(api.addU8(200, 100), api.addU8(255, 1));",
          "out.push(api.idU16(0), api.idU16(65535), api.idU16(65536), api.idU16(-1));",
          "out.push(api.addU16(65535, 2), api.widen(300));",
          "out.push(api.idU32(0), api.idU32(2147483648), api.idU32(4294967295), api.addU32(4294967295, 2));",
          "out.push(api.idU64(0n), api.idU64(2n ** 63n), api.idU64(2n ** 64n - 1n), api.addU64(2n ** 64n - 1n, 1n));",
          "out.push(api.scaleF32(0.5), api.scaleF32(Math.fround(0.1)) === Math.fround(0.2));",
          "console.log(out.join(' '));",
        ].join("\n")
        const r =
          w.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
        check(
          "wasm: the loader puts every unsigned width back in range (a u32 above 2^31 arrives positive)",
          r !== null &&
            String(r.stdout).trim() ===
              "0 255 0 44 255 44 0 0 65535 0 65535 1 44 0 2147483648 4294967295 1 " +
                "0 9223372036854775808 18446744073709551615 0 1 true",
          String(w.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      }

      // ---- WP4/WP8: arrays and strings across the boundary ----------------------------
      // examples/arrays.ts takes and returns Int32Array / Float64Array / BigInt64Array. Checks:
      //   - the header spells a read-only array parameter `const nish_array *` and a written one
      //     `nish_array *`, compiles under -Werror, and a C driver passes a stack-built header
      //   - the .d.ts declares typed-array signatures, type-checks, and its companion .mjs loader
      //     marshals typed arrays into the wasm build (linked with runtime/runtime-wasm.c),
      //     copies results out, copies written parameters back, and survives a trap
      //   - the N-API addon borrows typed arrays (zero-copy, `fill` mutates in place), returns
      //     fresh typed arrays, bridges strings, and agrees with the wasm build value for value
      const arraysHeader = arrays.status === 0 ? fs.readFileSync(sidecar("arrays", "h"), "utf8") : ""
      check(
        "arrays.h: read-only array parameters are `const nish_array *`, written ones `nish_array *`, results `nish_array *`",
        arraysHeader.includes("double sumF64(const nish_array *xs);") &&
          arraysHeader.includes("void fill(nish_array *xs, int32_t v);") &&
          arraysHeader.includes("nish_array *scale(const nish_array *xs, double k);") &&
          arraysHeader.includes("-- xs: int32_t elements, returns int64_t elements"),
        arraysHeader || arrays.stderr
      )
      const arraysDts = arrays.status === 0 ? fs.readFileSync(sidecar("arrays", "d.ts"), "utf8") : ""
      check(
        "arrays.d.ts declares typed-array signatures and the runtime exports",
        arraysDts.includes("  scale(xs: Float64Array, k: number): Float64Array;") &&
          arraysDts.includes("  sumI64(xs: BigInt64Array): bigint;") &&
          arraysDts.includes("  fill(xs: Int32Array, v: number): void;") &&
          arraysDts.includes("  nish_reset_arena(): void;"),
        arraysDts || arrays.stderr
      )
      check(
        "--emit-dts writes the companion loader arrays.mjs with arena-scoped marshalling",
        fs.existsSync(sidecar("arrays", "mjs")) &&
          fs
            .readFileSync(sidecar("arrays", "mjs"), "utf8")
            .includes("raw.nish_alloc_array(BigInt(elemSize), BigInt(value.length))"),
        arrays.stderr
      )
      if (fs.existsSync(sidecar("arrays", "d.ts"))) {
        declarationsForTsc.push({ stem: "arrays", file: sidecar("arrays", "d.ts") })
      }
      if (arrays.status === 0) {
        const r = spawnSync("clang", [...strictC, "-fsyntax-only", "-x", "c", sidecar("arrays", "h")])
        check("arrays.h compiles under -std=c11 -Wall -Wextra -Werror", r.status === 0, String(r.stderr))
        const arraysDriver = path.join(interopDir, "arrays_driver.c")
        fs.writeFileSync(
          arraysDriver,
          [
            "#include <stdio.h>",
            "#include <string.h>",
            '#include "arrays.h"',
            "int main(int argc, char **argv) {",
            "  /* The refusals: sumI32's Err arm, and squares and sumI64 reporting and exiting 1. */",
            '  if (argc > 1 && strcmp(argv[1], "sumI32") == 0) {',
            "    int32_t big[2] = {2147483647, 1};",
            "    nish_array over = {2, 2, (char *)big};",
            "    nish_result_i32_i32_word r = sumI32(&over);",
            '    printf("ok %d error %d\\n", r.ok, r.as.error);',
            "    return 0;",
            "  }",
            '  if (argc > 1 && strcmp(argv[1], "squares") == 0) { squares(-1); return 0; }',
            '  if (argc > 1 && strcmp(argv[1], "squares46342") == 0) { squares(46342); return 0; }',
            '  if (argc > 1 && strcmp(argv[1], "squares46341") == 0) {',
            "    nish_array *edge = squares(46341);",
            '    printf("len %llu last %d\\n", (unsigned long long)edge->len, ((int32_t *)edge->data)[edge->len - 1]);',
            "    return 0;",
            "  }",
            "  /* sumI64 at both limits: {MAX, 1} and {MIN, -1} overflow, {MAX - 1, 1} and {MIN + 1, -1} land on the limit. */",
            "  int64_t edges[4][2] = {{9223372036854775807LL, 1}, {-9223372036854775807LL - 1, -1}, {9223372036854775806LL, 1}, {-9223372036854775807LL, -1}};",
            '  const char *edgeArms[4] = {"sumI64", "sumI64Below", "sumI64AtMax", "sumI64AtMin"};',
            "  for (int e = 0; e < 4; e++) {",
            "    if (argc > 1 && strcmp(argv[1], edgeArms[e]) == 0) {",
            "      nish_array edge = {2, 2, (char *)edges[e]};",
            '      printf("%lld\\n", (long long)sumI64(&edge));',
            "      return 0;",
            "    }",
            "  }",
            "  int32_t buf[4] = {1, 2, 3, 4};",
            "  nish_array xs = {4, 4, (char *)buf}; /* a host buffer, borrowed for the calls */",
            "  int32_t before = sumI32(&xs).as.value;",
            "  fill(&xs, 5);",
            "  nish_array *sq = squares(4); /* arena-owned */",
            '  printf("sumI32 = %d; after fill buf[3] = %d, sum %d; squares len %llu last %d\\n", before, buf[3], sumI32(&xs).as.value, (unsigned long long)sq->len, ((int32_t *)sq->data)[3]);',
            "  nish_free_arena();",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const arraysExe = path.join(interopDir, "arrays_driver")
        const arraysCc = spawnSync(
          "clang",
          [
            ...strictC,
            "-O2",
            sidecar("arrays", "ll"),
            path.join(runtimeDir, "runtime.c"),
            path.join(runtimeDir, "runtime-text.c"),
            path.join(runtimeDir, "runtime-os.c"),
            arraysDriver,
            "-o",
            arraysExe,
          ],
          { cwd: root }
        )
        const arraysRun = arraysCc.status === 0 ? spawnSync(arraysExe) : null
        check(
          "a -Werror C driver passes a stack-built nish_array through arrays.h and reads a returned one",
          arraysRun !== null &&
            String(arraysRun.stdout).trim() ===
              "sumI32 = 10; after fill buf[3] = 5, sum 20; squares len 4 last 9",
          String(arraysCc.stderr) + (arraysRun ? String(arraysRun.stdout) + String(arraysRun.stderr) : "")
        )
        // Each refusal arrays.ts gives in place of a panic, reached from C: sumI32's Err arm,
        // and squares(-1) and an i64 overflow in sumI64 reported on stderr with exit 1.
        const edgeRun = (arm) =>
          arraysCc.status === 0 ? spawnSync(arraysExe, [arm], { encoding: "utf8" }) : null
        const [sq46341, sq46342, below, atMax, atMin] = [
          "squares46341",
          "squares46342",
          "sumI64Below",
          "sumI64AtMax",
          "sumI64AtMin",
        ].map(edgeRun)
        check(
          "arrays.ts at its edges: squares(46341) ends on 46340², squares(46342) exits 1, sumI64 exits 1 below i64 min and lands exactly on max and min",
          sq46341 !== null &&
            sq46341.status === 0 &&
            sq46341.stdout === "len 46341 last 2147395600\n" &&
            sq46342.status === 1 &&
            sq46342.stderr === "squares: n must be in 0..46341\n" &&
            below.status === 1 &&
            below.stderr === "sumI64: the sum overflows i64\n" &&
            atMax.status === 0 &&
            atMax.stdout === "9223372036854775807\n" &&
            atMin.status === 0 &&
            atMin.stdout === "-9223372036854775808\n",
          [sq46341, sq46342, below, atMax, atMin]
            .map((one) => (one ? `${one.status}: ${one.stdout}${one.stderr}` : "not built"))
            .join("\n")
        )
        const refusals =
          arraysCc.status === 0
            ? ["sumI32", "squares", "sumI64"].map((arm) => spawnSync(arraysExe, [arm], { encoding: "utf8" }))
            : []
        const [sumI32Err, squaresErr, sumI64Err] = refusals
        check(
          "arrays.ts refuses without a panic: sumI32 answers Err(1) past INT_MAX, squares(-1) and sumI64 past i64 max exit 1 with their message",
          refusals.length === 3 &&
            sumI32Err.status === 0 &&
            sumI32Err.stdout === "ok 0 error 1\n" &&
            squaresErr.status === 1 &&
            squaresErr.stderr === "squares: n must be in 0..46341\n" &&
            sumI64Err.status === 1 &&
            sumI64Err.stderr === "sumI64: the sum overflows i64\n",
          refusals.map((one) => `${one.status}: ${one.stdout}${one.stderr}`).join("\n")
        )
      }
      if (arrays.status === 0 && (has("wasm-ld") || hasNodeHeaders)) {
        const wasm = path.join(interopDir, "arrays.wasm")
        const addon = path.join(interopDir, "arrays.node")
        const stringsAddon = path.join(interopDir, "strings.node")
        let wasmOk = false
        if (has("wasm-ld")) {
          const w = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              sidecar("arrays", "ll"),
              "runtime/runtime-wasm.c",
              "-o",
              wasm,
              "--profile",
              "wasm",
            ],
            { cwd: root }
          )
          check(
            "wasm profile links examples/arrays.ts with runtime/runtime-wasm.c",
            w.status === 0,
            String(w.stderr)
          )
          wasmOk = w.status === 0
        }
        let napiOk = false
        if (hasNodeHeaders) {
          const b = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              sidecar("arrays", "ll"),
              "runtime/runtime.c",
              sidecar("arrays", "napi.c"),
              "-o",
              addon,
              "--profile",
              "napi",
            ],
            { cwd: root }
          )
          const s = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              sidecar("strings", "ll"),
              "runtime/runtime.c",
              sidecar("strings", "napi.c"),
              "-o",
              stringsAddon,
              "--profile",
              "napi",
            ],
            { cwd: root }
          )
          check(
            "napi profile builds arrays.node and strings.node",
            b.status === 0 && s.status === 0,
            String(b.stderr) + String(s.stderr)
          )
          napiOk = b.status === 0 && s.status === 0
        } else {
          skip(
            `Node headers not found (${path.join(nodeInclude, "node_api.h")}): arrays/strings addon build skipped`
          )
        }
        const script = [
          'import { readFileSync } from "node:fs";',
          'import { createRequire } from "node:module";',
          "const apis = {};",
          ...(wasmOk
            ? [
                `apis.wasm = await (await import(${JSON.stringify(sidecar("arrays", "mjs"))})).load(readFileSync(${JSON.stringify(wasm)}));`,
              ]
            : []),
          ...(napiOk ? [`apis.napi = createRequire(import.meta.url)(${JSON.stringify(addon)});`] : []),
          "const xs = new Float64Array([0.5, 1.5, 2.5]);",
          "const is = new Int32Array([1, 2, 3, 4]);",
          "const big = new Float64Array(1000000).fill(1);",
          "for (const [name, api] of Object.entries(apis)) {",
          "  const buf = new Int32Array(3);",
          "  api.fill(buf, 7);",
          '  let err = "";',
          "  try { api.sumF64(is); } catch (e) { err = e.constructor.name + ': ' + e.message; }",
          "  const row = [api.sumF64(xs), api.sumI32(is).value, Array.from(api.scale(xs, 2)).join(','), api.scale(xs, 2).constructor.name,",
          "    Array.from(api.squares(5)).join(','), api.widen(is).constructor.name, String(api.sumI64(new BigInt64Array([1n << 40n, 2n]))),",
          "    Array.from(buf).join(','), err, api.sumF64(big), api.sumF64(big)];",
          "  console.log(name + ' | ' + row.join(' | '));",
          // sumI32's Err arm: one past INT_MAX is Err(1), one below INT_MIN Err(-1).
          "  const over = api.sumI32(new Int32Array([2147483647, 1])), under = api.sumI32(new Int32Array([-2147483648, -1]));",
          "  console.log(name + ' err | ' + [over.ok, over.error, under.ok, under.error].join(' | '));",
          "}",
          // A trap inside wasm (squares(-1) reaches `exit(1)`, which a module that links no process
          // runtime lowers to `unreachable`) surfaces as a RuntimeError; the loader's `finally` releases
          // the arena and later calls still work. The native addon would exit the process with the
          // message instead, so only the wasm build is probed.
          ...(wasmOk
            ? [
                'let trap = ""; try { apis.wasm.squares(-1); } catch (e) { trap = e.constructor.name; }',
                "console.log('trap | ' + trap + ' | ' + apis.wasm.sumF64(xs));",
              ]
            : []),
          ...(napiOk
            ? [
                `const strings = createRequire(import.meta.url)(${JSON.stringify(stringsAddon)});`,
                'let serr = ""; try { strings.pick(true, 1, "b"); } catch (e) { serr = e.message; }',
                // BYTES-1 (docs/security/bytes.md): an array longer than 2^31-1 would
                // read as a negative `.length`, so the shim refuses it. The buffer is
                // zero pages the kernel maps on touch, and nothing touches it.
                'let lerr = ""; try { apis.napi.sumI32(new Int32Array(2 ** 31 + 5)); } catch (e) { lerr = e.constructor.name + ": " + e.message; }',
                "console.log('long | ' + lerr);",
                'console.log(["strings", strings.pick(true, "hello", "world"), strings.identity("caf\\u00e9 \\u{1F600}"), strings.len2("x"), serr].join(" | "));',
              ]
            : []),
        ].join("\n")
        const roundTrip =
          "4.5 | 10 | 1,3,5 | Float64Array | 0,1,4,9,16 | BigInt64Array | 1099511627778 | 7,7,7 | TypeError: sumF64: argument 1 (xs) must be a Float64Array | 1000000 | 1000000"
        const r =
          wasmOk || napiOk ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
        const lines = r ? String(r.stdout).trim().split("\n") : []
        const detail = r ? String(r.stdout) + String(r.stderr) : "not built"
        if (wasmOk) {
          check(
            "wasm: the companion loader marshals typed arrays in and out, copies `fill` back, and a 1M-element batch grows memory",
            lines.includes(`wasm | ${roundTrip}`),
            detail
          )
          check(
            "wasm: sumI32 answers its Err arm, 1 past INT_MAX and -1 past INT_MIN, as { ok: false, error }",
            lines.includes("wasm err | false | 1 | false | -1"),
            detail
          )
          check(
            "wasm: a trap (squares(-1) -> RuntimeError) releases the arena and the next call works",
            lines.includes("trap | RuntimeError | 4.5"),
            detail
          )
        }
        if (napiOk) {
          check(
            "N-API: typed arrays are borrowed (fill mutates the Int32Array in place), results are fresh typed arrays, i64 is a bigint",
            lines.includes(`napi | ${roundTrip}`),
            detail
          )
          check(
            "N-API: sumI32 answers its Err arm, 1 past INT_MAX and -1 past INT_MIN, as { ok: false, error }",
            lines.includes("napi err | false | 1 | false | -1"),
            detail
          )
          check(
            "N-API: strings cross both ways (UTF-8 preserved) and a non-string argument is a TypeError",
            lines.includes("strings | hello | café \u{1F600} | 2 | pick: argument 2 (a) must be a string"),
            detail
          )
          check(
            "N-API: a typed array longer than 2^31-1 is a TypeError, not an array whose length reads negative",
            lines.includes("long | TypeError: sumI32: argument 1 (xs) has more than 2147483647 elements"),
            detail
          )
          const ex = spawnSync("node", ["examples/node-addon.mjs", addon], { cwd: root })
          check(
            "examples/node-addon.mjs demonstrates the arrays addon (zero-copy fill, typed-array results)",
            ex.status === 0 &&
              String(ex.stdout).includes("fill(buf, 7) leaves buf = 7,7,7,7") &&
              String(ex.stdout).includes("scale([1,2,3], 2) = 2,4,6 (Float64Array)"),
            String(ex.stdout) + String(ex.stderr)
          )
        }
        if (wasmOk) {
          const host = spawnSync("node", ["examples/node-host.mjs", wasm, "scale", "f64:1,2,3", "2"], {
            cwd: root,
          })
          check(
            "examples/node-host.mjs picks up the companion loader and passes a Float64Array",
            String(host.stdout).trim() === "scale(1, 2, 3, 2) = 2, 4, 6",
            String(host.stdout) + String(host.stderr)
          )
        }
      }
    }

    // ---- WP31 §9: ranged parameters at the host boundary --------------------------------
    // An exported function with a ranged parameter checks it on entry, since a host may
    // pass any `int32_t`. C has nothing to catch, so the check is the panic (the golden
    // `interop_rng_host` and its `.c` host); the header says so and compiles under
    // `-pedantic`. JavaScript does, so the N-API shim and the wasm loader read the value as
    // the number it is and throw a RangeError before the call: ToInt32 would wrap
    // 4294967301 to 5, which is in range. A range inside data a host writes (an array, a
    // record's field) is not described by any sidecar.
    if (!only || "interop_rng".includes(only) || only.startsWith("interop_rng")) {
      const rngDir = path.join(buildDir, "interop_rng")
      fs.mkdirSync(rngDir, { recursive: true })
      const runtimeDir = path.join(root, "runtime")
      const rngFile = (ext) => path.join(rngDir, `interop_rng_host.${ext}`)
      // Relative to the root, as a host's build would name it: the comments quote it.
      const rngSource = "tests/cases/interop_rng_host.ts"
      const emitted = spawnNish(
        [
          rngSource,
          "-o",
          rngFile("ll"),
          "--emit-header",
          rngFile("h"),
          "--emit-dts",
          rngFile("d.ts"),
          "--emit-napi",
          rngFile("napi.c"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      check("interop_rng: every sidecar is written", emitted.status === 0, emitted.stderr)
      const rngText = (ext) =>
        emitted.status === 0 && fs.existsSync(rngFile(ext)) ? fs.readFileSync(rngFile(ext), "utf8") : ""
      // An argument its callee checks in the prologue is not checked at the call, so a
      // loop is warned (NL9013) about the private callee's argument alone.
      const loopJson = spawnNish(
        ["tests/cases/interop_rng_loop.ts", "-o", path.join(rngDir, "interop_rng_loop.ll"), "--json"],
        { cwd: root, encoding: "utf8" }
      )
      const loopWarnings = loopJson.stdout.split("\n").filter((l) => l.includes('"code":"NL9013"'))
      check(
        "interop_rng_loop: an argument the exported callee checks itself is not reported, the private callee's is",
        loopJson.status === 0 &&
          loopWarnings.length === 1 &&
          loopWarnings[0].includes('"line":14,"column":44'),
        loopJson.stdout + loopJson.stderr
      )
      const header = rngText("h")
      check(
        "interop_rng.h declares a ranged parameter `int32_t`, with its range and what leaving it does above the prototype",
        header.includes(
          "/* pick(base: number, day: integer<1, 7>): number -- day: panics outside [1, 7] */\nint32_t pick(int32_t base, int32_t day);"
        ) &&
          header.includes("int32_t low(int32_t x);") &&
          header.includes("-- buf: uint8_t elements, i: panics outside [0, 255] */") &&
          header.includes("/* lastDigit(n: number): integer<0, 9> */\nint32_t lastDigit(int32_t n);") &&
          header.includes("  int32_t day; /* day: integer<1, 7> */"),
        header
      )
      check(
        "interop_rng.h leaves a range inside an array or a record undeclared, with the existing line",
        header.includes(
          "/* count(xs: integer<0, 9>[]): number: not declared; no C spelling for one of its types. */"
        ) &&
          header.includes(
            "/* slotDay(s: Slot): number: not declared; no C spelling for one of its types. */"
          ) &&
          !header.includes("int32_t count(") &&
          !header.includes("int32_t slotDay("),
        header
      )
      if (!has("clang")) {
        skip("clang not found: interop_rng header and host builds skipped")
      } else if (emitted.status === 0) {
        const strict = [
          "-std=c11",
          "-Wall",
          "-Wextra",
          "-Werror",
          "-pedantic",
          `-I${runtimeDir}`,
          `-I${rngDir}`,
        ]
        const syn = spawnSync("clang", [...strict, "-fsyntax-only", "-x", "c", rngFile("h")])
        check(
          "interop_rng.h compiles under -std=c11 -Wall -Wextra -Werror -pedantic",
          syn.status === 0,
          String(syn.stderr)
        )
        // The header's own prototypes, called in range: what a C host that keeps to them sees.
        const driver = path.join(rngDir, "interop_rng_driver.c")
        fs.writeFileSync(
          driver,
          [
            "#include <stdio.h>",
            '#include "interop_rng_host.h"',
            "int main(void) {",
            "  uint8_t bytes[3] = {7, 8, 9};",
            "  nish_array buf = {3, 3, (char *)bytes};",
            '  printf("%d %d %d\\n", getByte(&buf, 2), pick(4, 7), low(-1));',
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const exe = path.join(rngDir, "interop_rng_driver")
        // The driver is what `-pedantic` holds to the header; the link reuses the
        // runtime objects every other case links against (`linkNative`).
        const driverObject = path.join(rngDir, "interop_rng_driver.o")
        const dc = spawnSync("clang", [...strict, "-O2", "-c", driver, "-o", driverObject])
        const cc = dc.status === 0 ? linkNative(exe, rngFile("ll"), { driver: driverObject }) : dc
        const run = cc.status === 0 ? spawnSync(exe) : null
        check(
          "a -pedantic C driver calls the ranged functions through interop_rng.h",
          run !== null && run.status === 0 && String(run.stdout).trim() === "9 47 127",
          String(cc.stderr) + (run ? String(run.stdout) + String(run.stderr) : "")
        )
      }

      const dts = rngText("d.ts")
      check(
        "interop_rng.d.ts declares a ranged parameter `number` and names the range the loader checks",
        dts.includes(
          "  /** tests/cases/interop_rng_host.ts: pick(base: number, day: integer<1, 7>): number. Throws a RangeError unless day is an integer in [1, 7]. */\n  pick(base: number, day: number): number;"
        ) &&
          dts.includes("  lastDigit(n: number): number;") &&
          dts.includes("  // count(xs: integer<0, 9>[]): number  -- not exported to JS") &&
          dts.includes("  // slotDay(s: Slot): number  -- not exported to JS"),
        dts
      )
      if (dts.length > 0) {
        declarationsForTsc.push({ stem: "interop_rng", file: rngFile("d.ts") })
      }

      // One script for both bridges: each call's answer, or the class and message it threw.
      const calls = [
        "const bytes = new Uint8Array([7, 8, 9]);",
        "const tryCall = (f) => { try { return String(f()); } catch (e) { return e.constructor.name + ': ' + e.message; } };",
        "const lines = [",
        "  tryCall(() => api.pick(5, 3)),",
        "  tryCall(() => api.pick(5, 4294967301)),",
        "  tryCall(() => api.pick(5, 2.5)),",
        "  tryCall(() => api.pick(5, Number.NaN)),",
        "  tryCall(() => api.pick(5, '3')),",
        "  tryCall(() => api.low(-128)),",
        "  tryCall(() => api.low(-129)),",
        "  tryCall(() => api.getByte(bytes, 2)),",
        "  tryCall(() => api.getByte(bytes, 4294967301)),",
        "  tryCall(() => api.lastDigit(-7)),",
        "  String(api.count === undefined && api.slotDay === undefined),",
        "];",
      ]
      const expected = [
        "53",
        "RangeError: pick: argument 2 (day) must be an integer in [1, 7]",
        "RangeError: pick: argument 2 (day) must be an integer in [1, 7]",
        "RangeError: pick: argument 2 (day) must be an integer in [1, 7]",
        "TypeError: pick: argument 2 (day) must be a number",
        "0",
        "RangeError: low: argument 1 (x) must be an integer in [-128, 127]",
        "9",
        "RangeError: getByte: argument 2 (i) must be an integer in [0, 255]",
        "3",
        "true",
      ]

      const napi = rngText("napi.c")
      check(
        "interop_rng.napi.c reads a ranged argument as a double and throws a RangeError outside the range",
        napi.includes("napi_get_value_double(env, argv[1], &day_raw)") &&
          napi.includes("if (!(day_raw >= 1 && day_raw <= 7 && day_raw == (double)(int32_t)day_raw))") &&
          napi.includes(
            'return nish_napi_range_fail(env, "pick: argument 2 (day) must be an integer in [1, 7]");'
          ) &&
          napi.includes(
            'return nish_napi_range_fail_at(env, mark, "labelLength: argument 2 (day) must be an integer in [1, 7]");'
          ) &&
          napi.includes("napi_throw_range_error(env, NULL, message);") &&
          napi.includes(
            "/* tests/cases/interop_rng_host.ts: count(xs: integer<0, 9>[]): number -- not bridged"
          ),
        napi
      )
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): interop_rng addon build skipped`
        )
      } else if (emitted.status === 0 && has("clang")) {
        const strictNapi = ["-std=c11", "-Wall", "-Wextra", "-Werror", `-I${runtimeDir}`, `-I${nodeInclude}`]
        const syn = spawnSync("clang", [...strictNapi, "-fsyntax-only", rngFile("napi.c")])
        check(
          "interop_rng.napi.c compiles under -std=c11 -Wall -Wextra -Werror",
          syn.status === 0,
          String(syn.stderr)
        )
        // The promise-returning twins reject with the same RangeError, and their helper
        // is written only when one of them calls it, which -Werror holds it to.
        const asyncShim = path.join(rngDir, "interop_rng_async.napi.c")
        const asyncEmit = spawnNish(
          [
            rngSource,
            "-o",
            `${rngDir}${path.sep}async${path.sep}`,
            "--threads",
            "--emit-napi-async",
            asyncShim,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const asyncText = asyncEmit.status === 0 ? fs.readFileSync(asyncShim, "utf8") : ""
        const asyncSyn =
          asyncEmit.status === 0
            ? spawnSync("clang", [...strictNapi, "-DNISH_THREADS", "-fsyntax-only", asyncShim])
            : null
        check(
          "interop_rng: --emit-napi-async rejects an out-of-range argument with a RangeError, and compiles under -Werror",
          asyncSyn !== null &&
            asyncSyn.status === 0 &&
            asyncText.includes(
              'return nish_napi_range_reject(env, nish_deferred, nish_promise, "pickAsync: argument 2 (day) must be an integer in [1, 7]");'
            ) &&
            asyncText.includes("napi_create_range_error(env, NULL, text, &error) == napi_ok"),
          asyncEmit.stderr + (asyncSyn ? String(asyncSyn.stderr) : "") + asyncText
        )
        const addon = path.join(rngDir, "interop_rng_host.node")
        const b = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            rngFile("ll"),
            "runtime/runtime.c",
            rngFile("napi.c"),
            "-o",
            addon,
            "--profile",
            "napi",
          ],
          { cwd: root }
        )
        check("interop_rng: the napi profile builds the addon", b.status === 0, String(b.stderr))
        const script = [
          `const api = require(${JSON.stringify(addon)});`,
          ...calls,
          "lines.push(tryCall(() => api.labelLength('mon', 0)));",
          "lines.push(tryCall(() => api.labelLength('mon', 7)));",
          "console.log(lines.join('\\n'));",
        ].join("\n")
        const r = b.status === 0 ? spawnSync("node", ["-e", script], { cwd: root }) : null
        check(
          "napi: an out-of-range argument throws a RangeError before the call, 4294967301 included",
          r !== null &&
            r.status === 0 &&
            String(r.stdout).trim() ===
              [
                ...expected,
                "RangeError: labelLength: argument 2 (day) must be an integer in [1, 7]",
                "10",
              ].join("\n"),
          String(b.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      }

      if (emitted.status === 0 && has("wasm-ld")) {
        const wasm = rngFile("wasm")
        const w = spawnSync(
          "bash",
          ["scripts/build.sh", rngFile("ll"), "runtime/runtime-wasm.c", "-o", wasm, "--profile", "wasm"],
          { cwd: root }
        )
        const script = [
          'import { readFileSync } from "node:fs";',
          `const api = await (await import(${JSON.stringify(rngFile("mjs"))})).load(readFileSync(${JSON.stringify(wasm)}));`,
          ...calls,
          "console.log(lines.join('\\n'));",
        ].join("\n")
        const r =
          w.status === 0 ? spawnSync("node", ["--input-type=module", "-e", script], { cwd: root }) : null
        check(
          "wasm: the loader throws the same RangeError before the call, 4294967301 included",
          r !== null && r.status === 0 && String(r.stdout).trim() === expected.join("\n"),
          String(w.stderr) + (r ? String(r.stdout) + String(r.stderr) : "")
        )
      } else if (emitted.status === 0) {
        skip("wasm-ld not found: interop_rng wasm loader check skipped")
      }
    }

    // ---- WP97 S3: strings and arrays across `<name>Async` ---------------------------------
    // The arena belongs to one thread and a typed array to the JS engine, so an asynchronous
    // call carries a `malloc`ed copy of each. `probe.c` is the shim with `malloc` counted and
    // failable, and `drive.mjs` prints what each claim came to: the answers beside the
    // synchronous twin's, every allocation of a call failing in turn, and nothing left
    // allocated after a call that settled, was refused, or whose environment was torn down.
    // It runs under `napi` as well as `interop`, the two names a change to the shim is tried with.
    if (!only || "napi_async_bytes".includes(only) || "interop".includes(only)) {
      const bytesDir = path.join(buildDir, "napi_async_bytes")
      const bytesFile = (name) => path.join(bytesDir, name)
      const bytesCase = path.join(linkDir, "napi_async_bytes")
      fs.mkdirSync(bytesDir, { recursive: true })
      const emitted = spawnNish(
        [
          "tests/link/napi_async_bytes/bytes.ts",
          "-o",
          bytesFile("bytes.ll"),
          "--threads",
          "--emit-napi-async",
          bytesFile("shim.c"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "napi_async_bytes: every export has an asynchronous twin",
        emitted.status === 0 && !fs.readFileSync(bytesFile("shim.c"), "utf8").includes("-- no `"),
        emitted.stderr
      )
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): napi_async_bytes addon build skipped`
        )
      } else if (!has("clang")) {
        skip("clang not found: napi_async_bytes addon build skipped")
      } else if (emitted.status === 0) {
        const syntaxOf = (file) =>
          spawnSync(
            "clang",
            [
              ...["-std=c11", "-Wall", "-Wextra", "-Werror", "-DNISH_THREADS=1", "-fsyntax-only"],
              ...[`-I${path.join(root, "runtime")}`, `-I${nodeInclude}`, file],
            ],
            { timeout: 60_000 }
          )
        const strict = syntaxOf(bytesFile("shim.c"))
        check(
          "napi_async_bytes: the shim compiles under -std=c11 -Wall -Wextra -Werror",
          strict.status === 0,
          String(strict.stderr)
        )
        // A local of a wrapper hides the function it calls when the two share a name, and a
        // `static` helper takes the name of a wrapper: each is a shim clang refuses. The names
        // come from the generator and the header, so a helper added there is tried here.
        const generator = fs.readFileSync(path.join(root, "src/interop/napi.ts"), "utf8")
        const perExport = [...generator.matchAll(/nish_(?:napi|shim)_\w*\$\{/g)].map((m) => m[0])
        const header = fs.readFileSync(path.join(root, "runtime/nish.h"), "utf8")
        const helpers = new Set(
          [...`${generator}${header}`.matchAll(/nish_(?:napi|shim)_(\w*[a-z0-9])\b/g)].map((m) => m[1])
        )
        // Nish has no way to declare a function called `undefined`.
        helpers.delete("undefined")
        const words = (
          "work deferred payload malloc calloc free memcpy data status lossless env info argc argv type " +
          "out result mark napi_ok napi_number napi_typeof napi_value nish_w nish_r nish_data nish_mark " +
          "nish_name nish_flag nish_promise nish_deferred nish_lossless nish_alloc_struct nish_str_new NULL " +
          "s_raw s_len xs_hdr xs_raw xs_took r_ok r_arm r_flag r_value_raw r_error_raw"
        ).split(" ")
        const collisions = [
          // Every helper the shim can write is written, so each has something to collide with.
          "export const everyKind = (s: string, xs: u8[], f: f32, r: Result<f32, i32>, d: integer<1, 7>): " +
            "Result<string, u8[]> => (r.ok && f > r.value && d > 1 ? Ok(s) : Err(xs))",
          "export const bytesBack = (xs: u8[]): u8[] => xs",
          "export const stringBack = (s: string): string => s",
          ...[...helpers, "data", "lossless", "a_hdr"].map(
            (name) => `export const ${name} = (n: i32): i32 => n`
          ),
          ...words.map(
            (name, i) =>
              `export const taken${i} = (${name}: i32, s: string, xs: u8[], n: i64, r: Result<f32, i32>): ` +
              `Result<i64, string> => (r.ok && ${name} > xs.length ? Ok(n) : Err(s))`
          ),
          // The name of the function itself, and the temporary that would hide it, also when
          // that temporary is of the name the parameter moved to.
          "export const own = (own: i32, s: string): i32 => own ^ s.length",
          "export const b_hdr = (b: i32[]): i32 => b.length",
          "export const b__hdr = (b: i32[]): i32 => b.length",
          "export const b___hdr = (b: i32[], b_: i32[]): i32 => b.length ^ b_.length",
          "export const b_____hdr = (b: i32[], b_: i32[], b___: i32[]): i32 => b.length ^ b_.length ^ b___.length",
          "export const b__raw = (b: u8): i32 => 1",
          "export const b__took = (b: u8[], s: string): i32 => b.length ^ s.length",
          "export const b__value_raw = (b: Result<f32, i32>): i32 => (b.ok ? 1 : 0)",
          "export const free__hdr = (free: u8[]): i32 => free.length",
          "export const mark__hdr = (mark: u8[]): i32 => mark.length",
          // A temporary that would be N-API's own `napi_ok`.
          "export const viaNapi = (napi: Result<f32, i32>): i32 => (napi.ok ? 1 : 0)",
          // An export whose `_` a moved parameter would supply, for each name the shim makes of it.
          ...["work", "drop", "exec", "done"].flatMap((kind) => [
            `export const ${kind}s_ = (nish_shim_${kind}_${kind}s: Result<f32, i32>, s: string): i32 => ` +
              `(nish_shim_${kind}_${kind}s.ok ? 1 : s.length)`,
            `export const ${kind}s__ok = (nish_shim_${kind}_${kind}s: Result<f32, i32>, s: string): i32 => ` +
              `(nish_shim_${kind}_${kind}s.ok ? 1 : s.length)`,
          ]),
        ]
        fs.writeFileSync(bytesFile("collide.ts"), `${collisions.join("\n")}\n`)
        const clashing = ["--emit-napi", "--emit-napi-async"].map((flag) => {
          const shim = bytesFile(`collide${flag}.c`)
          const compiled = spawnNish(
            [bytesFile("collide.ts"), "-o", bytesFile("collide.ll"), "--threads", flag, shim],
            { cwd: root, encoding: "utf8" }
          )
          return compiled.status === 0 ? syntaxOf(shim) : compiled
        })
        check(
          "no export or parameter name collides with the shim's own",
          helpers.size > 15 &&
            perExport.length > 0 &&
            perExport.every((name) => /^nish_shim_[a-z]+_\$\{$/.test(name)) &&
            clashing.every((r) => r.status === 0),
          `${perExport.join(" ")}\n${clashing.map((r) => String(r.stderr)).join("\n")}`
        )
        fs.copyFileSync(path.join(bytesCase, "probe.c"), bytesFile("probe.c"))
        const built = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            bytesFile("bytes.ll"),
            "runtime/runtime.c",
            bytesFile("probe.c"),
            "-o",
            bytesFile("bytes.node"),
            "--profile",
            "napi",
            "--threads",
          ],
          { cwd: root, timeout: 300_000 }
        )
        check("napi_async_bytes: the napi profile builds the addon", built.status === 0, String(built.stderr))
        // A promise nothing settles leaves Node with nothing to wait for, and a deadlock
        // leaves it waiting: the first is a short transcript, the second is this timeout.
        const driven =
          built.status === 0
            ? spawnSync("node", [path.join(bytesCase, "drive.mjs"), bytesFile("bytes.node")], {
                cwd: root,
                encoding: "utf8",
                timeout: 120_000,
              })
            : null
        check(
          "napi_async_bytes: strings and arrays cross <name>Async by a copy, a failed copy rejects, and every copy is freed",
          driven !== null &&
            driven.status === 0 &&
            driven.stdout === fs.readFileSync(path.join(bytesCase, "drive.expected"), "utf8"),
          String(built.stderr) + (driven ? driven.stdout + driven.stderr : "")
        )
      }
    }

    // ---- WP97 S15: an exported `async` function that waits ----------------------------------
    // Such a function is emitted as a resume function alone, so the shim called a name the
    // object did not define and Node refused the addon. `drive.mjs` loads it and prints every
    // answer, from the calling thread and from the pool: twelve calls waiting at once, a pool
    // thread used again, and `worker_threads` workers that end. Sixteen pool threads, so the
    // twelve really wait together and one executor shared between threads is seen.
    if (!only || "napi_async_export".includes(only) || "interop".includes(only)) {
      const laterDir = path.join(buildDir, "napi_async_export")
      const laterFile = (name) => path.join(laterDir, name)
      const laterCase = path.join(linkDir, "napi_async_export")
      fs.mkdirSync(laterDir, { recursive: true })
      const emitted = spawnNish(
        [
          "tests/link/napi_async_export/later.ts",
          "-o",
          laterFile("later.ll"),
          "--threads",
          "--emit-napi-async",
          laterFile("shim.c"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "napi_async_export: every export has both forms",
        emitted.status === 0 && !fs.readFileSync(laterFile("shim.c"), "utf8").includes("-- no `"),
        emitted.stderr
      )
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): napi_async_export addon build skipped`
        )
      } else if (!has("clang")) {
        skip("clang not found: napi_async_export addon build skipped")
      } else if (emitted.status === 0) {
        const strict = spawnSync(
          "clang",
          [
            ...["-std=c11", "-Wall", "-Wextra", "-Werror", "-DNISH_THREADS=1", "-fsyntax-only"],
            ...[`-I${path.join(root, "runtime")}`, `-I${nodeInclude}`, laterFile("shim.c")],
          ],
          { timeout: 60_000 }
        )
        check(
          "napi_async_export: the shim compiles under -std=c11 -Wall -Wextra -Werror",
          strict.status === 0,
          String(strict.stderr)
        )
        const built = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            laterFile("later.ll"),
            "runtime/runtime.c",
            laterFile("shim.c"),
            "-o",
            laterFile("later.node"),
            "--profile",
            "napi",
            "--threads",
          ],
          { cwd: root, timeout: 300_000 }
        )
        check(
          "napi_async_export: the napi profile builds the addon",
          built.status === 0,
          String(built.stderr)
        )
        const driven =
          built.status === 0
            ? spawnSync("node", [path.join(laterCase, "drive.mjs"), laterFile("later.node")], {
                cwd: root,
                encoding: "utf8",
                env: { ...process.env, UV_THREADPOOL_SIZE: "16" },
                timeout: 120_000,
              })
            : null
        check(
          "napi_async_export: an exported async function runs to its end, on each thread's own executor",
          driven !== null &&
            driven.status === 0 &&
            driven.stdout === fs.readFileSync(path.join(laterCase, "drive.expected"), "utf8"),
          String(built.stderr) + (driven ? driven.stdout + driven.stderr : "")
        )
        // With Node's own pool of four: the size ASYNC-30 was measured at.
        const workers =
          built.status === 0
            ? spawnSync("node", [path.join(laterCase, "workers.mjs"), laterFile("later.node")], {
                cwd: root,
                encoding: "utf8",
                env: { ...process.env, UV_THREADPOOL_SIZE: "4" },
                timeout: 120_000,
              })
            : null
        check(
          "napi_async_export: an addon only workers load stays loaded, so the pool's threads find what they keep",
          workers !== null &&
            workers.status === 0 &&
            workers.stdout === fs.readFileSync(path.join(laterCase, "workers.expected"), "utf8"),
          String(built.stderr) + (workers ? workers.stdout + workers.stderr : "")
        )
      }
    }

    // ---- WP97 S2: `dispatch` answers what `serve` answers ----------------------------------
    // One handler is built twice: behind `serve` as a program, and behind `dispatch` as an
    // addon. `drive.mjs` sends each request over TCP to the first and as a buffer to both
    // forms of the second, and prints where the three differ. Sixteen pool threads, so its
    // twelve calls wait together.
    if (!only || "net_dispatch".includes(only) || "interop".includes(only)) {
      const dispatchDir = path.join(buildDir, "net_dispatch")
      const dispatchFile = (name) => path.join(dispatchDir, name)
      const dispatchCase = path.join(linkDir, "net_dispatch")
      fs.mkdirSync(dispatchDir, { recursive: true })
      const emitDispatch = (name, flags) => {
        fs.rmSync(dispatchFile(name), { recursive: true, force: true })
        return spawnNish([`tests/link/net_dispatch/${name}.ts`, "-o", `${dispatchFile(name)}/`, ...flags], {
          cwd: root,
          encoding: "utf8",
        })
      }
      const emittedServer = emitDispatch("server", [])
      const emittedAddon = emitDispatch("addon", ["--threads", "--emit-napi-async", dispatchFile("shim.c")])
      const emitted = emittedServer.status === 0 && emittedAddon.status === 0
      check(
        "net_dispatch: `serve` and `dispatch` take one handler, and the addon has both forms",
        emitted && !fs.readFileSync(dispatchFile("shim.c"), "utf8").includes("-- no `"),
        emittedServer.stderr + emittedAddon.stderr
      )
      const nodeInclude =
        process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
      if (!fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
        skip(
          `Node headers not found (${path.join(nodeInclude, "node_api.h")}): net_dispatch comparison skipped`
        )
      } else if (!has("clang")) {
        skip("clang not found: net_dispatch comparison skipped")
      } else if (emitted) {
        const buildDispatch = (name, rest) => {
          const units = fs.readdirSync(dispatchFile(name)).filter((file) => file.endsWith(".ll"))
          return spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...units.map((file) => path.join(dispatchFile(name), file)),
              "runtime/runtime.c",
              ...rest,
            ],
            { cwd: root, encoding: "utf8", timeout: 300_000 }
          )
        }
        const server = buildDispatch("server", ["-o", dispatchFile("serve"), "--profile", "speed"])
        const addon = buildDispatch("addon", [
          ...[dispatchFile("shim.c"), "-o", dispatchFile("dispatch.node")],
          ...["--profile", "napi", "--threads"],
        ])
        const built = server.status === 0 && addon.status === 0
        check("net_dispatch: the server and the addon build", built, server.stderr + addon.stderr)
        if (built) {
          const driven = spawnSync(
            "node",
            [path.join(dispatchCase, "drive.mjs"), dispatchFile("dispatch.node"), dispatchFile("serve")],
            {
              cwd: root,
              encoding: "utf8",
              env: { ...process.env, UV_THREADPOOL_SIZE: "16" },
              timeout: 120_000,
            }
          )
          check(
            "net_dispatch: `dispatch` answers each request byte for byte as `serve` does over TCP",
            driven.status === 0 &&
              driven.stdout === fs.readFileSync(path.join(dispatchCase, "drive.expected"), "utf8"),
            driven.stdout + driven.stderr
          )
        }
      }
    }

    // ---- WP8: the interop declarations under tsc ------------------------------------------
    // Every `.d.ts` the two sections above queued, each held to what
    // `tsc --noEmit --strict <file>` says about it alone, but in one process and one
    // program: a spawn per file checked the default libs and `@types` once per file,
    // about 2.4 s each. tests/typecheck.js says which files may share a program and why
    // the answer cannot change; the two checks after the loop hold it to that.
    if (declarationsForTsc.length > 0) {
      // Two probes ride in the same program as the real files. If a type error could
      // leak into another file's answer, or go missing from its own, the clean probe
      // passing and the broken one failing on its own line is where it would show.
      const probeDir = path.join(buildDir, "tsc-probe")
      fs.mkdirSync(probeDir, { recursive: true })
      const cleanProbe = path.join(probeDir, "clean.d.ts")
      const brokenProbe = path.join(probeDir, "broken.d.ts")
      fs.writeFileSync(cleanProbe, "export declare const fine: number;\n")
      fs.writeFileSync(brokenProbe, "export declare const broken: NoSuchType;\n")
      const files = [...declarationsForTsc.map((d) => d.file), cleanProbe, brokenProbe]
      const results = typeCheckDeclarations(files, root)
      for (const { stem, file } of declarationsForTsc) {
        const r = results.get(file)
        check(`${stem}.d.ts passes tsc --noEmit --strict`, r.ok, r.output)
      }
      const clean = results.get(cleanProbe)
      const broken = results.get(brokenProbe)
      check(
        "tsc over many declaration files at once: a type error fails the file it is in, and no other",
        standsAlone(cleanProbe, fs.readFileSync(cleanProbe, "utf8")) &&
          standsAlone(brokenProbe, fs.readFileSync(brokenProbe, "utf8")) &&
          clean.ok &&
          !broken.ok &&
          broken.output.includes("broken.d.ts(1,30): error TS") &&
          broken.output.includes("'NoSuchType'"),
        `clean.d.ts:\n${clean.output}\nbroken.d.ts:\n${broken.output}`
      )
      // A file that can reach past its own module could change what the others in
      // the program see, so each of these has to be checked in a program of its own.
      const reaching = [
        ["a script", "declare const x: number;\n"],
        ["`declare global`", "export {};\ndeclare global {\n  interface Probe {}\n}\n"],
        ["`declare module`", 'export {};\ndeclare module "probe" {}\n'],
        ["`export as namespace`", "export declare const x: number;\nexport as namespace Probe;\n"],
        ["an import", 'import type { Exports } from "./add";\nexport declare const x: Exports;\n'],
        ["an import type", 'export declare const x: import("./add").Exports;\n'],
        ["a re-export", 'export * from "./add";\n'],
        ["a `path` reference", '/// <reference path="./add.d.ts" />\nexport declare const x: number;\n'],
        ["a `types` reference", '/// <reference types="node" />\nexport declare const x: number;\n'],
        ["a `lib` reference", '/// <reference lib="es2022" />\nexport declare const x: number;\n'],
        ["`no-default-lib`", '/// <reference no-default-lib="true" />\nexport declare const x: number;\n'],
      ]
      const wouldShare = reaching.filter(([, text]) => standsAlone("probe.d.ts", text)).map(([what]) => what)
      check(
        "tsc over many declaration files at once: a file that reaches past its own module gets a program of its own",
        wouldShare.length === 0 && standsAlone("probe.d.ts", "export declare const x: number;\n"),
        `would have shared a program: ${wouldShare.join(", ")}`
      )
    }

    // ---- propagate's guard ---------------------------------------------------------------
    // `NISH_CHECK_PROPAGATE` checks the worklist's answer twice (src/analysis/attributes.ts):
    // one more whole round-robin pass over the settled facts must change nothing
    // (`checkSettled`), and every table, collected again and settled by whole
    // passes from the start, must agree on each function's attributes,
    // shared-write flags, `writeSite` and `writeVia` (`checkPropagate`). A
    // difference is an internal error; agreement is a stderr line, which proves
    // the check ran. Nothing else sets the variable, so these keep it passing:
    // the shared-write dumps, a parallel refusal that names its write (exit 1,
    // its diagnostic unchanged), and the compiler's own largest module.
    if (!only || "propagate-guard".includes(only) || "attributes".includes(only)) {
      const guarded = [
        ["tests/cases/dump_shared_write_alloc.ts", 0],
        ["tests/cases/dump_shared_write_callee.ts", 0],
        ["tests/cases/dump_shared_write_field.ts", 0],
        ["tests/cases/dump_shared_write_panic.ts", 0],
        ["tests/cases/reject_caps_parallel_clock.ts", 1],
        ["src/analysis/attributes.ts", 0],
      ]
      for (const [file, status] of guarded) {
        const r = spawnNish(["--emit-checked", file], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, NISH_CHECK_PROPAGATE: "1" },
          maxBuffer: 256 * 1024 * 1024,
        })
        const said = `${r.stderr ?? ""}`
        check(
          `propagate-guard: ${path.basename(file)} settles as whole passes do, exit ${status}`,
          r.status === status &&
            said.includes("agree with whole passes (NISH_CHECK_PROPAGATE)") &&
            !said.includes("internal compiler error"),
          `exit ${r.status} (signal ${r.signal}): ${said.slice(0, 2000)}`
        )
      }
    }

    // ---- WP12: exit codes --------------------------------------------------------------
    // The CLI's contract (docs/wp12-release.md): 0 ok, 1 compile error, 2 usage, 3 toolchain,
    // 70 internal compiler error. Each failure mode is driven from outside the compiler:
    // NISH_SIMULATE_ICE=1 is the test hook for the ICE path (`src/support/ice.ts`), an empty PATH stands in
    // for a machine without clang, and CC=<stub> makes scripts/build.sh fail after the IR
    // was written.
    if (!only || "exit-codes".includes(only) || "wp12".includes(only)) {
      const pkgVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version
      const wp12Dir = path.join(buildDir, "wp12")
      fs.rmSync(wp12Dir, { recursive: true, force: true })
      fs.mkdirSync(wp12Dir, { recursive: true })
      const run = (args, env = {}) =>
        spawnNish([...args], { cwd: root, encoding: "utf8", env: { ...process.env, ...env } })
      const entry = path.join(root, "examples", "multi", "main.ts")

      const v = run(["--version"])
      check(
        `--version prints "nish ${pkgVersion}" and exits 0`,
        v.status === 0 && v.stdout.trim() === `nish ${pkgVersion}`,
        v.stdout + v.stderr
      )

      // The help is painted only for a person at a terminal (std/cli.ts's `styleFor`).
      // Every help run sets the variables the policy reads first -- `NO_COLOR`,
      // the forcing ones and `NISH_AGENT` -- so the runner's own environment, an
      // agent's or a CI's, cannot decide the answer; a run that unsets `NO_COLOR`
      // or `NISH_AGENT` sets whatever comes after them itself.
      const ESC = "\u001b["
      const CSI = ESC.replace("[", "\\[")
      const sgr = new RegExp(`${CSI}[0-9;]*m`, "g")
      const plainEnv = { NO_COLOR: "", FORCE_COLOR: "", CLICOLOR_FORCE: "", CLICOLOR: "", NISH_AGENT: "0" }
      const noInputs = run([], plainEnv)
      check(
        "no inputs: usage on stderr, exit 2",
        noInputs.status === 2 && noInputs.stderr.includes("usage: nish"),
        noInputs.stderr
      )

      // `--help` is a request that succeeded and a usage error is a refusal; the
      // two are told apart by the stream and the exit code, so a wrapper -- a
      // script, an editor, an agent -- can ask for the text without reading the
      // run as a failure. `noInputs` above is the other half of this pair.
      const help = run(["--help"], plainEnv)
      check(
        "--help: usage on stdout, nothing on stderr, exit 0",
        help.status === 0 && help.stdout.includes("usage: nish") && help.stderr === "",
        help.stdout + help.stderr
      )
      const shortHelp = run(["-h"], plainEnv)
      check(
        "-h: identical to --help",
        shortHelp.status === 0 && shortHelp.stdout === help.stdout,
        shortHelp.stdout + shortHelp.stderr
      )
      check(
        "--help and a usage error print the same text on different streams",
        help.stdout.trim() === noInputs.stderr.trim(),
        `stdout:\n${help.stdout}\nstderr:\n${noInputs.stderr}`
      )
      // Every flag the driver accepts is listed, by one of its spellings, bar
      // --help itself, the test hooks `--range-reference` and `--no-elision`, the
      // watch's own `--watch-build`, the refused `--nsw`, `--wrapping` and
      // `--unchecked-indexing`, and the default `--strict-exports`: a wrapper that
      // reads --help to learn the surface must not be missing one.
      const documented = [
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
        "--emit-dts",
        "--emit-ts",
        "--emit-napi",
        "--emit-napi-async",
        "--emit-panics",
        "--deny-panics",
        "--allow-panics",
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
        "run [flags] <file.ts> [args ...]",
        "--watch",
      ]
      // Delimited, so `--deny` is not found inside `--deny-panics`.
      const listed = (f) =>
        new RegExp(`(?<![\\w-])${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(help.stdout)
      const undocumented = documented.filter((f) => !listed(f))
      check(
        `--help lists every advertised flag (${documented.length} checked)`,
        undocumented.length === 0,
        `missing from --help: ${undocumented.join(", ")}`
      )
      check(
        "--help leaves the test hooks out",
        !listed("--range-reference") && !listed("--no-elision"),
        help.stdout
      )
      check(
        "--help into a pipe: no escape codes",
        help.status === 0 && !help.stdout.includes(ESC),
        JSON.stringify(help.stdout.slice(0, 200))
      )
      const wide = help.stdout.split("\n").filter((line) => line.length > 80)
      check("--help: every line fits in 80 columns", wide.length === 0, wide.join("\n"))
      // The colours are the theme's: the eight basic SGR colours every theme
      // redefines, never a fixed 256-palette or RGB tone that ignores it.
      const fixedTone = new RegExp(`${CSI}(?:[0-9;]*;)?(?:38|48|9[0-7]|10[0-7])[;m]`)
      const forced = run(["--help"], { ...plainEnv, FORCE_COLOR: "1", TERM: "xterm-256color" })
      check(
        "--help with FORCE_COLOR=1: coloured, and the same text under the escapes",
        forced.status === 0 &&
          forced.stdout.includes(`${ESC}1;35m`) &&
          forced.stdout.replace(sgr, "") === help.stdout,
        JSON.stringify(forced.stdout.slice(0, 200))
      )
      check(
        "--help on a 256-colour TERM: the theme's basic colours, no fixed tone",
        forced.stdout.includes(`${ESC}36m`) && !fixedTone.test(forced.stdout),
        JSON.stringify(forced.stdout.slice(0, 200))
      )
      const truecolour = run(["--help"], {
        ...plainEnv,
        FORCE_COLOR: "3",
        TERM: "xterm",
        COLORTERM: "truecolor",
      })
      check(
        "--help with FORCE_COLOR=3 and COLORTERM=truecolor: still the theme's colours",
        truecolour.stdout.includes(`${ESC}36m`) && !fixedTone.test(truecolour.stdout),
        JSON.stringify(truecolour.stdout.slice(0, 200))
      )
      // Forced colour is the theme's whatever `TERM` says: the reader is a pager or
      // an editor that paints the escapes itself (Emacs's shell sets TERM=dumb).
      for (const term of ["dumb", "vt100"]) {
        const forcedOn = run(["--help"], { ...plainEnv, CLICOLOR_FORCE: "1", TERM: term })
        check(
          `--help with CLICOLOR_FORCE=1 on TERM=${term}: the theme's colours`,
          forcedOn.stdout.includes(`${ESC}36m`) && !fixedTone.test(forcedOn.stdout),
          JSON.stringify(forcedOn.stdout.slice(0, 200))
        )
      }
      // The terminal path, under a pseudo-terminal: `script` gives `nish` one, so
      // `[ -t 1 ]` holds and the colour count `tput` reads decides. The run's
      // output is the terminal's, with CR LF line ends.
      const helpOnTerminal = (env) => {
        const argv =
          process.platform === "darwin"
            ? ["-q", "/dev/null", NISH, "--help"]
            : ["-qec", '"$NISH_HELP_EXE" --help', "/dev/null"]
        const r = spawnSync("script", argv, {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, ...plainEnv, NISH_HELP_EXE: NISH, ...env },
          stdio: ["ignore", "pipe", "pipe"],
          timeout: 30000,
        })
        return { status: r.status, stdout: (r.stdout ?? "").replace(/\r\n/g, "\n").replace(/\n$/, "") }
      }
      const absoluteTput = ["/usr/bin/tput", "/bin/tput"].some((t) => fs.existsSync(t))
      if (!has("script") || !absoluteTput) {
        skip(
          "--help on a terminal: the colour probe was not run under a pseudo-terminal " +
            (has("script") ? "(no tput at /usr/bin or /bin)" : "(no `script`)")
        )
      } else {
        const themed = helpOnTerminal({ TERM: "xterm-256color" })
        check(
          "--help on a terminal (xterm-256color): the theme's colours, and the same text under the escapes",
          themed.status === 0 &&
            themed.stdout.includes(`${ESC}36m`) &&
            !fixedTone.test(themed.stdout) &&
            themed.stdout.replace(sgr, "").trimEnd() === help.stdout.trimEnd(),
          JSON.stringify(themed.stdout.slice(0, 200))
        )
        // The failsafe: a TERM whose terminfo declares no colours gets the
        // structure in bold and underline, which a monochrome terminal still shows.
        const mono = helpOnTerminal({ TERM: "vt100" })
        check(
          "--help on a monochrome terminal (vt100): bold and underline, no colour",
          mono.status === 0 &&
            mono.stdout.includes(`${ESC}1m`) &&
            mono.stdout.includes(`${ESC}4m`) &&
            !new RegExp(`${CSI}(?:[0-9;]*;)?(?:3[0-9]|4[0-9]|9[0-7]|10[0-7]|2)[;m]`).test(mono.stdout) &&
            mono.stdout.replace(sgr, "").trimEnd() === help.stdout.trimEnd(),
          JSON.stringify(mono.stdout.slice(0, 200))
        )
        // The probe runs `tput` by absolute path: one first on `PATH`, as a
        // checkout's own is under a `PATH` holding `.`, is never run.
        const planted = fs.mkdtempSync(path.join(os.tmpdir(), "nish-tput-"))
        const marker = path.join(planted, "ran")
        fs.writeFileSync(path.join(planted, "tput"), `#!/bin/sh\n: > '${marker}'\necho 256\n`, {
          mode: 0o755,
        })
        const plantedRun = helpOnTerminal({
          TERM: "xterm",
          PATH: `${planted}${path.delimiter}${process.env.PATH ?? ""}`,
        })
        check(
          "--help: the colour probe never runs a `tput` found on PATH",
          plantedRun.status === 0 && plantedRun.stdout.includes(ESC) && !fs.existsSync(marker),
          fs.existsSync(marker)
            ? `ran ${path.join(planted, "tput")}`
            : JSON.stringify(plantedRun.stdout.slice(0, 200))
        )
        fs.rmSync(planted, { recursive: true, force: true })
      }
      const noColor = run(["--help"], { ...plainEnv, NO_COLOR: "1", FORCE_COLOR: "1" })
      check(
        "--help: NO_COLOR wins over FORCE_COLOR",
        noColor.stdout === help.stdout,
        JSON.stringify(noColor.stdout.slice(0, 200))
      )
      const forcedOff = run(["--help"], { ...plainEnv, FORCE_COLOR: "False" })
      check(
        "--help: FORCE_COLOR=False forces nothing, in any case",
        forcedOff.stdout === help.stdout,
        JSON.stringify(forcedOff.stdout.slice(0, 200))
      )
      const zeroWins = run(["--help"], { ...plainEnv, CLICOLOR_FORCE: "1", FORCE_COLOR: "0" })
      check(
        "--help: FORCE_COLOR=0 turns colour off, over CLICOLOR_FORCE",
        zeroWins.stdout === help.stdout,
        JSON.stringify(zeroWins.stdout.slice(0, 200))
      )
      const dumbForced = run(["--help"], { ...plainEnv, CLICOLOR_FORCE: "1", TERM: "dumb" })
      check(
        "--help: CLICOLOR_FORCE=1 wins over TERM=dumb",
        dumbForced.stdout.includes(ESC),
        JSON.stringify(dumbForced.stdout.slice(0, 200))
      )
      const clicolorOff = run(["--help"], { ...plainEnv, CLICOLOR_FORCE: "1", CLICOLOR: "0" })
      check(
        "--help: CLICOLOR_FORCE=1 wins over CLICOLOR=0",
        clicolorOff.stdout.includes(ESC),
        JSON.stringify(clicolorOff.stdout.slice(0, 200))
      )
      // An agent gets the plain text and a section a person does not: the rules
      // card by a path it can open, which is the package's own docs/AI.md.
      const agentHelp = run(["--help"], { ...plainEnv, NISH_AGENT: "1" })
      const card = agentHelp.stdout.split("\n").find((line) => line.trim().endsWith("/docs/AI.md"))
      check(
        "--help for an agent (NISH_AGENT=1): plain, with the rules card by a path that exists",
        agentHelp.status === 0 &&
          agentHelp.stdout.includes("\nAgents\n") &&
          !agentHelp.stdout.includes(ESC) &&
          card !== undefined &&
          fs.existsSync(card.trim()),
        agentHelp.stdout
      )
      // The path to the card is as long as the install made it; every other line
      // keeps to the width a person's help does.
      const agentWide = agentHelp.stdout.split("\n").filter((line) => line.length > 80 && line !== card)
      check(
        "--help for an agent: every line but the card's path fits in 80 columns",
        agentWide.length === 0,
        agentWide.join("\n")
      )
      const claude = run(["--help"], { ...plainEnv, NISH_AGENT: "", CLAUDECODE: "1" })
      check(
        "--help under CLAUDECODE=1 is an agent's, and NISH_AGENT=0 is a person's",
        claude.stdout === agentHelp.stdout && !help.stdout.includes("\nAgents\n"),
        claude.stdout
      )
      const notAgent = run(["--help"], { ...plainEnv, NISH_AGENT: "off", CLAUDECODE: "1" })
      check(
        "--help: NISH_AGENT=off is a person's, over CLAUDECODE=1",
        notAgent.stdout === help.stdout,
        notAgent.stdout
      )
      const agentForced = run(["--help"], { ...plainEnv, NISH_AGENT: "1", FORCE_COLOR: "1" })
      check(
        "--help for an agent stays plain under FORCE_COLOR=1",
        agentForced.stdout === agentHelp.stdout,
        JSON.stringify(agentForced.stdout.slice(0, 200))
      )
      // `nish break` is in no list of the help, on purpose: the rule of bricks
      // under the title, one knocked out, is its mark, and the near-miss words get
      // a riddle. Both run from a directory with no file of those names, since a
      // file named `break` there is compiled like any other.
      const wall = help.stdout.split("\n")[1]
      check(
        "--help: the rule under the title is a wall with one brick out, and names nothing",
        /^▀▀▀▀( ▀▀▀▀)* {6}▀▀▀▀( ▀▀▀▀)*$/.test(wall) && !help.stdout.includes("break"),
        wall
      )
      const secretDir = path.join(wp12Dir, "secret")
      fs.mkdirSync(secretDir, { recursive: true })
      const inSecret = (args) =>
        spawnNish(args, { cwd: secretDir, encoding: "utf8", env: { ...process.env, ...plainEnv } })
      const riddle = inSecret(["brick"])
      check(
        "nish brick, with no such file: the riddle, exit 1",
        riddle.status === 1 && riddle.stderr.trim() === "no file named brick. every loop needs one, though.",
        riddle.stderr
      )
      // The refused run gets a config directory of its own, so it can be shown to
      // write no settings, and never touches the real `~/.config/nish/break`.
      const secretConfig = fs.mkdtempSync(path.join(os.tmpdir(), "nish-break-config-"))
      const secret = spawnNish(["break"], {
        cwd: secretDir,
        encoding: "utf8",
        env: { ...process.env, ...plainEnv, XDG_CONFIG_HOME: secretConfig },
      })
      const secretWrote = fs.readdirSync(secretConfig)
      fs.rmSync(secretConfig, { recursive: true, force: true })
      check(
        "nish break, with no such file and stdin a pipe: refused in one line, exit 1",
        secret.status === 1 &&
          secret.stderr === "the wall is only visible in a terminal.\n" &&
          secret.stdout === "",
        secret.stdout + secret.stderr
      )
      check(
        "nish break, refused on a pipe: writes no settings file",
        secretWrote.length === 0,
        secretWrote.join(", ")
      )
      fs.writeFileSync(path.join(secretDir, "break"), "export const main = (): i32 => 0\n")
      const realFile = inSecret(["break", "-o", path.join(secretDir, "break.ll")])
      const ownFile = inSecret(["break"])
      check(
        "nish break, with a file named break: that file is compiled like any other",
        realFile.status === 0 &&
          fs.existsSync(path.join(secretDir, "break.ll")) &&
          !ownFile.stdout.includes("wall"),
        realFile.stderr + ownFile.stdout + ownFile.stderr
      )
      // An unknown flag is refused in one line that points at the help, and that
      // line is a diagnostic, so it is plain even when colour is forced.
      const badFlag = run(["--bogus", entry], { ...plainEnv, FORCE_COLOR: "1" })
      check(
        "unknown flag: names it and points at --help, plain, exit 2",
        badFlag.status === 2 &&
          badFlag.stderr.trim() === "compile: unknown flag `--bogus`; run `nish --help` for the flags",
        badFlag.stderr
      )
      const noValue = run([entry, "-o"])
      check("-o without a value: exit 2", noValue.status === 2, noValue.stderr)

      // An unreadable input names the file. stage0 passed Node's errno through
      // (`ENOENT`); stage1's runtime read answers null without saying why, so the
      // sentence is `cannot open <file>` -- the wording `tests/nish/cli.ts` already
      // holds both compilers to, and what the two checks below pin.
      //
      // Under `--json` every failure is a parseable line, not just the ones with a
      // source span. A wrapper that asked for JSON and got an empty stdout plus a
      // non-zero exit has to scrape stderr to find out what happened, which is the
      // thing `--json` exists to avoid. Band 0 marks what is wrong with the run
      // rather than with the program: NL0002 toolchain, NL0003 internal error.
      const jsonLine = (r) => {
        const first = r.stdout.split("\n").find((l) => l.startsWith("{"))
        try {
          return first ? JSON.parse(first) : null
        } catch {
          return null
        }
      }

      const iceJson = run([entry, "--json", "-o", path.join(wp12Dir, "ice_json.ll")], {
        NISH_SIMULATE_ICE: "1",
      })
      const iceObj = jsonLine(iceJson)
      check(
        "--json: an internal compiler error is an NL0003 object on stdout, exit 70, human report still on stderr",
        iceJson.status === 70 &&
          iceObj !== null &&
          iceObj.code === "NL0003" &&
          iceObj.doc === "docs/reference/diagnostics/nl0xxx.md#nl0003" &&
          iceObj.severity === "error" &&
          iceObj.message.includes("internal compiler error") &&
          iceJson.stderr.includes("This is a bug in nish"),
        iceJson.stdout + iceJson.stderr
      )

      const ccJson = run([entry, "--json", "--link", path.join(wp12Dir, "cc_json")], {
        CC: "/nonexistent-cc",
      })
      const ccObj = jsonLine(ccJson)
      check(
        "--json: no usable C compiler is an NL0002 object on stdout, exit 3, nothing on stderr",
        ccJson.status === 3 &&
          ccObj !== null &&
          ccObj.code === "NL0002" &&
          ccObj.message.includes("no usable C compiler") &&
          ccJson.stderr === "",
        ccJson.stdout + ccJson.stderr
      )

      const missingJson = run(["does-not-exist.ts", "--json"])
      const missingObj = jsonLine(missingJson)
      check(
        "--json: an unreadable input is an object on stdout with a code, exit 1",
        missingJson.status === 1 &&
          missingObj !== null &&
          /^NL\d{4,5}$/.test(missingObj.code) &&
          missingObj.message === "cannot open does-not-exist.ts",
        missingJson.stdout + missingJson.stderr
      )

      const missing = run(["does-not-exist.ts"])
      check(
        "missing input file: one-line `cannot open` message, exit 1",
        missing.status === 1 &&
          missing.stderr === "error: cannot open does-not-exist.ts\n" &&
          !missing.stderr.includes("internal compiler error"),
        missing.stderr
      )

      const ice = run([entry, "-o", path.join(wp12Dir, "ice.ll")], { NISH_SIMULATE_ICE: "1" })
      check(
        "internal error: exit 70, names the file, asks for a bug report, no stack trace",
        ice.status === 70 &&
          ice.stderr.startsWith(`nish ${pkgVersion}: internal compiler error\n`) &&
          ice.stderr.includes("simulated internal compiler error while compiling " + entry) &&
          ice.stderr.includes("github.com/amritk/nish/issues") &&
          ice.stderr.includes("NISH_DEBUG=1") &&
          !/^\s+at /m.test(ice.stderr) &&
          !fs.existsSync(path.join(wp12Dir, "ice.ll")),
        ice.stderr
      )
      // stage0 printed its stack under NISH_DEBUG=1. A compiler with no exceptions
      // has no stack to print, so what the variable has to change is nothing, and
      // the report says so rather than promising a trace a rerun would not produce.
      const iceDebug = run([entry, "-o", path.join(wp12Dir, "ice.ll")], {
        NISH_SIMULATE_ICE: "1",
        NISH_DEBUG: "1",
      })
      check(
        "internal error with NISH_DEBUG=1: exit 70, the same report, and it says there is no stack behind it",
        iceDebug.status === 70 &&
          iceDebug.stderr === ice.stderr &&
          iceDebug.stderr.includes("there is no stack behind this, so NISH_DEBUG=1 adds nothing"),
        iceDebug.stderr
      )

      // Machine without clang: PATH holds only an empty dir plus node's own dir (spawnSync needs `node`).
      const emptyBin = path.join(wp12Dir, "empty-bin")
      fs.mkdirSync(emptyBin, { recursive: true })
      const noClang = run([entry, "--link", path.join(wp12Dir, "noclang")], {
        PATH: `${emptyBin}${path.delimiter}${path.dirname(process.execPath)}`,
        CC: "",
      })
      check(
        "--link without clang: install hint per platform, exit 3, no IR written",
        noClang.status === 3 &&
          noClang.stderr.includes("no usable C compiler") &&
          noClang.stderr.includes("apt-get install") &&
          noClang.stderr.includes("brew install") &&
          noClang.stderr.includes("WSL") &&
          !fs.existsSync(path.join(wp12Dir, "noclang.modules")),
        noClang.stderr
      )

      // build.sh failure: a stub compiler that passes the --version probe but cannot link.
      const stub = path.join(wp12Dir, "stub-cc")
      fs.writeFileSync(
        stub,
        '#!/bin/sh\ncase "$1" in --version) exit 0 ;; esac\necho "stub-cc: refusing to link" >&2\nexit 1\n',
        { mode: 0o755 }
      )
      const badBuild = run([entry, "--link", path.join(wp12Dir, "badbuild")], { CC: stub })
      check(
        "--link when build.sh fails: its stderr is shown, the .ll paths are named, exit 3",
        badBuild.status === 3 &&
          badBuild.stderr.includes("stub-cc: refusing to link") &&
          badBuild.stderr.includes("build.sh failed (exit 1)") &&
          badBuild.stderr.includes("main.ll") &&
          fs.existsSync(path.join(wp12Dir, "badbuild.modules", "main.ll")),
        badBuild.stderr
      )
    }

    // ---- nish:secret: the sole-reference rule, reverted ---------------------------------
    // `secret(v)` takes only a value nothing else holds (docs/LANGUAGE.md, "Secrets"),
    // and each `reject_secret_alias_*` case is one road to a second reference. This
    // proves the rule is what refuses them: a copy of `src/` with the rule taken out
    // (the body walk, the whole-program questions, and the ternary arms of the move)
    // is built by the seed, and it compiles every one of them but the cases another
    // rule refuses (`secretMoveCases`). Each edit finds its line by exact text, so
    // those lines in `src/features/secret/secret.ts` stay byte-identical. Then what the rule must go
    // on accepting: a recursive function that answers a literal, a `Result`'s fresh
    // payload, the copy the diagnostic suggests, and every `std/` caller of `secret`.
    if (!only || "secret alias mutation".includes(only) || only.startsWith("reject_secret_alias")) {
      const mutDir = path.join(buildDir, "secret-alias-mutation")
      fs.rmSync(mutDir, { recursive: true, force: true })
      fs.cpSync(path.join(root, "src"), path.join(mutDir, "src"), { recursive: true })
      // The compiler imports from `../std/` (its help's colour policy is `std/cli.ts`).
      fs.cpSync(path.join(root, "std"), path.join(mutDir, "std"), { recursive: true })
      const secretTs = path.join(mutDir, "src", "features/secret/secret.ts")
      const live = fs.readFileSync(secretTs, "utf8")
      const edits = [
        // The whole `if` and the count it reads, not only its call: the seed
        // refuses an empty block and an unread local.
        ["  const before = ctx.sink.count()\n", ""],
        [
          "  if (ctx.sink.count() === before && flow.sites.length > 0) {\n    checkSoleReferences(ctx, body, flow.sites)\n  }\n",
          "",
        ],
        ["  const ref = results.refOf(need)\n", "  const ref = results.refOf(need).substring(0, 0)\n"],
        [
          "    if (named.kind === NodeKind.Conditional) {\n      this.expression(named.children[0], ROLE_READ, state)\n",
          "    if (named.kind === NodeKind.Conditional && named.kind !== NodeKind.Conditional) {\n      this.expression(named.children[0], ROLE_READ, state)\n",
        ],
      ]
      let mutated = live
      const missed = edits.filter(([from]) => !live.includes(from))
      for (const [from, to] of edits) {
        mutated = mutated.replace(from, to)
      }
      fs.writeFileSync(secretTs, mutated)
      const reverted = path.join(mutDir, "nish")
      const built = spawnSeed(seed, [
        path.join(mutDir, "src", "compile.ts"),
        "--link",
        reverted,
        "--profile",
        "debug",
      ])
      // A declarator that reads `raw` after `secret(raw)` in the same statement is
      // refused by the move itself (NL2445), with or without the sole-reference rule.
      const secretMoveCases = ["reject_secret_alias_declarator_moved.ts"]
      const aliasCases = fs
        .readdirSync(casesDir)
        .filter(
          (f) => f.startsWith("reject_secret_alias_") && f.endsWith(".ts") && !secretMoveCases.includes(f)
        )
        .sort()
      const refused = []
      if (built.status === 0) {
        for (const name of aliasCases) {
          const out = path.join(mutDir, "out") + path.sep
          const r = spawnSync(reverted, withAllowPanics(reverted, [path.join(casesDir, name), "-o", out]), {
            cwd: root,
            encoding: "utf8",
          })
          if (r.status !== 0) {
            refused.push(`${name}: ${r.stderr.split("\n")[0]}`)
          }
        }
      }
      let detail = refused.join("\n")
      if (missed.length > 0) {
        detail = `the mutation did not apply: ${missed.map(([from]) => JSON.stringify(from)).join(", ")}`
      } else if (built.status !== 0) {
        detail = built.stdout + built.stderr
      }
      check(
        `nish:secret: reverting the sole-reference rule lets every reject_secret_alias_* case compile (${aliasCases.length} cases)`,
        missed.length === 0 && built.status === 0 && aliasCases.length > 0 && refused.length === 0,
        detail
      )

      const keptDir = path.join(buildDir, "secret-alias-kept")
      fs.rmSync(keptDir, { recursive: true, force: true })
      fs.mkdirSync(keptDir, { recursive: true })
      const kept = [
        [
          "a recursive function that answers only a literal",
          "recursive",
          'import { Secret, secret, wipe } from "nish:secret";\n' +
            "const f = (n: i32): u8[] => (n > 0 ? f(n - 1) : [toU8(1)]);\n" +
            "export const main = (): i32 => {\n" +
            "  const key: Secret<u8[]> = secret(f(2));\n" +
            "  wipe(key);\n" +
            "  return 0;\n" +
            "};\n",
        ],
        [
          "a fresh payload through `Ok`, `orReturn` and `expect`",
          "payload",
          'import { Secret, secret, wipe } from "nish:secret";\n' +
            "const make = (): Result<u8[], string> => {\n" +
            "  const out: u8[] = new Array<u8>(32);\n" +
            "  if (crypto.getRandomValues(out).isErr()) {\n" +
            '    return Err("no entropy");\n' +
            "  }\n" +
            "  return Ok(out);\n" +
            "};\n" +
            "const use = (): Result<i32, string> => {\n" +
            "  const raw: u8[] = make().orReturn();\n" +
            "  const a: Secret<u8[]> = secret(raw);\n" +
            "  wipe(a);\n" +
            '  const b: Secret<u8[]> = secret(make().expect("key"));\n' +
            "  wipe(b);\n" +
            "  return Ok(0);\n" +
            "};\n" +
            "export const main = (): i32 => (use().ok ? 0 : 1);\n",
        ],
        [
          "the copy the diagnostic suggests",
          "copy",
          'import { Secret, secret, wipe } from "nish:secret";\n' +
            "export const main = (): i32 => {\n" +
            "  const raw: u8[] = [1, 2, 3];\n" +
            "  const copy: u8[] = new Array<u8>(raw.length);\n" +
            "  copy.set(raw);\n" +
            "  const key: Secret<u8[]> = secret(copy);\n" +
            "  wipe(key);\n" +
            "  return toI32(raw[0]);\n" +
            "};\n",
        ],
      ]
      for (const [what, name, text] of kept) {
        const source = path.join(keptDir, `${name}.ts`)
        fs.writeFileSync(source, text)
        const r = spawnNish([source, "-o", path.join(keptDir, `${name}.ll`)], {
          cwd: root,
          encoding: "utf8",
        })
        check(`nish:secret: secret(v) still takes ${what}`, r.status === 0, r.stdout + r.stderr)
      }
      const callers = [
        "std/net/tls.ts",
        "std/crypto/x509-random.ts",
        "std/crypto/hkdf.ts",
        "std/crypto/x25519.ts",
        "std/crypto/x509.ts",
        "std/crypto/mlkem.ts",
        "std/credential.ts",
      ]
      const callerFailures = []
      for (const caller of callers) {
        const out = path.join(keptDir, path.basename(caller, ".ts")) + path.sep
        const r = spawnNish([path.join(root, caller), "-o", out], { cwd: root, encoding: "utf8" })
        if (r.status !== 0) {
          callerFailures.push(`${caller}: ${r.stderr}`)
        }
      }
      check(
        `nish:secret: every std/ caller of secret(v) compiles (${callers.length} modules)`,
        callerFailures.length === 0,
        callerFailures.join("\n")
      )
    }

    // ---- #1328: every bodiless instance states its write facts ------------------------------
    // `tests/bodiless-stance.js` reads `src/analysis/attributes.ts`: every `mark*` helper
    // answers a stance, nothing else sets those facts, no call drops the answer,
    // and every body the emitter writes is on `needsStance`'s list. Its
    // self-test mutates the source once per rule and has each mutant refused.
    // What gets past the text fails closed in the compiler: an instance on the
    // list that stated no stance is given the unknown one, and
    // `NISH_SIMULATE_ICE=nostance:<name>` drops `<name>`'s stated stance, so a
    // spawned task that encodes into shared memory, accepted as stated, has to
    // be refused without it.
    if (!only || "bodiless".includes(only)) {
      for (const args of [[], ["--self-test"]]) {
        const r = spawnSync("node", [path.join(root, "tests", "bodiless-stance.js"), ...args], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `bodiless: the stance check${args.length > 0 ? " refuses each of its mutants" : " passes"} (${r.stdout.trim()})`,
          r.status === 0,
          r.stdout + r.stderr
        )
      }
      const bodilessDir = path.join(buildDir, "bodiless")
      fs.rmSync(bodilessDir, { recursive: true, force: true })
      fs.mkdirSync(bodilessDir, { recursive: true })
      const encodeTs = path.join(bodilessDir, "encode.ts")
      fs.writeFileSync(
        encodeTs,
        [
          'import { sleep, spawn } from "nish:async"',
          'import { JsonWriter } from "nish/json"',
          'import { jsonEncode } from "nish/json-typed"',
          'class Tally { name: string = ""; hits: i32 = 0 }',
          "const work = async (tally: Tally, ms: i32): Promise<void> => {",
          "  await sleep(ms)",
          "  const w = new JsonWriter(new Array<u8>(64), 0)",
          "  jsonEncode(w, tally)",
          "};",
          "export const main = async (): Promise<i32> => {",
          "  const tally = new Tally()",
          "  spawn(work(tally, 1))",
          "  await sleep(10)",
          "  return 0",
          "};",
          "",
        ].join("\n")
      )
      const stated = spawnNish([encodeTs, "-o", path.join(bodilessDir, "stated") + path.sep], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "bodiless: a task that encodes shared memory to JSON compiles",
        stated.status === 0,
        shown(stated)
      )
      const forgotten = spawnNish([encodeTs, "-o", path.join(bodilessDir, "forgotten") + path.sep], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, NISH_SIMULATE_ICE: "nostance:jsonEncode<Tally>" },
      })
      check(
        "bodiless: the same task is refused once `jsonEncode`'s stance is missing",
        forgotten.status === 1 &&
          forgotten.stderr.includes("hands `tally` to `jsonEncode<Tally>`, which stores into it"),
        shown(forgotten)
      )
    }

    // ---- WP35: the capability report ---------------------------------------------------
    // The golden reports are the `caps_*` cases' `.caps.json` and the `tests/link/caps_*`
    // programs' `expected.caps.json`; what is checked here is everything around them:
    // that the audit is total, that the walk refuses an unlabelled builtin with the
    // exit-70 report, the usage of both flags, and the one line `--capabilities` prints
    // (docs/wp35-capabilities.md).
    if (!only || "capabilities".includes(only) || only.startsWith("caps_")) {
      const audit = spawnSync("node", [path.join(root, "tests", "capabilities.js")], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        `capabilities: every builtin the checker accepts has exactly one label (${audit.stdout.trim()})`,
        audit.status === 0,
        audit.stdout + audit.stderr
      )

      // ...and the check refuses each way the table can stop being total. The four
      // sources it reads are copied with one line changed, and the copy has to be
      // refused with the problem named: a builtin added with no row, a row whose
      // builtin was renamed away, and a builtin with two rows.
      const auditFiles = [
        "checker/builtins.ts",
        "checker/nish-modules.ts",
        "checker/result.ts",
        "capabilities/capabilities.ts",
      ]
      const auditMutations = [
        [
          "a builtin with no row",
          "checker/builtins.ts",
          (t) =>
            t.replace(
              '    name === "getenv" ||\n',
              '    name === "getenv" ||\n    name === "chmodSync" ||\n'
            ),
          "the builtin `chmodSync` has no row",
        ],
        [
          "a row for a builtin that is gone",
          "checker/builtins.ts",
          (t) => t.replace('    name === "getenv" ||\n', '    name === "getEnvironment" ||\n'),
          "the row `getenv` names no builtin the checker accepts",
        ],
        [
          "a builtin with two rows",
          "capabilities/capabilities.ts",
          (t) => t.replace('  if (name === "getenv") {', '  if (name === "getenv" || name === "panic") {'),
          "the builtin `panic` has 2 rows",
        ],
      ]
      for (const [i, [what, file, mutate, words]] of auditMutations.entries()) {
        const dir = path.join(buildDir, `caps-mutation-${i}`)
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const f of auditFiles) {
          fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
          fs.copyFileSync(path.join(root, "src", f), path.join(dir, f))
        }
        const live = fs.readFileSync(path.join(dir, file), "utf8")
        const mutated = mutate(live)
        fs.writeFileSync(path.join(dir, file), mutated)
        const r = spawnSync("node", [path.join(root, "tests", "capabilities.js"), "--src", dir], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `capabilities: the audit check refuses ${what}`,
          mutated !== live && r.status === 1 && r.stderr.includes(words),
          mutated === live ? "the mutation did not apply" : r.stdout + r.stderr
        )
      }

      // The walk's half: a builtin with no row is a broken invariant, reported as
      // one. `NISH_SIMULATE_ICE=unlabelled:<name>` makes the audit forget `<name>`,
      // so the report is the one the walk itself makes, under --json too; a program
      // that never calls the builtin compiles as usual, which is what shows it is
      // the walk that refuses and not the driver.
      const capsDir = path.join(buildDir, "caps")
      fs.rmSync(capsDir, { recursive: true, force: true })
      fs.mkdirSync(capsDir, { recursive: true })
      const unlabelled = { ...process.env, NISH_SIMULATE_ICE: "unlabelled:readFileSync" }
      const ice = spawnNish([path.join(casesDir, "caps_fs_read.ts"), "-o", path.join(capsDir, "ice.ll")], {
        cwd: root,
        encoding: "utf8",
        env: unlabelled,
      })
      check(
        "capabilities: an unlabelled builtin is an internal compiler error, exit 70, naming the builtin",
        ice.status === 70 &&
          ice.stderr.includes("internal compiler error") &&
          ice.stderr.includes(
            "a builtin call has no capability label in src/capabilities/capabilities.ts: `readFileSync`"
          ) &&
          !fs.existsSync(path.join(capsDir, "ice.ll")),
        shown(ice)
      )
      const iceJson = spawnNish(
        [path.join(casesDir, "caps_fs_read.ts"), "-o", path.join(capsDir, "ice.ll"), "--json"],
        { cwd: root, encoding: "utf8", env: unlabelled }
      )
      const iceObjects = diagnosticsOf(iceJson.stdout)
      check(
        "capabilities: under --json the unlabelled builtin is one NL0003 object, and it names the builtin",
        iceJson.status === 70 &&
          iceObjects.length === 1 &&
          iceObjects[0].code === "NL0003" &&
          iceObjects[0].doc === "docs/reference/diagnostics/nl0xxx.md#nl0003" &&
          iceObjects[0].message ===
            "internal compiler error: a builtin call has no capability label in src/capabilities/capabilities.ts: `readFileSync`",
        shown(iceJson)
      )
      const unaffected = spawnNish(
        [path.join(casesDir, "caps_pure.ts"), "-o", path.join(capsDir, "unaffected.ll")],
        { cwd: root, encoding: "utf8", env: unlabelled }
      )
      check(
        "capabilities: the hook is the walk's -- a program that calls no `readFileSync` compiles as usual",
        unaffected.status === 0,
        shown(unaffected)
      )

      // The flags. `--emit-capabilities` takes a file, as every sidecar does, and is
      // a product `nish run` keeps to itself; `--capabilities` prints one line on
      // stderr and leaves stdout alone.
      const noFile = spawnNish([path.join(casesDir, "caps_pure.ts"), "--emit-capabilities"], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "capabilities: --emit-capabilities with no file is a usage error, exit 2",
        noFile.status === 2 && noFile.stderr.includes("compile: --emit-capabilities needs a file"),
        shown(noFile)
      )
      const inRun = spawnNish(
        ["run", "--emit-capabilities", path.join(capsDir, "run.json"), path.join(casesDir, "caps_pure.ts")],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capabilities: `nish run` refuses --emit-capabilities, exit 2, and writes nothing",
        inRun.status === 2 &&
          inRun.stderr.includes("`--emit-capabilities` cannot be used with `nish run`") &&
          !fs.existsSync(path.join(capsDir, "run.json")),
        shown(inRun)
      )
      // `--emit-ast` stops before the checker, so it has no capabilities to report.
      for (const flag of [["--capabilities"], ["--emit-capabilities", path.join(capsDir, "ast.json")]]) {
        const withAst = spawnNish([path.join(casesDir, "caps_pure.ts"), "--emit-ast", ...flag], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `capabilities: ${flag[0]} with --emit-ast is a usage error, exit 2, and prints no tree`,
          withAst.status === 2 &&
            withAst.stdout === "" &&
            withAst.stderr.includes(
              `\`${flag[0]}\` reports on a checked program, and --emit-ast stops before the check`
            ),
          shown(withAst)
        )
      }
      // Under `run`, `--emit-ast` is refused as a product `run` keeps to itself,
      // and that refusal is the one a reader gets, whatever capability flag is beside it.
      const runAst = spawnNish(["run", "--emit-ast", "--capabilities", path.join(casesDir, "caps_pure.ts")], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "capabilities: `nish run --emit-ast --capabilities` is refused by `run`'s rule, exit 2",
        runAst.status === 2 &&
          runAst.stdout === "" &&
          runAst.stderr.includes("`--emit-ast` cannot be used with `nish run`") &&
          !runAst.stderr.includes("reports on a checked program"),
        shown(runAst)
      )
      // `--fix` rewrites sources and answers before the program is analysed, so
      // it takes neither capability flag rather than dropping one in silence.
      for (const flag of [["--capabilities"], ["--emit-capabilities", path.join(capsDir, "fix.json")]]) {
        const withFix = spawnNish([path.join(casesDir, "caps_pure.ts"), "--fix", ...flag], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `capabilities: ${flag[0]} with --fix is a usage error, exit 2, and writes nothing`,
          withFix.status === 2 &&
            withFix.stderr.includes(`\`${flag[0]}\` cannot be used with --fix`) &&
            !fs.existsSync(path.join(capsDir, "fix.json")),
          shown(withFix)
        )
      }
      // `--emit-panics` is the same kind of report: refused where the program is
      // not checked (`--emit-ast`, `--fix`), and written beside `--emit-checked`'s
      // dump rather than dropped by it (docs/LANGUAGE.md, "Panic sites").
      const panicsSource = path.join(casesDir, "panics_index.ts")
      for (const [flag, refusal] of [
        ["--emit-ast", "`--emit-panics` reports on a checked program, and --emit-ast stops before the check"],
        ["--fix", "`--emit-panics` cannot be used with --fix"],
      ]) {
        const file = path.join(capsDir, `panics${flag}.json`)
        const refused = spawnNish([panicsSource, flag, "--emit-panics", file], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `panic sites: --emit-panics with ${flag} is a usage error, exit 2, and writes nothing`,
          refused.status === 2 &&
            refused.stdout === "" &&
            refused.stderr.includes(refusal) &&
            !fs.existsSync(file),
          shown(refused)
        )
      }
      // `--deny-panics` refuses sites that only a checked program has, so it is
      // refused beside `--emit-ast` the same way (docs/LANGUAGE.md, "The no-panic scope").
      const denyAst = spawnNish([panicsSource, "--emit-ast", "--deny-panics"], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "no-panic scope: --deny-panics with --emit-ast is a usage error, exit 2",
        denyAst.status === 2 &&
          denyAst.stdout === "" &&
          denyAst.stderr.includes(
            "`--deny-panics` reports on a checked program, and --emit-ast stops before the check"
          ),
        shown(denyAst)
      )
      // `--emit-arena` is a report on the checked program like `--emit-panics`, so
      // it is refused where the program is not checked (docs/LANGUAGE.md, "Arena placement").
      for (const [flag, refusal] of [
        ["--emit-ast", "`--emit-arena` reports on a checked program, and --emit-ast stops before the check"],
        ["--fix", "`--emit-arena` cannot be used with --fix"],
      ]) {
        const file = path.join(capsDir, `arena${flag}.json`)
        const refused = spawnNish([panicsSource, flag, "--emit-arena", file], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `arena placement: --emit-arena with ${flag} is a usage error, exit 2, and writes nothing`,
          refused.status === 2 && refused.stderr.includes(refusal) && !fs.existsSync(file),
          shown(refused)
        )
      }
      // `--explain-memory` reads the same facts, so it is refused where they do
      // not exist, under `--fix`, which writes no IR, and under `--json`, whose
      // stderr is diagnostic objects only (docs/LANGUAGE.md, "Explaining kept memory").
      const explainSource = path.join(root, "tests", "cases", "explain_memory.ts")
      for (const [flag, refusal] of [
        [
          "--emit-ast",
          "`--explain-memory` reports on a checked program, and --emit-ast stops before the check",
        ],
        ["--fix", "`--explain-memory` cannot be used with --fix"],
        ["--json", "`--explain-memory` prints a report for people, and --json keeps stderr to diagnostics"],
      ]) {
        // A copy, so a `--fix` that stopped refusing rewrites no case of the suite.
        const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "nish-explain-"))
        const copy = path.join(scratch, "explain_memory.ts")
        fs.copyFileSync(explainSource, copy)
        const refused = spawnNish([copy, flag, "--explain-memory"], { cwd: root, encoding: "utf8" })
        fs.rmSync(scratch, { recursive: true, force: true })
        check(
          `explain memory: --explain-memory with ${flag} is a usage error, exit 2`,
          refused.status === 2 && refused.stdout === "" && refused.stderr.includes(refusal),
          shown(refused)
        )
      }
      // `nish run` takes it: the report is printed before the program runs.
      const explainRun = spawnNish(["run", "--explain-memory", explainSource], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "explain memory: `nish run --explain-memory` prints the report and runs the program",
        explainRun.status === 0 &&
          explainRun.stdout === "item 2 3 24 12 n2 10 28\n" &&
          explainRun.stderr.includes("explain-memory: 7 of 9 allocating loops"),
        shown(explainRun)
      )
      // The capability line stays the last thing on stderr before the program's
      // own output (WP35): the report is printed ahead of it.
      const explainCaps = spawnNish(["run", "--capabilities", "--explain-memory", explainSource], {
        cwd: root,
        encoding: "utf8",
      })
      const explainCapsLines = explainCaps.stderr.trimEnd().split("\n")
      check(
        "explain memory: under `nish run --capabilities` the capability line still comes last",
        explainCaps.status === 0 &&
          explainCaps.stderr.includes("explain-memory: ") &&
          explainCapsLines[explainCapsLines.length - 1].startsWith("capabilities: "),
        shown(explainCaps)
      )
      // `--no-elision` takes every scope away, so a loop whose only allocation is
      // a call into a function a scope had emptied (`counted`'s, through `width`)
      // allocates again and is listed.
      const bareDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-explain-"))
      const explainBare = spawnNish(
        [explainSource, "-o", path.join(bareDir, "explain_memory.ll"), "--no-elision", "--explain-memory"],
        { cwd: root, encoding: "utf8" }
      )
      fs.rmSync(bareDir, { recursive: true, force: true })
      check(
        "explain memory: under `--no-elision` a loop that calls an emptied function is listed",
        explainBare.status === 0 &&
          explainBare.stderr.includes(
            "explain_memory.ts:30:3: memory: this loop keeps what each pass allocates"
          ) &&
          explainBare.stderr.includes("explain-memory: 8 of 10 allocating loops"),
        shown(explainBare)
      )
      // A build `--deny-retention` refuses still prints the report, which says
      // why each refused loop keeps its memory.
      const deniedDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-explain-"))
      const denied = spawnNish(
        [
          path.join(root, "tests", "cases", "reject_deny_retention_pass_drop.ts"),
          "-o",
          path.join(deniedDir, "denied.ll"),
          "--deny-retention",
          "--explain-memory",
        ],
        { cwd: root, encoding: "utf8" }
      )
      fs.rmSync(deniedDir, { recursive: true, force: true })
      check(
        "explain memory: a build --deny-retention refuses still prints the report",
        denied.status === 1 &&
          denied.stderr.includes("error: `--deny-retention` refuses") &&
          denied.stderr.includes(": memory: this loop keeps what each pass allocates") &&
          denied.stderr.includes("explain-memory: "),
        shown(denied)
      )
      // `--deny-retention` turns the arena-retention warnings into errors (NL2462),
      // and those are found by the body checks and the whole-program facts, which
      // `--emit-ast` never reaches (docs/LANGUAGE.md, "Retention as an error").
      const retainSource = path.join(root, "tests", "cases", "reject_deny_retention_pass_drop.ts")
      const retainAst = spawnNish([retainSource, "--emit-ast", "--deny-retention"], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "retention: --deny-retention with --emit-ast is a usage error, exit 2",
        retainAst.status === 2 &&
          retainAst.stdout === "" &&
          retainAst.stderr.includes(
            "`--deny-retention` reports on a checked program, and --emit-ast stops before the check"
          ),
        shown(retainAst)
      )
      // It decides whether the build happens and nothing else: the program it
      // accepts is the program a compile without it writes, byte for byte.
      const retainClean = path.join(root, "tests", "cases", "deny_retention_clean.ts")
      const retainWith = path.join(capsDir, "retain-with.ll")
      const retainWithout = path.join(capsDir, "retain-without.ll")
      const withFlag = spawnNish([retainClean, "--deny-retention", "-o", retainWith], {
        cwd: root,
        encoding: "utf8",
      })
      const withoutFlag = spawnNish([retainClean, "-o", retainWithout], { cwd: root, encoding: "utf8" })
      check(
        "retention: --deny-retention changes no byte of the IR of a program it accepts",
        withFlag.status === 0 &&
          withoutFlag.status === 0 &&
          fs.readFileSync(retainWith, "utf8") === fs.readFileSync(retainWithout, "utf8"),
        `${shown(withFlag)}\n${shown(withoutFlag)}`
      )
      // A dependency's retention stays a warning, as its panic sites stay outside
      // the no-panic scope: the program's author cannot change that code.
      const retainDep = path.join(root, "tests", "link", "deny_retention_dependency", "main.ts")
      const depRun = spawnNish(
        [retainDep, "--deny-retention", "-o", path.join(capsDir, "retain-dep") + "/"],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "retention: under --deny-retention a dependency's NL9016 is still a warning, and the program compiles",
        depRun.status === 0 &&
          depRun.stderr.includes(
            "retain_pkg/index.ts:5:5: performance: `label` is given a new allocation on every pass"
          ) &&
          !depRun.stderr.includes("error:"),
        shown(depRun)
      )
      const panicsChecked = path.join(capsDir, "panics-checked.json")
      const dumped = spawnNish([panicsSource, "--emit-checked", "--emit-panics", panicsChecked], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "panic sites: --emit-checked with --emit-panics prints the dump and writes the sites",
        dumped.status === 0 &&
          dumped.stdout.includes("panics_index.ts") &&
          fs.existsSync(panicsChecked) &&
          fs.readFileSync(panicsChecked, "utf8").startsWith('{"functions":['),
        shown(dumped)
      )
      // `--emit-checked` does stop after it, and both are answered before the dump.
      const withChecked = spawnNish(
        [
          path.join(casesDir, "caps_env.ts"),
          "--emit-checked",
          "--capabilities",
          "--emit-capabilities",
          path.join(capsDir, "checked.json"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capabilities: with --emit-checked the line and the report still come, beside the dump",
        withChecked.status === 0 &&
          withChecked.stdout.includes("caps_env.ts") &&
          withChecked.stderr.startsWith("capabilities: env (not deterministic)\n") &&
          fs.existsSync(path.join(capsDir, "checked.json")),
        shown(withChecked)
      )
      const summaryOf = (name) =>
        spawnNish(
          [path.join(casesDir, `${name}.ts`), "-o", path.join(capsDir, `${name}.ll`), "--capabilities"],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
      const quiet = summaryOf("caps_pure")
      const loud = summaryOf("caps_fs_write")
      const exits = summaryOf("caps_exit")
      check(
        "capabilities: --capabilities prints the program's set on stderr in the fixed order, and nothing on stdout",
        quiet.status === 0 &&
          loud.status === 0 &&
          exits.status === 0 &&
          quiet.stdout === "" &&
          loud.stdout === "" &&
          quiet.stderr.split("\n")[0] === "capabilities: none (deterministic)" &&
          loud.stderr.split("\n")[0] === "capabilities: fs.read, fs.write (not deterministic)" &&
          exits.stderr.split("\n")[0] === "capabilities: exit (deterministic)",
        [quiet, loud, exits].map(shown).join("\n")
      )
      const withReport = spawnNish(
        [
          path.join(casesDir, "caps_env.ts"),
          "-o",
          path.join(capsDir, "nested", "caps_env.ll"),
          "--emit-capabilities",
          path.join(capsDir, "nested", "deeper", "caps_env.json"),
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capabilities: --emit-capabilities makes the directories in its way and says `wrote` on stderr",
        withReport.status === 0 &&
          withReport.stdout === "" &&
          withReport.stderr.includes(`wrote ${path.join(capsDir, "nested", "deeper", "caps_env.json")}`) &&
          fs.existsSync(path.join(capsDir, "nested", "deeper", "caps_env.json")),
        shown(withReport)
      )

      // The report the cookbook shows is the one the compiler writes, so the page
      // cannot go stale while the IR beside it is regenerated.
      const cookbookText = fs.readFileSync(path.join(root, "docs", "IR_COOKBOOK.md"), "utf8")
      const shownReport = /<!-- capabilities-report builtin-capabilities -->\n```json\n([\s\S]*?)```\n/.exec(
        cookbookText
      )
      const cookbookJson = path.join(capsDir, "cookbook.json")
      // The snippet builds as regen.sh builds every snippet,
      // with `--allow-panics`, named here because docs/ is strict otherwise.
      const cookbookRun = spawnSync(
        NISH,
        withAllowPanics(NISH, [
          path.join(root, "docs", "cookbook", "builtin-capabilities.ts"),
          ALLOW_PANICS,
          "-o",
          path.join(capsDir, "cookbook") + path.sep,
          "--emit-capabilities",
          cookbookJson,
        ]),
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capabilities: the report docs/IR_COOKBOOK.md shows is the one --emit-capabilities writes for its snippet",
        shownReport !== null &&
          cookbookRun.status === 0 &&
          fs.existsSync(cookbookJson) &&
          fs.readFileSync(cookbookJson, "utf8") === shownReport[1],
        shownReport === null ? "no capabilities-report block in docs/IR_COOKBOOK.md" : shown(cookbookRun)
      )

      // WP36: the policy refusal the cookbook shows is the one the compiler
      // prints, and a policy the snippet keeps to moves no byte of its IR.
      const shownRefusal =
        /<!-- capabilities-refusal builtin-capabilities -->\n```text\n([\s\S]*?)```\n/.exec(cookbookText)
      const cookbookSource = path.join(root, "docs", "cookbook", "builtin-capabilities.ts")
      // The snippet builds as regen.sh builds every snippet,
      // with `--allow-panics`, named here because docs/ is strict otherwise.
      const refusedRun = spawnSync(
        NISH,
        withAllowPanics(NISH, [
          cookbookSource,
          ALLOW_PANICS,
          "-o",
          path.join(capsDir, "refused") + path.sep,
          "--deny",
          "fs.read",
        ]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "capability policy: the refusal docs/IR_COOKBOOK.md shows is the one --deny fs.read prints for its snippet",
        shownRefusal !== null &&
          refusedRun.status === 1 &&
          refusedRun.stderr.startsWith(
            shownRefusal[1].replace("docs/cookbook/", `${path.join(root, "docs", "cookbook")}/`)
          ),
        shownRefusal === null ? "no capabilities-refusal block in docs/IR_COOKBOOK.md" : shown(refusedRun)
      )
      // WP40: the refused dependency the same section shows, from its link program.
      const shownDependency =
        /<!-- capabilities-refusal caps_dep_net_refused -->\n```text\n([\s\S]*?)```\n/.exec(cookbookText)
      const dependencyRun = spawnNish(
        [
          path.join(root, "tests", "link", "caps_dep_net_refused", "main.ts"),
          "-o",
          path.join(capsDir, "dependency") + path.sep,
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capability policy: the dependency refusal docs/IR_COOKBOOK.md shows is the one tests/link/caps_dep_net_refused prints",
        shownDependency !== null &&
          dependencyRun.status === 1 &&
          dependencyRun.stderr.startsWith(
            shownDependency[1].replace("tests/link/", `${path.join(root, "tests", "link")}/`)
          ),
        shownDependency === null
          ? "no caps_dep_net_refused capabilities-refusal block in docs/IR_COOKBOOK.md"
          : shown(dependencyRun)
      )
      // WP40: and the lockfile refusal after it, from its link program.
      const shownLock = /<!-- capabilities-refusal caps_lock_growth -->\n```text\n([\s\S]*?)```\n/.exec(
        cookbookText
      )
      const lockRefusedRun = spawnNish(
        [
          path.join(root, "tests", "link", "caps_lock_growth", "main.ts"),
          "-o",
          path.join(capsDir, "lock-cookbook") + path.sep,
        ],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "capability lock: the refusal docs/IR_COOKBOOK.md shows is the one tests/link/caps_lock_growth prints",
        shownLock !== null &&
          lockRefusedRun.status === 1 &&
          lockRefusedRun.stderr.startsWith(
            shownLock[1].replace("tests/link/", `${path.join(root, "tests", "link")}/`)
          ),
        shownLock === null
          ? "no caps_lock_growth capabilities-refusal block in docs/IR_COOKBOOK.md"
          : shown(lockRefusedRun)
      )
      const grantedDir = path.join(capsDir, "granted") + path.sep
      // The snippet builds as regen.sh builds every snippet,
      // with `--allow-panics`, named here because docs/ is strict otherwise.
      const grantedRun = spawnSync(
        NISH,
        withAllowPanics(NISH, [
          cookbookSource,
          ALLOW_PANICS,
          "-o",
          grantedDir,
          "--allow",
          "fs.read",
          "--deny",
          "net",
        ]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const ungrantedLl = path.join(capsDir, "cookbook", "builtin-capabilities.ll")
      const grantedLl = path.join(grantedDir, "builtin-capabilities.ll")
      check(
        "capability policy: a program inside its policy compiles to the IR it compiles to with none",
        grantedRun.status === 0 &&
          fs.existsSync(grantedLl) &&
          fs.existsSync(ungrantedLl) &&
          fs.readFileSync(grantedLl, "utf8") === fs.readFileSync(ungrantedLl, "utf8"),
        shown(grantedRun)
      )

      // WP40: the capability lockfile. `--update-capability-lock` writes it beside
      // the root package.json, byte-stable, and a rebuild holds the build to it.
      // The fixtures are copied out first, so the run writes no tracked file.
      const lockName = "nish-capabilities.lock.json"
      const lockCopy = (name) => {
        const dir = path.join(capsDir, "lock", name)
        fs.rmSync(dir, { recursive: true, force: true })
        fs.cpSync(path.join(linkDir, name), dir, { recursive: true, verbatimSymlinks: true })
        return dir
      }
      const lockBuild = (dir, extra) =>
        spawnNish([path.join(dir, "main.ts"), "-o", path.join(dir, "out") + path.sep, ...extra], {
          cwd: root,
          encoding: "utf8",
        })
      const updated = lockCopy("caps_lock_growth")
      const updateRun = lockBuild(updated, ["--update-capability-lock"])
      const writtenLock = fs.existsSync(path.join(updated, lockName))
        ? fs.readFileSync(path.join(updated, lockName), "utf8")
        : ""
      check(
        "capability lock: --update-capability-lock rewrites the lockfile it would refuse, sorted, two-space, one trailing newline",
        updateRun.status === 0 &&
          updateRun.stderr.includes(`wrote ${path.join(updated, lockName)}`) &&
          writtenLock === '{\n  "version": 1,\n  "packages": {\n    "pkg_http": ["net"]\n  }\n}\n',
        `${shown(updateRun)}\n--- written\n${writtenLock}`
      )
      const rebuilt = lockBuild(updated, [])
      check(
        "capability lock: the build after --update-capability-lock passes the lockfile it wrote",
        rebuilt.status === 0,
        shown(rebuilt)
      )
      const rewritten = lockBuild(updated, ["--update-capability-lock"])
      check(
        "capability lock: a second --update-capability-lock writes the same bytes",
        rewritten.status === 0 && fs.readFileSync(path.join(updated, lockName), "utf8") === writtenLock,
        shown(rewritten)
      )
      // A row is every capability the dependency reaches, not only the ones the
      // dependency policy gates: `env` is written beside the granted `net`.
      const ungatedLock = lockCopy("caps_lock_ungated")
      const ungatedRun = lockBuild(ungatedLock, ["--update-capability-lock"])
      const ungatedWritten = fs.existsSync(path.join(ungatedLock, lockName))
        ? fs.readFileSync(path.join(ungatedLock, lockName), "utf8")
        : ""
      check(
        "capability lock: --update-capability-lock records a capability the dependency policy does not gate",
        ungatedRun.status === 0 &&
          /"pkg_mix": \[[^\]]*"env"[^\]]*\]/.test(ungatedWritten) &&
          ungatedWritten.includes('"net"'),
        `${shown(ungatedRun)}\n--- written\n${ungatedWritten}`
      )
      check(
        "capability lock: the build after recording an ungated capability passes",
        lockBuild(ungatedLock, []).status === 0,
        ungatedWritten
      )
      // Every dependency has a row, `[]` for one that reaches nothing; std and the
      // root package have none.
      const pureLock = lockCopy("caps_lock_no_row_pure")
      const pureRun = lockBuild(pureLock, ["--update-capability-lock"])
      check(
        "capability lock: a dependency that reaches nothing is written with an empty row",
        pureRun.status === 0 &&
          fs.readFileSync(path.join(pureLock, lockName), "utf8") ===
            '{\n  "version": 1,\n  "packages": {\n    "pkg_pure": []\n  }\n}\n',
        shown(pureRun)
      )
      const refusedLock = lockCopy("caps_lock_refused")
      const refusedUpdate = lockBuild(refusedLock, ["--update-capability-lock"])
      check(
        "capability lock: a build the dependency policy refuses writes no lockfile under --update-capability-lock",
        refusedUpdate.status === 1 &&
          refusedUpdate.stderr.includes("which the root package does not grant it") &&
          !fs.existsSync(path.join(refusedLock, lockName)),
        shown(refusedUpdate)
      )
      // The flag skips the comparison: a lockfile it would refuse, even a
      // malformed one, is replaced rather than read.
      const malformedLock = lockCopy("caps_lock_bad_json")
      const malformedUpdate = lockBuild(malformedLock, ["--update-capability-lock"])
      check(
        "capability lock: --update-capability-lock replaces a malformed lockfile instead of reading it",
        malformedUpdate.status === 0 &&
          fs.readFileSync(path.join(malformedLock, lockName), "utf8") === writtenLock,
        shown(malformedUpdate)
      )
      for (const [other, refusal] of [
        ["--fix", "`--update-capability-lock` cannot be used with --fix"],
        [
          "--emit-ast",
          "`--update-capability-lock` reports on a checked program, and --emit-ast stops before the check",
        ],
      ]) {
        const refusedFlag = spawnNish(
          [path.join(lockCopy("caps_lock_matches"), "main.ts"), "--update-capability-lock", other],
          { cwd: root, encoding: "utf8" }
        )
        check(
          `capability lock: --update-capability-lock with ${other} is a usage error, exit 2`,
          refusedFlag.status === 2 && refusedFlag.stderr.includes(refusal),
          shown(refusedFlag)
        )
      }
      // `nish run` checks the program, lockfile included, before it looks in its
      // cache, so the lockfile is not part of the key and a cache hit is still
      // held to it: the third run below emits the IR the first two cached.
      const runLock = lockCopy("caps_lock_matches")
      const lockCache = path.join(capsDir, "lock", "run-cache")
      fs.rmSync(lockCache, { recursive: true, force: true })
      const lockRun = (extra) =>
        spawnNish(["run", ...extra, path.join(runLock, "main.ts")], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: lockCache },
        })
      const firstRun = lockRun(["--update-capability-lock"])
      const secondRun = lockRun([])
      const cached = fs.existsSync(path.join(lockCache, "nish", "run"))
        ? fs.readdirSync(path.join(lockCache, "nish", "run")).length
        : 0
      fs.writeFileSync(
        path.join(runLock, lockName),
        '{\n  "version": 1,\n  "packages": {\n    "pkg_http": []\n  }\n}\n'
      )
      const hitRun = lockRun([])
      check(
        "capability lock: `nish run` takes --update-capability-lock, and a run cache hit is still held to the lockfile",
        firstRun.status === 0 &&
          firstRun.stderr.includes(`wrote ${path.join(runLock, lockName)}`) &&
          secondRun.status === 0 &&
          cached === 1 &&
          hitRun.status === 1 &&
          hitRun.stderr.includes(`which \`${lockName}\` does not record for it`),
        `cache entries: ${cached}\n${shown(firstRun)}\n${shown(secondRun)}\n${shown(hitRun)}`
      )

      // CAPS-22: a module's package is its real place, so each case answers from
      // inside its linked package, and from a directory of it, as from the root.
      const fromPackage = (name, dir) => {
        const cwd = path.join(linkDir, name, "packages", dir)
        const entry = path.relative(cwd, path.join(linkDir, name, "main.ts"))
        return spawnNish([entry, "-o", path.join(capsDir, "from-package") + path.sep], {
          cwd,
          encoding: "utf8",
        })
      }
      for (const [name, dir, status] of [
        ["caps_same_name_instance", "pkg_http", 1],
        ["caps_same_name_sibling", "pkg_http", 1],
        ["caps_same_name_linked", "pkg_http", 0],
        ["caps_same_name_linked", path.join("pkg_http", "src"), 0],
        ["caps_same_name_root_module", path.join("pkg_http", "src"), 0],
        ["caps_same_name_root_shared", path.join("pkg_http", "src"), 0],
      ]) {
        const run = fromPackage(name, dir)
        const refusal =
          status === 0 ? "" : fs.readFileSync(path.join(linkDir, name, "expected.err"), "utf8").trim()
        check(
          `capabilities: ${name} is ${status === 0 ? "accepted" : "refused"} from its packages/${dir.split(path.sep).join("/")}`,
          run.status === status && run.stderr.includes(refusal),
          shown(run)
        )
      }

      // CAPS-22: the lockfile's rows follow the package directory as the grants
      // do, and the file that is written is one the next build accepts.
      for (const name of [
        "caps_same_name_narrow_lock",
        "caps_same_name_lock_own",
        "caps_same_name_lock_row",
      ]) {
        const lockDir = lockCopy(name)
        fs.rmSync(path.join(lockDir, lockName))
        const wrote = lockBuild(lockDir, ["--allow-panics", "--update-capability-lock"])
        const rowsOf = (dir) =>
          fs.existsSync(path.join(dir, lockName))
            ? Object.entries(JSON.parse(fs.readFileSync(path.join(dir, lockName), "utf8")).packages)
                .map(([key, reached]) => `${key}: ${reached.join(" ")}`)
                .sort()
                .join("\n")
            : "no lockfile"
        const held = lockBuild(lockDir, ["--allow-panics"])
        check(
          `capability lock: --update-capability-lock writes the rows ${name} commits, and the next build accepts them`,
          wrote.status === 0 && rowsOf(lockDir) === rowsOf(path.join(linkDir, name)) && held.status === 0,
          `${rowsOf(lockDir)}\n${shown(wrote)}\n${shown(held)}`
        )
      }

      // CAPS-22: a dependency's own link to the root package is that package at
      // the root's directory, `.`, which the root's grants do not name. The link
      // is made here because a walk of `tests/` would follow it round.
      const linkBack = lockCopy("caps_same_name_unresolved")
      const backAt = path.join(linkBack, "node_modules", "pkg_app", "node_modules", "pkg_http")
      fs.cpSync(path.join(backAt, "src"), path.join(linkBack, "src"), { recursive: true })
      fs.rmSync(backAt, { recursive: true })
      fs.symlinkSync(path.join("..", "..", ".."), backAt)
      const backManifest = JSON.parse(fs.readFileSync(path.join(linkBack, "package.json"), "utf8"))
      backManifest.exports = { ".": { nish: "./src/index.ts" } }
      fs.writeFileSync(path.join(linkBack, "package.json"), JSON.stringify(backManifest))
      const backRun = lockBuild(linkBack, [])
      check(
        "capabilities: a dependency's link to the root package is refused at the root's directory, named `.`",
        backRun.status === 1 &&
          backRun.stderr.includes(
            "the dependency `pkg_http` at `.` (the root package resolves no `pkg_http`) reaches `net`"
          ),
        shown(backRun)
      )
      fs.rmSync(linkBack, { recursive: true, force: true })

      // CAPS-22: an entry whose path goes through a linked directory. Both cases
      // are accepted by their own path, so both are by this one.
      const elsewhere = fs.mkdtempSync(path.join(os.tmpdir(), "nish-caps-"))
      fs.symlinkSync(linkDir, path.join(elsewhere, "link"))
      for (const name of ["caps_same_name_no_manifest", "caps_same_name_linked_source"]) {
        const run = spawnNish(
          [path.join(elsewhere, "link", name, "main.ts"), "-o", path.join(elsewhere, "out") + path.sep],
          { cwd: root, encoding: "utf8" }
        )
        check(`capabilities: ${name} is accepted through a linked directory`, run.status === 0, shown(run))
      }

      // CAPS-22: with the grant gone and the package loaded by a relative import,
      // the same two are refused by that path: the module is the package's
      // although neither the path to the program nor the one to its source is real.
      for (const name of ["caps_same_name_no_manifest", "caps_same_name_linked_source"]) {
        const dir = path.join(elsewhere, "ungranted")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.cpSync(path.join(linkDir, name), dir, { recursive: true, verbatimSymlinks: true })
        fs.writeFileSync(path.join(dir, "package.json"), '{ "name": "ungranted", "private": true }\n')
        const mainAt = path.join(dir, "main.ts")
        const relative = fs
          .readFileSync(mainAt, "utf8")
          .replace('"pkg_http"', '"./node_modules/pkg_http/src/index"')
        fs.writeFileSync(mainAt, relative)
        const linked = path.join(elsewhere, "ungranted_link")
        fs.rmSync(linked, { force: true })
        fs.symlinkSync(dir, linked)
        for (const from of [dir, linked]) {
          const run = spawnNish([path.join(from, "main.ts"), "-o", path.join(elsewhere, "out") + path.sep], {
            cwd: root,
            encoding: "utf8",
          })
          check(
            `capabilities: ${name} without its grant is refused by a relative import${from === linked ? " through a linked directory" : ""}`,
            run.status === 1 &&
              run.stderr.includes("the dependency `pkg_http` reaches `net` through `fetchText`"),
            shown(run)
          )
        }
      }

      // CAPS-22: what a package is charged for of a module in no package is one
      // answer for every order of the imports, wherever a `package.json` is. The
      // root package is moved beside the packages, so `shared` is not below it.
      /** A program's `text` with its first two import lines, one after the other, swapped. */
      const swapFirstImports = (text) => {
        const [first, second] = text.match(/^import .*$/gm)
        const swapped = text.replace(`${first}\n${second}`, `${second}\n${first}`)
        if (swapped === text) {
          throw new Error("the first two imports are not on adjacent lines, or are the same")
        }
        return swapped
      }
      const besidePackages = (name, layout, swapped, { edits = [], flags = [] } = {}) => {
        const dir = path.join(elsewhere, "beside")
        fs.rmSync(dir, { recursive: true, force: true })
        const from = path.join(linkDir, name)
        const app = path.join(dir, "app")
        fs.mkdirSync(path.join(app, "node_modules"), { recursive: true })
        fs.cpSync(path.join(from, "packages"), path.join(dir, "packages"), { recursive: true })
        fs.copyFileSync(path.join(from, "package.json"), path.join(app, "package.json"))
        if (fs.existsSync(path.join(from, "data"))) {
          fs.cpSync(path.join(from, "data"), path.join(app, "data"), { recursive: true })
        }
        for (const linked of fs.readdirSync(path.join(from, "node_modules"))) {
          fs.symlinkSync(path.join("..", "..", "packages", linked), path.join(app, "node_modules", linked))
        }
        if (layout !== "one of its own") {
          fs.rmSync(path.join(dir, "packages", "shared", "package.json"), { force: true })
        }
        if (layout === "one above it") {
          fs.writeFileSync(path.join(dir, "package.json"), '{ "name": "workspace" }\n')
        }
        const mainAt = path.join(app, "main.ts")
        fs.writeFileSync(
          mainAt,
          fs.readFileSync(path.join(from, "main.ts"), "utf8").replace('"./packages/', '"../packages/')
        )
        let found = true
        for (const [file, find, put] of edits) {
          const before = fs.readFileSync(path.join(dir, file), "utf8")
          found = found && before.includes(find)
          fs.writeFileSync(
            path.join(dir, file),
            before.replace(find, () => put)
          )
        }
        const text = fs.readFileSync(mainAt, "utf8")
        const main = swapped ? swapFirstImports(text) : text
        fs.writeFileSync(mainAt, main)
        const out = path.join(elsewhere, "out") + path.sep
        fs.rmSync(out, { recursive: true, force: true })
        const run = spawnNish([mainAt, ...flags, "-o", out], { cwd: root, encoding: "utf8" })
        const ir = fs.existsSync(`${out}main.ll`) ? fs.readFileSync(`${out}main.ll`, "utf8") : ""
        return {
          run,
          moved: found && swapped === (main !== text),
          narrowed: ir.includes("@.sandbox.read = "),
        }
      }
      for (const name of [
        "shared",
        "shared_two",
        "shared_both",
        "shared_value",
        "shared_narrow",
        "inside_other",
      ]) {
        const wanted = path.join(linkDir, `caps_same_name_${name}`, "expected.err")
        const refusal = fs.existsSync(wanted) ? fs.readFileSync(wanted, "utf8").trim() : ""
        for (const layout of name === "inside_other"
          ? ["none"]
          : ["none", "one above it", "one of its own"]) {
          const inOrder = besidePackages(`caps_same_name_${name}`, layout, false)
          const swapped = besidePackages(`caps_same_name_${name}`, layout, true)
          check(
            `capabilities: caps_same_name_${name} has one answer in both import orders (package.json for the shared module: ${layout})`,
            [inOrder, swapped].every(
              ({ run, moved }) =>
                moved && run.status === (refusal.length > 0 ? 1 : 0) && run.stderr.includes(refusal)
            ),
            `${shown(inOrder.run)}\n--- swapped\n${shown(swapped.run)}`
          )
        }
      }

      // CAPS-22: a function of a module in no package that a dependency hands
      // the root is the root's own use of it, so the sandbox keeps what it
      // reaches as the root has it. Every other user of it leaves the program
      // held to the grant: each edit below adds one, or makes it unknown.
      const http = "packages/pkg_http/src/index.ts"
      const shared = "packages/shared/src/index.ts"
      const handOut = "(): ((path: string) => i32) => measure;"
      const useIt = "return f(path);"
      const measured = "=> lengthOf(path);"
      const applies = [
        [
          shared,
          "export const measure ",
          "export const apply = (f: (path: string) => i32, path: string): i32 => f(path);\n\nexport const measure ",
        ],
        ["app/main.ts", "{ pick }", "{ apply, pick }"],
      ]
      // Linked, because only a whole program may export a function that takes or
      // returns a function reference.
      const handedFlags = ["--allow-panics", "--sandbox", "--link", path.join(elsewhere, "handed")]
      if (!HAS_CLANG) {
        skip(
          "sandbox: clang not on PATH, so a program whose dependency hands the root a function cannot link"
        )
      }
      for (const [what, narrowed, edits] of !HAS_CLANG
        ? []
        : [
            ["the root calls it", false, []],
            [
              "the dependency calls it too",
              true,
              [[http, handOut, `${handOut}\n\nexport const early = (): i32 => measure("data/page.txt");`]],
            ],
            [
              "it carries captures",
              true,
              [
                [
                  shared,
                  "export const measure ",
                  "export const measureIn = (dir: string): ((path: string) => i32) => (path) => lengthOf(`${dir}/${path}`);\n\nexport const measure ",
                ],
                [http, "{ measure }", "{ measureIn }"],
                [http, "=> measure;", '=> measureIn("data");'],
              ],
            ],
            [
              "it calls a value that carries captures",
              true,
              [
                [
                  shared,
                  "export const measure ",
                  "const measureIn = (dir: string): ((path: string) => i32) => (path) => lengthOf(`${dir}/${path}`);\n\nexport const measure ",
                ],
                [shared, measured, '=> {\n  const f = measureIn("data");\n  return f(path);\n};'],
              ],
            ],
            [
              "its module keeps state",
              true,
              [
                [shared, "export const pick ", "const seen = new Array<i32>(1);\n\nexport const pick "],
                [shared, measured, "=> {\n  seen[0] = lengthOf(path);\n  return seen[0];\n};"],
              ],
            ],
            [
              "a function of its module calls it",
              true,
              [...applies, ["app/main.ts", useIt, "return apply(f, path);"]],
            ],
            [
              "a function of its module and the root both call it",
              true,
              [...applies, ["app/main.ts", useIt, "return f(path) | apply(f, path);"]],
            ],
            [
              "the root gives it to a function of the standard library",
              true,
              [
                [
                  "app/main.ts",
                  '{ pick } from "../packages/shared/src/index";',
                  '{ measure, pick } from "../packages/shared/src/index";\nimport { map } from "nish/array";',
                ],
                ["app/main.ts", useIt, "return map([path], f)[0];"],
              ],
            ],
            [
              "it is a method of an object",
              true,
              [
                [
                  shared,
                  "export const measure ",
                  "export class Meter {\n  extra: i32;\n  constructor(extra: i32) {\n    this.extra = extra;\n  }\n  size(path: string): i32 {\n    return lengthOf(path) + this.extra;\n  }\n}\n\nexport const measure ",
                ],
                [http, "{ measure }", "{ Meter }"],
                [http, handOut, "(): Meter => new Meter(1);"],
                ["app/main.ts", useIt, "return f.size(path);"],
              ],
            ],
          ]) {
        const runs = [false, true].map((swapped) =>
          besidePackages("caps_same_name_handed", "none", swapped, { edits, flags: handedFlags })
        )
        check(
          `sandbox: a function a dependency hands the root ${narrowed ? "is held to the grant" : "is the root's own"} in both import orders when ${what}`,
          runs.every((one) => one.run.status === 0 && one.moved && one.narrowed === narrowed),
          runs.map((one) => `narrowed: ${one.narrowed}\n${shown(one.run)}`).join("\n--- swapped\n")
        )
      }

      // CAPS-22: a linked directory is one package however it is reached first:
      // its imports are found from its real directory, with a `package.json` or
      // without one, and a file two packages have asks for both link grants. A
      // directory asks for its own once, under one name, whatever paths and
      // names it is reached by, and a relative entry gives a relative place.
      const swapImports = (name, swapped, edit) => {
        const dir = path.join(elsewhere, "swapped")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.cpSync(path.join(linkDir, name), dir, { recursive: true, verbatimSymlinks: true })
        const mainAt = path.join(dir, "main.ts")
        const text = edit(dir, fs.readFileSync(mainAt, "utf8"))
        fs.writeFileSync(mainAt, swapped ? swapFirstImports(text) : text)
        return spawnNish(["main.ts", "--link", path.join(elsewhere, "swapped-bin")], {
          cwd: dir,
          encoding: "utf8",
        })
      }
      const reachesNet = "the dependency `pkg_http` at `packages/node_modules/pkg_http`"
      /** `pkg_app` links a C library and reaches nothing. */
      const appLinks = (dir) => {
        const app = path.join(dir, "packages", "pkg_app")
        const manifest = JSON.parse(fs.readFileSync(path.join(app, "package.json"), "utf8"))
        manifest.nish = { link: { libraries: ["c"] } }
        fs.writeFileSync(path.join(app, "package.json"), JSON.stringify(manifest))
        fs.writeFileSync(
          path.join(app, "src", "twice.ts"),
          "export const twice = (port: i32): i32 => port | 1;\n"
        )
      }
      for (const [name, what, wanted, edit] of [
        ["caps_same_name_linked_path", "", [reachesNet], (_, text) => text],
        [
          "caps_same_name_linked_path",
          " without its package.json",
          [reachesNet],
          (dir, text) => {
            fs.rmSync(path.join(dir, "packages", "pkg_app", "package.json"))
            return text.replace('"pkg_app"', '"./packages/pkg_app/src/index"')
          },
        ],
        [
          "caps_same_name_linked_path",
          " linked from outside node_modules",
          [reachesNet],
          (dir, text) => {
            fs.symlinkSync(path.join("packages", "pkg_app"), path.join(dir, "vendored"))
            return text.replace("./node_modules/pkg_app/", "./vendored/")
          },
        ],
        [
          "caps_same_name_linked_path",
          " that links a C library",
          ["the dependency `pkg_app` links the C library `c`"],
          (dir, text) => {
            appLinks(dir)
            return text
          },
        ],
        [
          "caps_same_name_linked_path",
          " that links a C library and has two names",
          ["the dependency `pkg_also` links the C library `c`"],
          (dir, text) => {
            appLinks(dir)
            fs.symlinkSync(path.join("..", "packages", "pkg_app"), path.join(dir, "node_modules", "pkg_also"))
            return text.replace(
              '{ twice } from "./node_modules/pkg_app/src/twice"',
              '{ page as twice } from "pkg_also"'
            )
          },
        ],
        [
          "link_same_name_linked_file",
          "",
          [
            "\nnode_modules/pkg_a/package.json:",
            "\nnode_modules/pkg_b/package.json:",
            "the dependency `pkg_a` links the C library `a`",
            "the dependency `pkg_b` links the C library `b`",
          ],
          (_, text) => text,
        ],
      ]) {
        const runs = [false, true].map((swapped) => swapImports(name, swapped, edit))
        check(
          `capabilities: ${name}${what} is refused alike in both import orders`,
          runs.every(
            (run) => run.status === 1 && wanted.every((line) => `\n${run.stderr}`.split(line).length === 2)
          ),
          runs.map(shown).join("\n--- swapped\n")
        )
      }

      // The root package reached through a link stays as it is spelled.
      const realRoot = path.join(elsewhere, "real-root")
      fs.mkdirSync(realRoot)
      fs.writeFileSync(path.join(realRoot, "package.json"), '{ "name": "real-root" }\n')
      fs.writeFileSync(path.join(realRoot, "deep.ts"), "export const deep = (): i32 => missing;\n")
      fs.writeFileSync(
        path.join(realRoot, "near.ts"),
        'import { deep } from "./deep";\n\nexport const near = (): i32 => deep();\n'
      )
      fs.writeFileSync(
        path.join(realRoot, "main.ts"),
        'import { near } from "./near";\n\nexport const main = (): i32 => near();\n'
      )
      fs.symlinkSync("real-root", path.join(elsewhere, "linked-root"))
      const throughLink = spawnNish(["linked-root/main.ts", "-o", "out/"], {
        cwd: elsewhere,
        encoding: "utf8",
      })
      check(
        "capabilities: a file of a root package reached through a link is reported at the path that was given",
        throughLink.status === 1 && `\n${throughLink.stderr}`.includes("\nlinked-root/deep.ts:"),
        shown(throughLink)
      )

      // So does an entry given by a path through a link: its imports are found
      // from the directory it was given in.
      const linkedEntry = path.join(elsewhere, "linked-entry")
      fs.mkdirSync(path.join(linkedEntry, "node_modules"), { recursive: true })
      fs.mkdirSync(path.join(linkedEntry, "packages", "tool"), { recursive: true })
      fs.writeFileSync(path.join(linkedEntry, "package.json"), '{ "name": "linked-entry" }\n')
      fs.symlinkSync(path.join("..", "packages", "tool"), path.join(linkedEntry, "node_modules", "tool"))
      fs.writeFileSync(
        path.join(linkedEntry, "packages", "tool", "main.ts"),
        'import { which } from "../which";\n\nexport const main = (): i32 => which();\n'
      )
      for (const [at, answer] of [
        ["node_modules", 11],
        ["packages", 22],
      ]) {
        fs.writeFileSync(
          path.join(linkedEntry, at, "which.ts"),
          `export const which = (): i32 => ${answer};\n`
        )
      }
      const entryRun = spawnNish(["node_modules/tool/main.ts", "-o", "out/"], {
        cwd: linkedEntry,
        encoding: "utf8",
      })
      const whichAt = path.join(linkedEntry, "out", "which.ll")
      const whichIr = fs.existsSync(whichAt) ? fs.readFileSync(whichAt, "utf8") : ""
      check(
        "capabilities: an entry reached through a link finds its imports from the path that was given",
        entryRun.status === 0 && whichIr.includes("ret i32 11"),
        `${shown(entryRun)}\n${whichIr}`
      )

      // A private class two packages declare is named for its package, in either
      // import order, so two whose paths spell one qualifier stay two types.
      const boxes = path.join(elsewhere, "boxes")
      fs.mkdirSync(path.join(boxes, "app", "node_modules"), { recursive: true })
      fs.writeFileSync(path.join(boxes, "app", "package.json"), '{ "name": "app" }\n')
      for (const [name, dir, field, value] of [
        ["one", "box-a", "i32", "7"],
        ["two", "box_a", "string", '"four"'],
      ]) {
        const at = path.join(boxes, dir)
        fs.mkdirSync(at)
        const manifest = { name, version: "1.0.0", exports: { ".": { nish: "./index.ts" } } }
        fs.writeFileSync(path.join(at, "package.json"), JSON.stringify(manifest))
        const text = `class Box {\n  held: ${field};\n  constructor(held: ${field}) {\n    this.held = held;\n  }\n}\n\n`
        const read = field === "string" ? ".held.length" : ".held"
        fs.writeFileSync(
          path.join(at, "index.ts"),
          `${text}export const get = (): i32 => new Box(${value})${read};\n`
        )
        fs.symlinkSync(path.join("..", "..", dir), path.join(boxes, "app", "node_modules", name))
      }
      const boxImports = [
        'import { get as pathA } from "../box-a/index";\nimport { get as pathB } from "../box_a/index";\n',
        'import { get as nameA } from "one";\nimport { get as nameB } from "two";\n',
      ]
      const boxRuns = [boxImports, [...boxImports].reverse()].map((imports) => {
        const body = "export const main = (): i32 => pathA() * 10 + pathB() + nameA() - nameB();\n"
        fs.writeFileSync(path.join(boxes, "app", "main.ts"), `${imports.join("")}\n${body}`)
        const exe = path.join(boxes, "boxes-bin")
        fs.rmSync(exe, { force: true })
        const built = spawnNish(["main.ts", "--link", exe], {
          cwd: path.join(boxes, "app"),
          encoding: "utf8",
        })
        return { built, status: built.status === 0 ? spawnSync(exe).status : null }
      })
      check(
        "capabilities: a private class two linked packages declare is each package's own in both import orders",
        boxRuns.every((run) => run.status === 77),
        boxRuns.map((run) => `${shown(run.built)}\nexit ${run.status}`).join("\n--- swapped\n")
      )
      fs.rmSync(elsewhere, { recursive: true, force: true })

      // CAPS-22: the sandbox is narrowed by the grants of the package directory.
      const grantedData = path.join(linkDir, "caps_same_name_sandbox", "data")
      const sandboxOut = path.join(capsDir, "same-name-sandbox") + path.sep
      const sandboxed = spawnNish(
        [
          path.join(linkDir, "caps_same_name_sandbox", "main.ts"),
          "--allow-panics",
          "--sandbox",
          "-o",
          sandboxOut,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const sandboxIr = fs.existsSync(`${sandboxOut}main.ll`)
        ? fs.readFileSync(`${sandboxOut}main.ll`, "utf8")
        : ""
      check(
        "sandbox: a grant for the package the root links under a name narrows the program to its directory",
        sandboxed.status === 0 &&
          /^@\.sandbox\.read = .*$/m.exec(sandboxIr)?.[0].includes(`c"${grantedData}\\00`) === true,
        `${shown(sandboxed)}\n${/^@\.sandbox.*$/m.exec(sandboxIr)?.[0] ?? "no @.sandbox"}`
      )

      // A program that will not run gets the refusal alone: the line is promised
      // for a program about to start, so it never precedes the missing-`main`
      // refusal, under `run` or beside `--link`. `std/json.ts` has no `main`.
      for (const head of [
        ["run", "--capabilities"],
        ["--capabilities", "--link", path.join(capsDir, "no-main")],
      ]) {
        const noMain = spawnNish([...head, path.join(root, "std", "json.ts")], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: path.join(capsDir, "cache") },
        })
        check(
          `capabilities: \`${head.join(" ")}\` on a module with no main prints the refusal and no capability line, exit 1`,
          noMain.status === 1 &&
            noMain.stderr.includes("must declare `export const main") &&
            !noMain.stderr.includes("capabilities: "),
          shown(noMain)
        )
      }

      // Under `run` the line comes before the program starts, and stdout is the
      // program's alone.
      if (!HAS_CLANG) {
        skip("capabilities: clang not on PATH, so `nish run --capabilities` cannot link")
      } else {
        const ran = spawnNish(["run", "--capabilities", path.join(casesDir, "caps_env.ts")], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: path.join(capsDir, "cache"), NISH_CAPS_SETTING: "on" },
        })
        check(
          "capabilities: `nish run --capabilities` prints the one line on stderr and leaves the program's stdout alone",
          ran.status === 0 &&
            ran.stdout === "on\n" &&
            ran.stderr === "capabilities: env (not deterministic)\n",
          shown(ran)
        )
      }
    }

    // ---- `--explain-layout`: which classes the compact-class rule picks ---------------
    // The report runs the five tests of docs/wp48-ref32-classes.md §3.1 over
    // every class and prints one line per class: `compact`, or the first test that
    // refuses it. Nothing in the build reads the verdict yet, so the flag changes no
    // byte of the IR. Each refusal has a program below that stops at that test and
    // at no earlier one.
    if (!only || "explain_layout".includes(only) || "cli".includes(only)) {
      const layoutDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-layout-"))
      // The directory goes even when a check below throws.
      try {
        const layoutOf = (stderr) =>
          stderr
            .split("\n")
            .filter((line) => line.includes(": layout: ") || line.startsWith("explain-layout: "))
            .join("\n")
            .split(`${layoutDir}/`)
            .join("")
            .split(`${root}/`)
            .join("")
        // The three design figures (§3.1): the 24- and 32-byte node classes are
        // picked at the size the design states, and the 16-byte `bintrees` node is
        // refused by test 3's floor, which it measured slower narrowed (§5.5).
        // Test 1 passes only for a build that writes the executable itself
        // (`--link`, or `nish run`), so each is linked.
        const benchWant = {
          "bench/goose/tree.ts": [
            "bench/goose/tree.ts:21:7: layout: TNode: compact, 24 → 12 bytes",
            "explain-layout: 1 of 1 classes compact",
          ],
          "bench/goose/bintrees.ts": [
            "bench/goose/bintrees.ts:18:7: layout: TNode: 3 no saving that pays: TNode saves 16 → 8, under 24 bytes, 16 → 16 bytes",
            "explain-layout: 0 of 1 classes compact",
          ],
          "bench/wp48-refs/sibling.ts": [
            "bench/wp48-refs/sibling.ts:22:7: layout: Node: compact, 32 → 20 bytes",
            "bench/wp48-refs/sibling.ts:35:7: layout: Builder: 2 no link, 16 → 16 bytes",
            "explain-layout: 1 of 2 classes compact",
          ],
        }
        for (const [file, want] of Object.entries(benchWant)) {
          const base = path.basename(file, ".ts")
          const plainLl = path.join(layoutDir, `${base}.ll`)
          const explainedLl = path.join(layoutDir, `${base}.layout.ll`)
          const exe = path.join(layoutDir, base)
          const plain = spawnNish([file, "-o", plainLl, "--link", exe], { cwd: root, encoding: "utf8" })
          const explained = spawnNish([file, "-o", explainedLl, "--link", exe, "--explain-layout"], {
            cwd: root,
            encoding: "utf8",
          })
          check(
            `explain layout: ${file} matches the golden report`,
            explained.status === 0 && layoutOf(explained.stderr) === want.join("\n"),
            `--- expected\n${want.join("\n")}\n--- actual\n${layoutOf(explained.stderr)}\n${shown(explained)}`
          )
          check(
            `explain layout: --explain-layout changes no byte of ${file}'s IR`,
            plain.status === 0 &&
              explained.status === 0 &&
              fs.readFileSync(plainLl, "utf8") === fs.readFileSync(explainedLl, "utf8"),
            `${shown(plain)}\n${shown(explained)}`
          )
          // A class the rule picks gets the same `ref32` TBAA node as one marked
          // `implements Compact` (stage 2b): some load or store in the IR carries
          // an access tag whose type is that node. The refused 16-byte node gets
          // no `ref32` node at all.
          const ir = plain.status === 0 ? fs.readFileSync(plainLl, "utf8") : ""
          const ref32 = /^(![0-9]+) = !\{!"ref32", /m.exec(ir)
          const tags =
            ref32 === null
              ? []
              : [
                  ...ir.matchAll(new RegExp(`^(![0-9]+) = !\\{![0-9]+, ${ref32[1]}, i64 [0-9]+\\}$`, "gm")),
                ].map((m) => m[1])
          const linkAccess = tags.some((tag) =>
            new RegExp(`^\\s+(?:%[^ ]+ = load|store) [^\\n]*!tbaa ${tag}$`, "m").test(ir)
          )
          const picked = want[0].includes(": compact, ")
          check(
            picked
              ? `explain layout: the link loads and stores of ${file}'s picked class carry the ref32 TBAA node`
              : `explain layout: ${file}'s refused class has no ref32 TBAA node`,
            plain.status === 0 && (picked ? linkAccess : ref32 === null),
            `ref32 node: ${ref32 === null ? "none" : ref32[1]}, link tags: ${tags.join(" ") || "none"}\n${shown(plain)}`
          )
        }
        // The holder-only benches of §5.5 (tests/layout/compact-bench/): #1736's
        // rule picked each `std/` class for a holder's saving alone, and test 3
        // refuses it because the class itself does not shrink, so the default
        // build's IR is `--compact off`'s byte for byte.
        const holderWant = {
          "json-doc":
            "std/json-tokenizer.ts:669:14: layout: JsonTokenizer (std): 3 no saving that pays: JsonDocument saves 248 → 240, not JsonTokenizer itself, 120 → 120 bytes",
          "zlib-each":
            "std/compress/deflate.ts:960:14: layout: Deflater (std): 3 no saving that pays: ZlibCompressor saves 8 → 4, not Deflater itself, 264 → 264 bytes",
          "request-slot":
            "std/net/http-server.ts:328:14: layout: HttpServerRequest (std): 3 no saving that pays: Slot saves 16 → 12, not HttpServerRequest itself, 216 → 216 bytes",
        }
        for (const [base, want] of Object.entries(holderWant)) {
          const file = `tests/layout/compact-bench/${base}.ts`
          // The bench imports `std/`, so it writes one .ll per module into a
          // directory, and the two builds must agree on every one of them.
          const onDir = path.join(layoutDir, `${base}.on.ir`)
          const offDir = path.join(layoutDir, `${base}.off.ir`)
          fs.rmSync(onDir, { recursive: true, force: true })
          fs.rmSync(offDir, { recursive: true, force: true })
          const exe = path.join(layoutDir, base)
          const on = spawnNish([file, "-o", `${onDir}/`, "--link", exe, "--explain-layout"], {
            cwd: root,
            encoding: "utf8",
          })
          const off = spawnNish([file, "-o", `${offDir}/`, "--link", exe, "--compact", "off"], {
            cwd: root,
            encoding: "utf8",
          })
          const modulesOf = (dir) =>
            fs.existsSync(dir)
              ? fs
                  .readdirSync(dir, { recursive: true })
                  .map(String)
                  .filter((f) => f.endsWith(".ll"))
                  .sort()
              : []
          const onModules = modulesOf(onDir)
          const offModules = modulesOf(offDir)
          const sameIr =
            onModules.length > 1 &&
            onModules.join("\n") === offModules.join("\n") &&
            onModules.every(
              (f) =>
                fs.readFileSync(path.join(onDir, f), "utf8") === fs.readFileSync(path.join(offDir, f), "utf8")
            )
          const report = layoutOf(on.stderr).split("\n")
          check(
            `explain layout: ${file} refuses its holder-only pick at test 3`,
            on.status === 0 &&
              report.includes(want) &&
              /^explain-layout: 0 of \d+ classes compact$/.test(report.at(-1)),
            `--- expected line\n${want}\n--- actual\n${report.join("\n")}\n${shown(on)}`
          )
          check(
            `explain layout: ${file} builds the same IR as --compact off`,
            on.status === 0 && off.status === 0 && sameIr,
            `on: ${onModules.join(" ")}\noff: ${offModules.join(" ")}\n${shown(on)}\n${shown(off)}`
          )
        }
        // A linked class the program makes in a loop, so only test 1 and the
        // class's own shape can refuse it.
        const loopNode = [
          "class W {",
          "  a: i64",
          "  b: i64",
          "  next: W | null",
          "  constructor() {",
          "    this.a = 0",
          "    this.b = 0",
          "    this.next = null",
          "  }",
          "}",
          "class L {",
          "  next: L | null = null; prev: L | null = null",
          "  v: i32 = 0",
          "}",
          "export const main = (): i32 => {",
          "  let n = 0",
          "  for (let i = 0; i < 3; i = i + 1) {",
          "    const w = new W()",
          "    const l = new L()",
          "    n = n + (w.next === null ? 1 : 0) + l.v",
          "  }",
          "  return n",
          "};",
          "",
        ].join("\n")
        const layoutCases = [
          // Test 3: two i64 fields keep W 8-aligned, so a 4-wide link pads back to 24.
          {
            name: "test 3, no saving",
            file: "noSaving.ts",
            source: loopNode,
            args: [],
            want: [
              "noSaving.ts:1:7: layout: W: 3 no saving, 24 → 24 bytes",
              "noSaving.ts:11:7: layout: L: compact, 24 → 12 bytes",
              "explain-layout: 1 of 2 classes compact",
            ],
          },
          // Test 4: made once, outside any loop, in a function that does not reach itself.
          {
            name: "test 4, made once",
            file: "madeOnce.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "const l = new L()",
              "console.log(`${l.v}`)",
              "",
            ].join("\n"),
            args: [],
            want: [
              "madeOnce.ts:1:7: layout: L: 4 not made in a loop or recursion, 24 → 12 bytes",
              "explain-layout: 0 of 1 classes compact",
            ],
          },
          // Test 4 passes through recursion alone: `Chain`'s constructor makes a
          // `Chain`, so the `new L` in it runs once per level.
          {
            name: "test 4, recursion through a constructor",
            file: "recursive.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "class Chain {",
              "  head: L",
              "  constructor(n: i32) {",
              "    this.head = new L()",
              "    if (n > 0) {",
              "      const c = new Chain(n - 1)",
              "      this.head.next = c.head",
              "    }",
              "  }",
              "}",
              "export const main = (): i32 => {",
              "  return new Chain(3).head.v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "recursive.ts:1:7: layout: L: compact, 24 → 12 bytes",
              "recursive.ts:5:7: layout: Chain: 2 no link, 8 → 8 bytes",
              "explain-layout: 1 of 2 classes compact",
            ],
          },
          // Tests 2 and 5: `Holder` links to no class like itself; `P` is a declare
          // class, whose layout is the foreign side's, and the saving that passed
          // test 3 is `Holder`'s; `S` holds a Secret, whose wipe the narrowing
          // must not move.
          {
            name: "test 2 and both reasons of test 5",
            file: "forbidden.ts",
            source: [
              'import { Secret, secret, wipe } from "nish:secret"',
              "declare class P {",
              "  x: i32",
              "}",
              "class Holder {",
              "  p: P | null = null",
              "  n: i32 = 0",
              "}",
              "class S {",
              "  next: S | null",
              "  n: i32",
              "  readonly k: Secret<u8[]>",
              "  constructor() {",
              "    const bytes: u8[] = [1, 2]",
              "    this.k = secret(bytes)",
              "    this.next = null",
              "    this.n = 0",
              "  }",
              "  wipe(): void {",
              "    wipe(this.k)",
              "  }",
              "}",
              "export const main = (): i32 => {",
              "  let n = 0",
              "  for (let i = 0; i < 3; i = i + 1) {",
              "    const h = new Holder()",
              "    const s = new S()",
              "    s.wipe()",
              "    const p = new P()",
              "    h.p = p",
              "    n = n + p.x + h.n + s.n",
              "  }",
              "  return n",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "forbidden.ts:2:15: layout: P: 3 no saving that pays: Holder saves 16 → 8, not P itself, 4 → 4 bytes",
              "forbidden.ts:5:7: layout: Holder: 2 no link, 16 → 16 bytes",
              "forbidden.ts:9:7: layout: S: 5 forbidden: holds a Secret in k, 24 → 16 bytes",
              "std/secret.ts:18:14: layout: Secret<u8[]> (std): 3 no saving that pays: S saves 24 → 16, not Secret<u8[]> itself, 8 → 8 bytes",
              "explain-layout: 0 of 4 classes compact",
            ],
          },
          // Test 4 through a generic function: each instantiation is its own
          // function (`build<i32>`), and the call in its body names it as written.
          {
            name: "test 4, recursion through a generic function",
            file: "genericRecursion.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "const build = <T>(n: i32, x: T): L => {",
              "  const l = new L()",
              "  if (n > 0) {",
              "    l.next = build(n - 1, x)",
              "  }",
              "  return l",
              "};",
              "export const main = (): i32 => {",
              "  return build(3, 1).v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericRecursion.ts:1:7: layout: L: compact, 24 → 12 bytes",
              "explain-layout: 1 of 1 classes compact",
            ],
          },
          // Its pair: the same generic function with no call to itself makes one `L`
          // per call from a straight-line `main`, so test 4 still refuses it.
          {
            name: "test 4, a generic function that does not reach itself",
            file: "genericOnce.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "const build = <T>(n: i32, x: T): L => {",
              "  const l = new L()",
              "  l.v = n",
              "  return l",
              "};",
              "export const main = (): i32 => {",
              "  return build(3, 1).v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericOnce.ts:1:7: layout: L: 4 not made in a loop or recursion, 24 → 12 bytes",
              "explain-layout: 0 of 1 classes compact",
            ],
          },
          // The same through `this.m(...)` in a generic class's method: the method
          // is `Box<i32>.make`, the call `this.make`.
          {
            name: "test 4, recursion through a generic class's method",
            file: "genericMethod.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "class Box<T> {",
              "  v: T",
              "  constructor(v: T) {",
              "    this.v = v",
              "  }",
              "  make(n: i32): L {",
              "    const l = new L()",
              "    if (n > 0) {",
              "      l.next = this.make(n - 1)",
              "    }",
              "    return l",
              "  }",
              "}",
              "export const main = (): i32 => {",
              "  return new Box<i32>(1).make(3).v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericMethod.ts:1:7: layout: L: compact, 24 → 12 bytes",
              "genericMethod.ts:5:7: layout: Box<i32>: 2 no link, 4 → 4 bytes",
              "explain-layout: 1 of 2 classes compact",
            ],
          },
          // Its pair: a generic method that calls another method, not itself.
          {
            name: "test 4, a generic class's method that does not reach itself",
            file: "genericMethodOnce.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "class Box<T> {",
              "  v: T",
              "  constructor(v: T) {",
              "    this.v = v",
              "  }",
              "  make(n: i32): L {",
              "    const l = new L()",
              "    l.v = this.size(n)",
              "    return l",
              "  }",
              "  size(n: i32): i32 {",
              "    return n",
              "  }",
              "}",
              "export const main = (): i32 => {",
              "  return new Box<i32>(1).make(3).v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericMethodOnce.ts:1:7: layout: L: 4 not made in a loop or recursion, 24 → 12 bytes",
              "genericMethodOnce.ts:5:7: layout: Box<i32>: 2 no link, 4 → 4 bytes",
              "explain-layout: 0 of 2 classes compact",
            ],
          },
          // A generic class is reported once per instantiation, at its template's
          // declaration: `TNode<i32>` is bench/goose/tree.ts's TNode made generic,
          // its two `TNode<T> | null` fields links to itself, and `new TNode<i32>`
          // in the recursive `build` its made-site, so it passes tests 2 to 4 at
          // the same 24 → 12. The template's other instantiation, `TNode<i64>`, is
          // made by the same written `new TNode`, so test 4 counts it too: a site
          // names the template, not the type arguments. Test 5 then refuses both,
          // as `implements Compact` is refused on a generic class.
          {
            name: "a generic self-linking node built recursively",
            file: "genericTree.ts",
            source: [
              "class TNode<T> {",
              "  left: TNode<T> | null",
              "  right: TNode<T> | null",
              "  v: T",
              "  constructor(left: TNode<T> | null, right: TNode<T> | null, v: T) {",
              "    this.left = left",
              "    this.right = right",
              "    this.v = v",
              "  }",
              "}",
              "const build = (d: i32): TNode<i32> | null => {",
              "  if (d === 0) {",
              "    return null",
              "  }",
              "  return new TNode<i32>(build(d - 1), build(d - 1), d)",
              "};",
              "const check = (t: TNode<i32> | null): i32 => {",
              "  if (t === null) {",
              "    return 0",
              "  }",
              "  return 1 + check(t.left) + check(t.right)",
              "};",
              "export const main = (): i32 => {",
              "  const wide = new TNode<i64>(null, null, 7)",
              "  return check(build(6)) + (wide.left === null ? 0 : 1)",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericTree.ts:1:7: layout: TNode<i32>: 5 forbidden: a generic class, 24 → 12 bytes",
              "genericTree.ts:1:7: layout: TNode<i64>: 5 forbidden: a generic class, 24 → 16 bytes",
              "explain-layout: 0 of 2 classes compact",
            ],
          },
          // A generic node made once, outside any loop or recursion, links to
          // itself and saves bytes, and stays refused by test 4.
          {
            name: "test 4, a generic node made once",
            file: "genericLinkOnce.ts",
            source: [
              "class Link<T> {",
              "  next: Link<T> | null = null; prev: Link<T> | null = null",
              "  v: T",
              "  constructor(v: T) {",
              "    this.v = v",
              "  }",
              "}",
              "export const main = (): i32 => {",
              "  const l = new Link<i32>(3)",
              "  return l.v",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericLinkOnce.ts:1:7: layout: Link<i32>: 4 not made in a loop or recursion, 24 → 12 bytes",
              "explain-layout: 0 of 1 classes compact",
            ],
          },
          // A plain class holding an instantiation is that instantiation's holder
          // (test 3): `Cell<i32>` links nothing to itself, `Grid`'s two
          // `Cell<i32> | null` fields are its links, and `Grid` is what narrowing
          // them would save on, which test 3 does not count.
          {
            name: "test 3, a plain class holds a generic instantiation",
            file: "genericHeld.ts",
            source: [
              "class Cell<T> {",
              "  v: T",
              "  constructor(v: T) {",
              "    this.v = v",
              "  }",
              "}",
              "class Grid {",
              "  a: Cell<i32> | null = null",
              "  b: Cell<i32> | null = null",
              "}",
              "export const main = (): i32 => {",
              "  let n = 0",
              "  for (let i = 0; i < 3; i = i + 1) {",
              "    const g = new Grid()",
              "    g.a = new Cell<i32>(i)",
              "    n = n + (g.a === null ? 0 : 1)",
              "  }",
              "  return n",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "genericHeld.ts:1:7: layout: Cell<i32>: 3 no saving that pays: Grid saves 16 → 8, not Cell<i32> itself, 4 → 4 bytes",
              "genericHeld.ts:7:7: layout: Grid: 2 no link, 16 → 16 bytes",
              "explain-layout: 0 of 2 classes compact",
            ],
          },
          // A parameter named like its function shadows it: `walk(n)` calls the
          // value passed in, which is no edge, so `walk` does not reach itself.
          {
            name: "test 4, a parameter shadows the function's name",
            file: "shadowed.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "const walk = (walk: (n: i32) => i32, n: i32): i32 => {",
              "  const l = new L()",
              "  return walk(n) + l.v",
              "};",
              "export const main = (): i32 => {",
              "  return walk((n: i32): i32 => n, 3)",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "shadowed.ts:1:7: layout: L: 4 not made in a loop or recursion, 24 → 12 bytes",
              "explain-layout: 0 of 1 classes compact",
            ],
          },
          // So does a local: `walk(n)` calls the `const walk` reference to `same`.
          {
            name: "test 4, a local shadows the function's name",
            file: "shadowedLocal.ts",
            source: [
              "class L {",
              "  next: L | null = null; prev: L | null = null",
              "  v: i32 = 0",
              "}",
              "const same = (m: i32): i32 => {",
              "  return m",
              "};",
              "const walk = (n: i32): i32 => {",
              "  const l = new L()",
              "  const walk = same",
              "  return walk(n) + l.v",
              "};",
              "export const main = (): i32 => {",
              "  return walk(3)",
              "};",
              "",
            ].join("\n"),
            args: [],
            want: [
              "shadowedLocal.ts:1:7: layout: L: 4 not made in a loop or recursion, 24 → 12 bytes",
              "explain-layout: 0 of 1 classes compact",
            ],
          },
        ]
        // Test 1: every build but a closed native link (`src/checker/visibility.ts`) refuses
        // every class. `--emit-dts` is refused on its own: a native compile still
        // writes the `.d.ts`, though the loader beside it is for a wasm build. The
        // wasm32 case writes IR only, as a wasm link needs a WASI sysroot; its
        // reason is asked before the missing `--link`.
        for (const [reason, args] of [
          ["wasm32", ["--target", "wasm32-wasi"]],
          ["no --link, so a host may link the IR", []],
          ["--emit-header", ["--emit-header", "@/lib.h"]],
          ["--emit-napi", ["--emit-napi", "@/napi.c"]],
          ["--emit-napi-async", ["--threads", "--emit-napi-async", "@/napi-async.c"]],
          ["--emit-dts", ["--emit-dts", "@/lib.d.ts"]],
        ]) {
          layoutCases.push({
            name: `test 1, ${reason}`,
            file: "notNative.ts",
            source: loopNode,
            args,
            outputs: args.filter((arg) => arg.includes("@")),
            noLink: true,
            want: [
              `notNative.ts:1:7: layout: W: 1 native: ${reason}, 24 → 24 bytes`,
              // On wasm32, L's pointer field is 4 bytes, so its current layout is
              // already the compact 8; natively the 8-byte pointer pads it to 16.
              `notNative.ts:11:7: layout: L: 1 native: ${reason}, ${reason === "wasm32" ? "12 → 12" : "24 → 12"} bytes`,
              "explain-layout: 0 of 2 classes compact",
            ],
          })
        }
        // A `declare function` puts a C library in the link, which may be handed a
        // class, so even a linked build is not closed. `labs` is libc's, so the
        // link finds it.
        layoutCases.push({
          name: "test 1, a declare function under --link",
          file: "declared.ts",
          source: ["declare function labs(n: i64): i64", loopNode].join("\n"),
          args: [],
          want: [
            "declared.ts:2:7: layout: W: 1 native: a declare function, so a C library is in the link, 24 → 24 bytes",
            "declared.ts:12:7: layout: L: 1 native: a declare function, so a C library is in the link, 24 → 12 bytes",
            "explain-layout: 0 of 2 classes compact",
          ],
        })
        // `--emit-ts` writes TypeScript and no IR, so it is not native either. Its
        // program holds no `i64`, which TypeScript would round.
        layoutCases.push({
          name: "test 1, --emit-ts",
          file: "emitTs.ts",
          source: [
            "class L {",
            "  next: L | null = null; prev: L | null = null",
            "  v: i32 = 0",
            "}",
            "export const main = (): i32 => {",
            "  let n = 0",
            "  for (let i = 0; i < 3; i = i + 1) {",
            "    n = n + new L().v",
            "  }",
            "  return n",
            "};",
            "",
          ].join("\n"),
          args: ["--emit-ts", "@/ts"],
          outputs: ["@/ts"],
          noIr: true,
          noLink: true,
          want: [
            "emitTs.ts:1:7: layout: L: 1 native: --emit-ts, 24 → 12 bytes",
            "explain-layout: 0 of 1 classes compact",
          ],
        })
        // Test 3 counts only `R`'s own saving (§3.1): narrowing `H`'s link to `R`
        // would take 8 off its 40 bytes, and the refusal names that saving.
        layoutCases.push({
          name: "test 3, only a holder saves",
          file: "holderOnly.ts",
          source: [
            "class R {",
            "  v: i32 = 0",
            "}",
            "class H {",
            "  a: i64 = 0",
            "  b: i64 = 0",
            "  c: i64 = 0",
            "  x: i32 = 0",
            "  r: R | null = null",
            "}",
            "export const main = (): i32 => {",
            "  let n = 0",
            "  for (let i = 0; i < 3; i = i + 1) {",
            "    const h = new H()",
            "    h.r = new R()",
            "    n = n + h.x",
            "  }",
            "  return n",
            "};",
            "",
          ].join("\n"),
          args: [],
          want: [
            "holderOnly.ts:1:7: layout: R: 3 no saving that pays: H saves 40 → 32, not R itself, 4 → 4 bytes",
            "holderOnly.ts:4:7: layout: H: 2 no link, 40 → 40 bytes",
            "explain-layout: 0 of 2 classes compact",
          ],
        })
        // `R`'s own saving under a quarter: seven `i32`s and a link are 40 bytes,
        // 32 with the link narrowed, a fifth off.
        layoutCases.push({
          name: "test 3, a saving under a quarter",
          file: "underQuarter.ts",
          source: [
            "class R {",
            "  a: i32 = 0",
            "  b: i32 = 0",
            "  c: i32 = 0",
            "  d: i32 = 0",
            "  e: i32 = 0",
            "  f: i32 = 0",
            "  g: i32 = 0",
            "  next: R | null = null",
            "}",
            "export const main = (): i32 => {",
            "  let head: R | null = null",
            "  for (let i = 0; i < 3; i = i + 1) {",
            "    const r = new R()",
            "    r.next = head",
            "    head = r",
            "  }",
            "  return head === null ? 1 : head.a",
            "};",
            "",
          ].join("\n"),
          args: [],
          want: [
            "underQuarter.ts:1:7: layout: R: 3 no saving that pays: R saves 40 → 32, under a quarter, 40 → 40 bytes",
            "explain-layout: 0 of 1 classes compact",
          ],
        })
        // Test 5: `implements Wide` refuses a class every other test picks.
        layoutCases.push({
          name: "test 5, implements Wide",
          file: "wide.ts",
          source: [
            'import { Wide } from "nish:compact"',
            "class L implements Wide {",
            "  next: L | null = null; prev: L | null = null",
            "  v: i32 = 0",
            "}",
            "export const main = (): i32 => {",
            "  let n = 0",
            "  for (let i = 0; i < 3; i = i + 1) {",
            "    n = n + new L().v",
            "  }",
            "  return n",
            "};",
            "",
          ].join("\n"),
          args: [],
          want: [
            "wide.ts:2:7: layout: L: 5 forbidden: implements Wide, 24 → 12 bytes",
            "explain-layout: 0 of 1 classes compact",
          ],
        })
        // `--compact off` refuses every class before test 1 asks.
        layoutCases.push({
          name: "--compact off",
          file: "compactOff.ts",
          source: loopNode,
          args: ["--compact", "off"],
          want: [
            "compactOff.ts:1:7: layout: W: off: --compact off, 24 → 24 bytes",
            "compactOff.ts:11:7: layout: L: off: --compact off, 24 → 12 bytes",
            "explain-layout: 0 of 2 classes compact",
          ],
        })
        // Every file under `out` (one file, or a directory's tree), named and in
        // order, so two outputs compare as one string.
        const layoutTree = (out) => {
          if (!fs.existsSync(out)) {
            return null
          }
          if (!fs.statSync(out).isDirectory()) {
            return fs.readFileSync(out, "utf8")
          }
          return fs
            .readdirSync(out, { recursive: true })
            .map(String)
            .sort()
            .map((name) => {
              const full = path.join(out, name)
              return fs.statSync(full).isDirectory()
                ? `${name}/`
                : `${name}\n${fs.readFileSync(full, "utf8")}`
            })
            .join("\n")
        }
        // Each case is built twice, with and without the flag, and its IR compared:
        // the report changes no byte of it in any test-1 mode. A case's `outputs`
        // are the files its own flags write (the header, the N-API shim, the
        // typings, the `--emit-ts` tree), written with `@` for the directory each
        // build writes into, so both share every file name, and they are compared
        // too. `--emit-ts` writes no IR (it
        // refuses `-o`), so its TypeScript is what the report could have moved.
        for (const c of layoutCases) {
          const file = path.join(layoutDir, c.file)
          fs.writeFileSync(file, c.source)
          const base = path.basename(c.file, ".ts")
          const outputs = c.outputs ?? []
          const placed = (arg, variant) =>
            arg.includes("@") ? path.join(layoutDir, arg.replace("@", variant)) : arg
          const build = (variant, extra) =>
            spawnNish(
              [
                file,
                ...(c.noIr ? [] : ["-o", path.join(layoutDir, variant, `${base}.ll`)]),
                ...(c.noLink ? [] : ["--link", path.join(layoutDir, base)]),
                ...c.args.map((arg) => placed(arg, variant)),
                ...extra,
              ],
              { cwd: root, encoding: "utf8" }
            )
          for (const variant of ["plain", "explained"]) {
            fs.rmSync(path.join(layoutDir, variant), { recursive: true, force: true })
            fs.mkdirSync(path.join(layoutDir, variant))
          }
          const r = build("explained", ["--explain-layout"])
          check(
            `explain layout: ${c.name}`,
            r.status === 0 && layoutOf(r.stderr) === c.want.join("\n"),
            `--- expected\n${c.want.join("\n")}\n--- actual\n${layoutOf(r.stderr)}\n${shown(r)}`
          )
          const plain = build("plain", [])
          if (!c.noIr) {
            check(
              `explain layout: --explain-layout changes no byte of the IR, ${c.name}`,
              plain.status === 0 &&
                r.status === 0 &&
                fs.readFileSync(path.join(layoutDir, "plain", `${base}.ll`), "utf8") ===
                  fs.readFileSync(path.join(layoutDir, "explained", `${base}.ll`), "utf8"),
              `${shown(plain)}\n${shown(r)}`
            )
          }
          for (const out of outputs) {
            const without = layoutTree(placed(out, "plain"))
            const withFlag = layoutTree(placed(out, "explained"))
            check(
              `explain layout: --explain-layout changes no byte of ${out.replace("@/", "")}, ${c.name}`,
              plain.status === 0 &&
                r.status === 0 &&
                without !== null &&
                without.length > 0 &&
                without === withFlag,
              `${shown(plain)}\n${shown(r)}\n--- without\n${without}\n--- with\n${withFlag}`
            )
          }
        }
        // `--compact off` and `implements Wide` change the IR the way the report
        // says: `L` is the one class the rule picks in `loopNode`, so the default
        // build differs from `--compact off`, marking `L` `Wide` gives the
        // `--compact off` IR, and a program whose classes the rule refuses (`W`
        // alone) is the same IR either way. Each build is `main.ts` in its own
        // directory, so no file name differs between the IR it writes.
        const wideNode = [
          'import { Wide } from "nish:compact"',
          loopNode.replace("class L {", "class L implements Wide {"),
        ].join("\n")
        const noPick =
          loopNode.slice(0, loopNode.indexOf("class L {")) +
          [
            "export const main = (): i32 => {",
            "  const w = new W()",
            "  return w.next === null ? 0 : 1",
            "};",
            "",
          ].join("\n")
        const compactIr = (variant, source, args) => {
          const dir = path.join(layoutDir, "flag", variant)
          fs.rmSync(dir, { recursive: true, force: true })
          fs.mkdirSync(dir, { recursive: true })
          const main = path.join(dir, "main.ts")
          fs.writeFileSync(main, source)
          const r = spawnNish(
            [main, "-o", path.join(dir, "main.ll"), "--link", path.join(dir, "main"), ...args],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const ir =
            r.status === 0 ? fs.readFileSync(path.join(dir, "main.ll"), "utf8").replaceAll(dir, "@") : null
          return { r, ir }
        }
        const onIr = compactIr("on", loopNode, [])
        const offIr = compactIr("off", loopNode, ["--compact", "off"])
        const wideIr = compactIr("wide", wideNode, [])
        // The narrowed `L` is three `i32`s, 12 bytes; under `--compact off` its
        // two links are full pointers again. `W` is wide in both.
        check(
          "explain layout: the default build narrows loopNode's L, and --compact off does not",
          onIr.ir !== null &&
            offIr.ir !== null &&
            onIr.ir.includes("%struct.L = type { i32, i32, i32 }") &&
            offIr.ir.includes("%struct.L = type { %struct.L*, %struct.L*, i32 }") &&
            onIr.ir.includes("%struct.W = type { i64, i64, %struct.W* }") &&
            offIr.ir.includes("%struct.W = type { i64, i64, %struct.W* }"),
          `${shown(onIr.r)}\n${shown(offIr.r)}`
        )
        check(
          "explain layout: implements Wide on L gives the --compact off IR",
          wideIr.ir !== null && offIr.ir !== null && wideIr.ir === offIr.ir,
          `${shown(wideIr.r)}\n${shown(offIr.r)}`
        )
        const markedNode = [
          'import { Compact } from "nish:compact"',
          loopNode.replace("class L {", "class L implements Compact {"),
        ].join("\n")
        const markedOffIr = compactIr("marked-off", markedNode, ["--compact", "off"])
        check(
          "explain layout: --compact off gives an implements Compact class the unmarked --compact off IR",
          markedOffIr.ir !== null && offIr.ir !== null && markedOffIr.ir === offIr.ir,
          `${shown(markedOffIr.r)}\n${shown(offIr.r)}`
        )
        const noPickOn = compactIr("nopick-on", noPick, [])
        const noPickOff = compactIr("nopick-off", noPick, ["--compact", "off"])
        check(
          "explain layout: --compact off changes no byte of a program the rule picks nothing in",
          noPickOn.ir !== null && noPickOn.ir === noPickOff.ir,
          `${shown(noPickOn.r)}\n${shown(noPickOff.r)}`
        )
        // The usage errors are `--explain-memory`'s: no checked program under
        // `--emit-ast`, no IR under `--fix`, and diagnostics only under `--json`.
        const refusedSource = path.join(layoutDir, "refused.ts")
        fs.writeFileSync(refusedSource, loopNode)
        for (const [flag, refusal] of [
          [
            "--emit-ast",
            "`--explain-layout` reports on a checked program, and --emit-ast stops before the check",
          ],
          ["--fix", "`--explain-layout` cannot be used with --fix"],
          ["--json", "`--explain-layout` prints a report for people, and --json keeps stderr to diagnostics"],
        ]) {
          const refused = spawnNish([refusedSource, flag, "--explain-layout"], {
            cwd: root,
            encoding: "utf8",
          })
          check(
            `explain layout: --explain-layout with ${flag} is a usage error, exit 2`,
            refused.status === 2 && refused.stdout === "" && refused.stderr.includes(refusal),
            shown(refused)
          )
        }
        // `nish run` refuses the same three, before it builds anything: it takes
        // neither `--emit-ast` nor `--fix` at all.
        for (const [flag, refusal] of [
          ["--emit-ast", "`--emit-ast` cannot be used with `nish run`"],
          ["--fix", "`--fix` cannot be used with `nish run`"],
          ["--json", "`--explain-layout` prints a report for people, and --json keeps stderr to diagnostics"],
        ]) {
          const refused = spawnNish(["run", flag, "--explain-layout", refusedSource], {
            cwd: root,
            encoding: "utf8",
          })
          check(
            `explain layout: \`nish run --explain-layout\` with ${flag} is a usage error, exit 2`,
            refused.status === 2 && refused.stdout === "" && refused.stderr.includes(refusal),
            shown(refused)
          )
        }
        check(
          "explain layout: a refused `--fix` left the source as it was",
          fs.readFileSync(refusedSource, "utf8") === loopNode,
          "the source changed"
        )
        // `nish run` takes it: the report, then the program.
        const layoutRun = spawnNish(["run", "--explain-layout", "bench/goose/tree.ts"], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          "explain layout: `nish run --explain-layout` prints the report and runs the program",
          layoutRun.status === 0 &&
            layoutRun.stdout === "2097151\n8377899684\n" &&
            layoutOf(layoutRun.stderr) === benchWant["bench/goose/tree.ts"].join("\n"),
          shown(layoutRun)
        )
        // `nish run --compact off` builds the same program wide: the output is the
        // same and the report refuses its one class before test 1.
        const offRun = spawnNish(["run", "--compact", "off", "--explain-layout", "bench/goose/tree.ts"], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          "explain layout: `nish run --compact off` runs the program with no class compact",
          offRun.status === 0 &&
            offRun.stdout === "2097151\n8377899684\n" &&
            offRun.stderr.includes(": off: --compact off, ") &&
            offRun.stderr.includes("explain-layout: 0 of 1 classes compact"),
          shown(offRun)
        )
        // `--compact` takes `on` or `off` and nothing else, under `nish run` too,
        // and a missing word is the same usage error.
        for (const args of [
          [refusedSource, "--compact", "wide"],
          [refusedSource, "--compact"],
          ["run", "--compact", "maybe", refusedSource],
        ]) {
          const refused = spawnNish(args, { cwd: root, encoding: "utf8" })
          check(
            `explain layout: \`${args.filter((a) => a !== refusedSource).join(" ")}\` is a usage error, exit 2`,
            refused.status === 2 &&
              refused.stdout === "" &&
              refused.stderr.includes("compile: --compact needs on or off"),
            shown(refused)
          )
        }
        // The capability line stays the last thing on stderr (WP35): the report is
        // printed ahead of it.
        const layoutCaps = spawnNish(["run", "--capabilities", "--explain-layout", "bench/goose/tree.ts"], {
          cwd: root,
          encoding: "utf8",
        })
        const layoutCapsLines = layoutCaps.stderr.trimEnd().split("\n")
        check(
          "explain layout: under `nish run --capabilities` the capability line still comes last",
          layoutCaps.status === 0 &&
            layoutCaps.stderr.includes("explain-layout: 1 of 1 classes compact") &&
            layoutCapsLines[layoutCapsLines.length - 1].startsWith("capabilities: "),
          shown(layoutCaps)
        )
      } finally {
        fs.rmSync(layoutDir, { recursive: true, force: true })
      }
    }

    // ---- WP66 S7: a package's `nish.link` is part of the run cache key ------------------
    // `tests/link/pkg_link_*` prove the link and its refusals under `--link`. What they
    // cannot say is that `nish run` rebuilds when only a linked C source changes: the IR
    // is the same, so the key has to carry the source's bytes.
    if (!only || "package-link".includes(only) || "pkg_link".includes(only)) {
      if (!HAS_CLANG) {
        skip("package-link: clang not on PATH, so no package can be linked")
      } else {
        const pkgDir = path.join(buildDir, "package-link")
        fs.rmSync(pkgDir, { recursive: true, force: true })
        fs.cpSync(path.join(root, "tests", "link", "pkg_link_own"), path.join(pkgDir, "app"), {
          recursive: true,
        })
        const pkgRun = () =>
          spawnNish(["run", "main.ts"], {
            cwd: path.join(pkgDir, "app"),
            encoding: "utf8",
            env: { ...process.env, XDG_CACHE_HOME: path.join(pkgDir, "cache") },
          })
        const before = pkgRun()
        fs.writeFileSync(
          path.join(pkgDir, "app", "c", "add.c"),
          "int pkg_link_add(int a, int b) { return a * 100 + b; }\n"
        )
        const after = pkgRun()
        check(
          "package-link: `nish run` links the package's own source and library, and a change to the source alone links again",
          before.status === 0 &&
            before.stdout === "5\ntrue\n" &&
            after.status === 0 &&
            after.stdout === "203\ntrue\n",
          before.stdout + before.stderr + after.stdout + after.stderr
        )

        // A C++ source keys it as a C one does, by its own bytes and by the headers
        // clang++ says it reads: `<stdexcept>` is one only a C++ compile finds.
        const cppApp = path.join(pkgDir, "cpp")
        fs.cpSync(path.join(root, "tests", "link", "pkg_link_cpp"), cppApp, { recursive: true })
        const cppRun = () =>
          spawnNish(["run", "main.ts"], {
            cwd: cppApp,
            encoding: "utf8",
            env: { ...process.env, XDG_CACHE_HOME: path.join(pkgDir, "cache") },
          })
        const cppBefore = cppRun()
        const half = path.join(cppApp, "c", "half.cpp")
        fs.writeFileSync(half, fs.readFileSync(half, "utf8").replace("return -1", "return CAUGHT"))
        fs.appendFileSync(path.join(cppApp, "c", "caught.hpp"), "#define CAUGHT -2\n")
        fs.writeFileSync(half, `#include "caught.hpp"\n${fs.readFileSync(half, "utf8")}`)
        const cppSource = cppRun()
        fs.writeFileSync(path.join(cppApp, "c", "caught.hpp"), "#define CAUGHT -3\n")
        const cppHeader = cppRun()
        check(
          "package-link: `nish run` links again after a change to a C++ source, and to a header it alone includes",
          cppBefore.stdout === "4\n-1\n12\n15\n" &&
            cppSource.stdout === "4\n-2\n12\n15\n" &&
            cppHeader.stdout === "4\n-3\n12\n15\n",
          [cppBefore, cppSource, cppHeader].map((r) => r.stdout + r.stderr).join("")
        )
        // And an unchanged one is a hit: a source `--link-depends` refused would be
        // linked again each time, right and never cached.
        const cppCached = () =>
          fs
            .readdirSync(path.join(pkgDir, "cache"), { recursive: true })
            .map((f) => path.join(pkgDir, "cache", String(f)))
            .filter((f) => fs.statSync(f).isFile() && fs.readFileSync(f).includes("caught.hpp"))
            .map((f) => `${f} ${fs.statSync(f).mtimeMs}`)
            .join("\n")
        const cppFirst = cppCached()
        const cppAgain = cppRun()
        check(
          "package-link: `nish run` keeps a program with a C++ source, and does not link it again unchanged",
          cppFirst !== "" && cppAgain.stdout === cppHeader.stdout && cppCached() === cppFirst,
          `${cppAgain.stdout}${cppAgain.stderr}\n--- before\n${cppFirst}\n--- after\n${cppCached()}`
        )
        // An exception is caught in every profile, because the tables that find its
        // handler survive each one's flags.
        for (const profile of ["speed", "size"]) {
          const exe = path.join(pkgDir, `cpp-${profile}`)
          const linked = spawnNish(
            [
              "main.ts",
              "-o",
              path.join(pkgDir, `cpp-${profile}-ir`) + path.sep,
              "--link",
              exe,
              "--profile",
              profile,
            ],
            { cwd: path.join(root, "tests", "link", "pkg_link_cpp"), encoding: "utf8" }
          )
          const ran = spawnSync(exe, [], { encoding: "utf8" })
          check(
            `package-link: a C++ source catches what it throws under --profile ${profile}`,
            linked.status === 0 && ran.stdout === "4\n-1\n12\n15\n",
            linked.stderr + ran.stdout + ran.stderr
          )
        }

        // A header the source includes keys the cache too: an edit to `add.h` alone
        // leaves the IR and `add.c` as they were, and must still link again.
        fs.writeFileSync(path.join(pkgDir, "app", "c", "add.h"), "#define PKG_LINK_SCALE 1\n")
        fs.writeFileSync(
          path.join(pkgDir, "app", "c", "add.c"),
          '#include "add.h"\nint pkg_link_add(int a, int b) { return a * PKG_LINK_SCALE + b; }\n'
        )
        const headerBefore = pkgRun()
        fs.writeFileSync(path.join(pkgDir, "app", "c", "add.h"), "#define PKG_LINK_SCALE 10\n")
        const headerAfter = pkgRun()
        check(
          "package-link: a change to a header the linked source includes, and nothing else, links again",
          headerBefore.status === 0 &&
            headerBefore.stdout === "5\ntrue\n" &&
            headerAfter.status === 0 &&
            headerAfter.stdout === "23\ntrue\n",
          headerBefore.stdout + headerBefore.stderr + headerAfter.stdout + headerAfter.stderr
        )

        // Whatever else the compile reads keys it too, by the depfile the compile's own
        // flags give (`build.sh --link-depends`), not by file name: an edit to a
        // `.inc` file alone, then to a `.c` file the source includes alone, links again.
        fs.writeFileSync(path.join(pkgDir, "app", "c", "table.inc"), "#define PKG_LINK_TABLE 1\n")
        fs.writeFileSync(
          path.join(pkgDir, "app", "c", "other.c"),
          "static int pkg_link_bias(void) { return 0; }\n"
        )
        fs.writeFileSync(
          path.join(pkgDir, "app", "c", "add.c"),
          '#include "table.inc"\n#include "other.c"\nint pkg_link_add(int a, int b) { return a * PKG_LINK_TABLE + b + pkg_link_bias(); }\n'
        )
        const incBefore = pkgRun()
        fs.writeFileSync(path.join(pkgDir, "app", "c", "table.inc"), "#define PKG_LINK_TABLE 100\n")
        const incAfter = pkgRun()
        fs.writeFileSync(
          path.join(pkgDir, "app", "c", "other.c"),
          "static int pkg_link_bias(void) { return 1000; }\n"
        )
        const otherAfter = pkgRun()
        check(
          "package-link: a change to a `.inc` file, or a `.c` file, the linked source includes, and nothing else, links again",
          incBefore.status === 0 &&
            incBefore.stdout === "5\ntrue\n" &&
            incAfter.status === 0 &&
            incAfter.stdout === "203\ntrue\n" &&
            otherAfter.status === 0 &&
            otherAfter.stdout === "1203\ntrue\n",
          incBefore.stdout +
            incBefore.stderr +
            incAfter.stdout +
            incAfter.stderr +
            otherAfter.stdout +
            otherAfter.stderr
        )

        // The depfile escapes some characters of a path (`\#`, `$$`, a blank), and
        // `makeRulePaths` undoes them: a package under a directory whose name holds
        // `#`, `$` and a blank keys its header, so a second run with nothing changed
        // is a hit (no file in its cache is rewritten; a list it could not read
        // would link on every run) and an edit to that header alone links again.
        // Under a directory whose name holds a backslash, which clang lists as `/`,
        // the listed header cannot be read, so the run links afresh and the same
        // edit still takes effect.
        const oddCase = (dirName, wantHit) => {
          const app = path.join(pkgDir, dirName, "app")
          const cache = path.join(pkgDir, `${dirName.replace(/[^a-z]/g, "")}-cache`)
          fs.cpSync(path.join(root, "tests", "link", "pkg_link_own"), app, { recursive: true })
          fs.writeFileSync(path.join(app, "c", "add.h"), "#define PKG_LINK_SCALE 1\n")
          fs.writeFileSync(
            path.join(app, "c", "add.c"),
            '#include "add.h"\nint pkg_link_add(int a, int b) { return a * PKG_LINK_SCALE + b; }\n'
          )
          const run = () =>
            spawnNish(["run", "main.ts"], {
              cwd: app,
              encoding: "utf8",
              env: { ...process.env, XDG_CACHE_HOME: cache },
            })
          const cacheFiles = () =>
            fs
              .readdirSync(cache, { recursive: true })
              .map((f) => path.join(cache, String(f)))
              .filter((f) => fs.statSync(f).isFile())
              .map((f) => `${f} ${fs.statSync(f).mtimeMs}`)
              .sort()
              .join("\n")
          const first = run()
          const filesFirst = cacheFiles()
          const again = run()
          const filesAgain = cacheFiles()
          fs.writeFileSync(path.join(app, "c", "add.h"), "#define PKG_LINK_SCALE 10\n")
          const edited = run()
          const ok =
            first.status === 0 &&
            first.stdout === "5\ntrue\n" &&
            again.status === 0 &&
            again.stdout === "5\ntrue\n" &&
            filesFirst.length > 0 &&
            (filesAgain === filesFirst) === wantHit &&
            edited.status === 0 &&
            edited.stdout === "23\ntrue\n"
          return {
            ok,
            shown: `${first.stdout}${first.stderr}${again.stdout}${again.stderr}${edited.stdout}${edited.stderr}\n--- cache after the first run\n${filesFirst}\n--- after the second\n${filesAgain}`,
          }
        }
        const oddEscaped = oddCase("odd#$ dir", true)
        check(
          "package-link: under a directory named with `#`, `$` and a blank, an unchanged run is a hit and a change to the included header alone links again",
          oddEscaped.ok,
          oddEscaped.shown
        )
        const slashed = oddCase("back\\slash", false)
        check(
          "package-link: under a directory named with a backslash, which clang lists as `/`, every run links afresh, so a change to the included header takes effect",
          slashed.ok,
          slashed.shown
        )

        // `libraries` reaches the linker: the symbol lives only in a shared library
        // this check builds with clang, found by `-l<name>` on LIBRARY_PATH and at
        // run time on LD_LIBRARY_PATH. Without the entry the same program does not
        // link, so `-lm` from build.sh proves nothing here. The `.so` and its search
        // variables are Linux's, so elsewhere the check is skipped.
        if (process.platform !== "linux") {
          skip("package-link: the shared-library check builds an ELF `.so`, so it runs on Linux only")
        } else {
          const libDir = path.join(pkgDir, "lib")
          fs.mkdirSync(libDir, { recursive: true })
          fs.writeFileSync(path.join(libDir, "triple.c"), "int pkg_link_triple(int x) { return x * 3; }\n")
          const shared = spawnSync(
            "clang",
            [
              "-shared",
              "-fPIC",
              "-o",
              path.join(libDir, "libnishpkglinktriple.so"),
              path.join(libDir, "triple.c"),
            ],
            { encoding: "utf8" }
          )
          const libApp = path.join(pkgDir, "libapp")
          fs.mkdirSync(libApp, { recursive: true })
          fs.writeFileSync(
            path.join(libApp, "lib.ts"),
            "declare function pkg_link_triple(x: i32): i32\n\nexport const triple = (x: i32): i32 => {\n  return pkg_link_triple(x)\n};\n"
          )
          fs.writeFileSync(
            path.join(libApp, "main.ts"),
            'import { triple } from "./lib"\n\nexport const main = (): i32 => {\n  console.log(triple(14))\n  return 0\n}\n'
          )
          const libRun = (libraries) => {
            fs.writeFileSync(
              path.join(libApp, "package.json"),
              JSON.stringify({ name: "pkg-link-libapp", private: true, nish: { link: { libraries } } })
            )
            return spawnNish(["run", "main.ts"], {
              cwd: libApp,
              encoding: "utf8",
              env: {
                ...process.env,
                XDG_CACHE_HOME: path.join(pkgDir, "cache"),
                LIBRARY_PATH: libDir,
                LD_LIBRARY_PATH: libDir,
              },
            })
          }
          const unnamed = libRun([])
          const named = libRun(["nishpkglinktriple"])
          check(
            "package-link: a library named in `libraries` is passed to the linker, and without it the link fails on the unresolved symbol",
            shared.status === 0 &&
              unnamed.status !== 0 &&
              unnamed.stdout === "" &&
              /undefined (symbol|reference)/.test(unnamed.stderr) &&
              unnamed.stderr.includes("pkg_link_triple") &&
              named.status === 0 &&
              named.stdout === "42\n",
            shared.stderr + unnamed.stdout + unnamed.stderr + named.stdout + named.stderr
          )
        }

        // A granted source that is a symbolic link out of its package is refused by
        // its real path, though the path as written is inside the package.
        const depDir = path.join(pkgDir, "dep")
        fs.cpSync(path.join(root, "tests", "link", "pkg_link_dep_granted"), depDir, { recursive: true })
        const outside = path.join(pkgDir, "outside.c")
        fs.writeFileSync(outside, "int pkg_link_mul(int a, int b) { return a - b; }\n")
        const linked = path.join(depDir, "node_modules", "pkg_mul", "c", "mul.c")
        fs.rmSync(linked)
        fs.symlinkSync(outside, linked)
        const escaped = spawnNish(["run", "main.ts"], {
          cwd: depDir,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: path.join(pkgDir, "cache") },
        })
        check(
          "package-link: a granted source that is a symbolic link out of its package is refused, and nothing runs",
          escaped.status === 1 &&
            escaped.stdout === "" &&
            escaped.stderr.includes("`c/mul.c` is no file inside the package"),
          escaped.stdout + escaped.stderr
        )
        // Nor may the name say C and the file it reaches be compiled as C++.
        fs.rmSync(linked)
        fs.writeFileSync(
          path.join(path.dirname(linked), "real.cpp"),
          'extern "C" int pkg_link_mul(int a, int b) { return a * b; }\n'
        )
        fs.symlinkSync("real.cpp", linked)
        const renamed = spawnNish(["run", "main.ts"], {
          cwd: depDir,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: path.join(pkgDir, "cache") },
        })
        check(
          "package-link: a granted `.c` source that is a symbolic link to a `.cpp` file is refused, and nothing runs",
          renamed.status === 1 &&
            renamed.stdout === "" &&
            renamed.stderr.includes("`c/mul.c` is no file inside the package"),
          renamed.stdout + renamed.stderr
        )

        // ---- WP99 S11: the other keys of `nish.link` --------------------------------
        // One program that needs every key a native link takes: an archive, an object,
        // a source with a define and a header directory, a library found in a
        // `libraryDirs` directory, and one whose flags `pkg-config` prints. The
        // `pkg-config` is a script on PATH that prints a file, so an answer is exactly
        // what a check wrote. Each input is then changed alone: the IR is the same, so
        // a run that answered the old number would be a key that misses that input.
        const keysDir = path.join(pkgDir, "keys")
        const keysBin = path.join(pkgDir, "keys-bin")
        const keysCache = path.join(pkgDir, "keys-cache")
        const pcAnswer = path.join(pkgDir, "pc-answer")
        const pcAsked = path.join(pkgDir, "pc-asked")
        for (const dir of ["src", "inc", "built", "libs"]) {
          fs.mkdirSync(path.join(keysDir, dir), { recursive: true })
        }
        fs.mkdirSync(keysBin, { recursive: true })
        fs.writeFileSync(
          path.join(keysBin, "pkg-config"),
          `#!/bin/sh\necho "$*" >> "$PC_ASKED"\nif [ ! -f "$PC_ANSWER" ]; then echo "no such package" >&2; exit 1; fi\ncat "$PC_ANSWER"\n`,
          { mode: 0o755 }
        )
        const keysWrite = (rel, text) => fs.writeFileSync(path.join(keysDir, rel), text)
        const keysTool = (tool, args) => {
          const ran = spawnSync(tool, args, { encoding: "utf8", cwd: keysDir })
          if (ran.status !== 0) {
            throw new Error(`package-link: ${tool} ${args.join(" ")} failed: ${ran.stderr}`)
          }
        }
        const keysObject = (rel, name, answer) => {
          keysWrite("src/built.c", `int ${name}(void) { return ${answer}; }\n`)
          keysTool("clang", ["-c", "src/built.c", "-o", rel])
        }
        const keysArchive = (rel, name, answer) => {
          keysObject("built/member.o", name, answer)
          fs.rmSync(path.join(keysDir, rel), { force: true })
          keysTool("ar", ["rcs", rel, "built/member.o"])
        }
        keysArchive("built/libarchive.a", "pkg_link_archive", 1)
        keysObject("built/object.o", "pkg_link_object", 2)
        keysArchive("libs/libnishpkgdir.a", "pkg_link_dir", 3)
        keysWrite("inc/bias.h", "#define PKG_LINK_BIAS 4\n")
        keysWrite(
          "src/flags.c",
          '#include "bias.h"\nint pkg_link_header(void) { return PKG_LINK_BIAS; }\nint pkg_link_define(void) { return PKG_LINK_DEFINE; }\nint pkg_link_config(void) { return PKG_LINK_CONFIG; }\n'
        )
        fs.writeFileSync(pcAnswer, "-DPKG_LINK_CONFIG=6\n")
        const keysNames = ["archive", "object", "dir", "header", "define", "config"]
        keysWrite(
          "lib.ts",
          keysNames
            .map(
              (name) =>
                `declare function pkg_link_${name}(): i32\n\nexport const ${name}Answer = (): i32 => {\n  return pkg_link_${name}()\n}\n`
            )
            .join("\n")
        )
        keysWrite(
          "main.ts",
          `import { ${keysNames.map((name) => `${name}Answer`).join(", ")} } from "./lib"\n\nexport const main = (): i32 => {\n  console.log(\`${keysNames.map((name) => `\${${name}Answer()}`).join(" ")}\`)\n  return 0\n}\n`
        )
        const keysLink = {
          staticLibraries: ["built/libarchive.a"],
          objects: ["built/object.o"],
          libraryDirs: ["libs"],
          libraries: ["nishpkgdir"],
          includeDirs: ["inc"],
          defines: ["PKG_LINK_DEFINE=5"],
          pkgConfig: ["nish-keys"],
          sources: ["src/flags.c"],
        }
        const keysManifest = (link) =>
          keysWrite("package.json", JSON.stringify({ name: "pkg-link-keys", private: true, nish: { link } }))
        const keysNish = (args, env = {}) =>
          spawnNish(args, {
            cwd: keysDir,
            encoding: "utf8",
            env: {
              ...process.env,
              PATH: `${keysBin}${path.delimiter}${process.env.PATH}`,
              PC_ANSWER: pcAnswer,
              PC_ASKED: pcAsked,
              XDG_CACHE_HOME: keysCache,
              ...env,
            },
          })
        const keysShown = (ran) => `exit ${ran.status}\n${ran.stdout}${ran.stderr}`
        const keysCached = () =>
          fs
            .readdirSync(keysCache, { recursive: true })
            .map((f) => path.join(keysCache, String(f)))
            .filter((f) => fs.statSync(f).isFile())
            .map((f) => `${f} ${fs.statSync(f).mtimeMs}`)
            .sort()
            .join("\n")
        keysManifest(keysLink)
        const keysFirst = keysNish(["run", "main.ts"])
        const keysFiles = keysCached()
        const keysAgain = keysNish(["run", "main.ts"])
        check(
          "package-link: a program that needs an archive, an object, a library directory, a header directory, a define and pkg-config's answer links and runs, and an unchanged run is a hit",
          keysFirst.status === 0 &&
            keysFirst.stdout === "1 2 3 4 5 6\n" &&
            keysAgain.status === 0 &&
            keysAgain.stdout === "1 2 3 4 5 6\n" &&
            keysFiles.length > 0 &&
            keysCached() === keysFiles &&
            fs.readFileSync(pcAsked, "utf8") === "--cflags --libs nish-keys\n".repeat(2),
          `${keysShown(keysFirst)}${keysShown(keysAgain)}--- cache\n${keysFiles}\n--- then\n${keysCached()}`
        )
        for (const [what, change, want] of [
          [
            "a static library",
            () => keysArchive("built/libarchive.a", "pkg_link_archive", 10),
            "10 2 3 4 5 6\n",
          ],
          ["an object", () => keysObject("built/object.o", "pkg_link_object", 20), "10 20 3 4 5 6\n"],
          [
            "a library in a `libraryDirs` directory",
            () => keysArchive("libs/libnishpkgdir.a", "pkg_link_dir", 30),
            "10 20 30 4 5 6\n",
          ],
          [
            "a header in an `includeDirs` directory",
            () => keysWrite("inc/bias.h", "#define PKG_LINK_BIAS 40\n"),
            "10 20 30 40 5 6\n",
          ],
          [
            "a define",
            () => keysManifest({ ...keysLink, defines: ["PKG_LINK_DEFINE=50"] }),
            "10 20 30 40 50 6\n",
          ],
          [
            "what `pkg-config` prints",
            () => fs.writeFileSync(pcAnswer, "-DPKG_LINK_CONFIG=60\n"),
            "10 20 30 40 50 60\n",
          ],
        ]) {
          change()
          const changed = keysNish(["run", "main.ts"])
          check(
            `package-link: a change to ${what}, and nothing else, links again`,
            changed.status === 0 && changed.stdout === want,
            keysShown(changed)
          )
        }

        // Every word `pkg-config` prints is checked as a manifest's entry is, and one
        // that is not a plain `-I`, `-D`, `-L` or `-l` refuses the whole answer.
        for (const [answer, problem] of [
          ["-DPKG_LINK_CONFIG=6 -Wl,-rpath,/tmp", "`-Wl,-rpath,/tmp`"],
          ["-DPKG_LINK_CONFIG=6 -pthread", "`-pthread`"],
          ["-DPKG_LINK_CONFIG=6 -framework Cocoa", "`-framework`"],
          ["-DPKG_LINK_CONFIG=6 /usr/lib/libz.a", "`/usr/lib/libz.a`"],
          ["-DPKG_LINK_CONFIG=6 -Iinc", "`-Iinc`"],
          ["-DPKG_LINK_CONFIG=6 -L", "`-L`"],
          ["-DPKG_LINK_CONFIG=6 -l:libz.a", "`-l:libz.a`"],
          ["-DPKG_LINK_CONFIG=6 -DF(x)=x", "`-DF(x)=x`"],
          ["-DPKG_LINK_CONFIG=6 -I/a\\", "a backslash with nothing after it"],
          ["-DPKG_LINK_CONFIG=6 -I/caf\u00e9", "a word that is not printable ASCII"],
        ]) {
          fs.writeFileSync(pcAnswer, answer)
          const refused = keysNish(["run", "main.ts"])
          check(
            `package-link: \`pkg-config\` answering ${JSON.stringify(answer)} is refused, and nothing runs`,
            refused.status === 1 &&
              refused.stdout === "" &&
              refused.stderr.includes(`pkg-config answers \`nish-keys\` with ${problem}`),
            keysShown(refused)
          )
        }
        fs.rmSync(pcAnswer)
        const pcFailed = keysNish(["run", "main.ts"])
        check(
          "package-link: a `pkg-config` that fails refuses the link, and nothing runs",
          pcFailed.status === 1 &&
            pcFailed.stdout === "" &&
            pcFailed.stderr.includes("`pkg-config --cflags --libs nish-keys` failed (exit 1)"),
          keysShown(pcFailed)
        )
        // A compile that does not link asks nothing of `pkg-config`, so `--json` in an
        // editor starts no process a manifest names.
        fs.rmSync(pcAsked, { force: true })
        const pcUnasked = keysNish(["main.ts", "-o", path.join(pkgDir, "keys-ir") + path.sep])
        check(
          "package-link: a compile to IR does not run `pkg-config`",
          pcUnasked.status === 0 && !fs.existsSync(pcAsked),
          keysShown(pcUnasked)
        )

        // A file or directory that reads as the package's own has to be: a symbolic
        // link out of it is refused, where the same place named as outside is taken.
        const outDir = path.join(pkgDir, "keys-outside")
        fs.mkdirSync(outDir, { recursive: true })
        for (const name of ["libarchive.a", "object.o"]) {
          fs.copyFileSync(path.join(keysDir, "built", name), path.join(outDir, name))
          fs.symlinkSync(path.join(outDir, name), path.join(keysDir, "built", `out-${name}`))
        }
        for (const name of ["out-libs", "out-inc"]) {
          fs.symlinkSync(outDir, path.join(keysDir, name))
        }
        const escapes = {
          staticLibraries: ["built/out-libarchive.a"],
          objects: ["built/out-object.o"],
          libraryDirs: ["out-libs"],
          includeDirs: ["out-inc"],
        }
        keysManifest(escapes)
        const escapedKey = keysNish(["run", "main.ts"])
        for (const [key, [entry]] of Object.entries(escapes)) {
          const problem = key.endsWith("Dirs")
            ? `\`${entry}\` is no directory, or a symbolic link carries it out`
            : `\`${entry}\` is no file inside`
          check(
            `package-link: \`${entry}\` in \`${key}\`, a symbolic link out of the package, is refused`,
            escapedKey.status === 1 && escapedKey.stdout === "" && escapedKey.stderr.includes(problem),
            keysShown(escapedKey)
          )
        }
        // `--profile wasi`, a Windows target and a link that is not macOS's each refuse
        // the keys they cannot use; a compile to IR takes them, so a macOS package can
        // be checked anywhere.
        // The Windows root is an empty one: the refusal is before any tool reads it.
        const windowsRoot = path.join(pkgDir, "keys-windows-root")
        fs.mkdirSync(path.join(windowsRoot, "x86_64-w64-mingw32", "include"), { recursive: true })
        const keysLinked = ["main.ts", "--link", path.join(pkgDir, "keys-out")]
        if (process.platform === "linux") {
          keysManifest({ rpath: ["$ORIGIN/lib"] })
          const windowsRpath = keysNish([...keysLinked, "--target", "x86_64-w64-windows-gnu"], {
            NISH_SYSROOT: windowsRoot,
          })
          check(
            "package-link: a Windows link refuses `rpath`",
            windowsRpath.status === 1 &&
              windowsRpath.stderr.includes(
                "`$ORIGIN/lib` is a run path, which a Windows binary does not have"
              ),
            keysShown(windowsRpath)
          )
          keysManifest({ frameworks: ["Cocoa"] })
          const framework = keysNish(keysLinked)
          const frameworkIr = keysNish(["main.ts", "-o", path.join(pkgDir, "keys-ir") + path.sep])
          check(
            "package-link: a link that is not macOS's refuses `frameworks`, and a compile to IR takes it",
            framework.status === 1 &&
              framework.stderr.includes("`Cocoa` is a framework, which only a macOS link takes") &&
              frameworkIr.status === 0,
            keysShown(framework) + keysShown(frameworkIr)
          )
        }
        const everyKey = { ...keysLink, frameworks: ["Cocoa"], rpath: ["$ORIGIN"] }
        keysManifest(everyKey)
        const wasm = keysNish(["main.ts", "--profile", "wasi", "--link", path.join(pkgDir, "keys.wasm")])
        for (const [key, entry] of Object.entries(everyKey)) {
          check(
            `package-link: a wasm link refuses \`${key}\``,
            wasm.status === 1 &&
              wasm.stderr.includes(
                `\`${entry[0]}\` in \`${key}\` is native code's, and this link is a wasm module`
              ),
            keysShown(wasm)
          )
        }

        // `--lib`: a static library takes the package's archive, object and source in,
        // so a C program links it with nothing but the libraries it is told of.
        fs.writeFileSync(pcAnswer, "-DPKG_LINK_CONFIG=6\n")
        keysManifest(keysLink)
        keysWrite(
          "c-lib.ts",
          'import { archiveAnswer, objectAnswer, headerAnswer } from "./lib"\n\nexport const pkgLinkSum = (): i32 => archiveAnswer() + objectAnswer() + headerAnswer()\n'
        )
        keysWrite(
          "host.c",
          '#include <stdio.h>\n#include "keys.h"\nint main(void) { printf("%d\\n", pkgLinkSum()); return 0; }\n'
        )
        for (const kind of ["static", "shared"]) {
          const file =
            kind === "static" ? "libkeys.a" : `libkeys.${process.platform === "darwin" ? "dylib" : "so"}`
          const built = keysNish([
            "c-lib.ts",
            "--emit-header",
            path.join(keysDir, "keys.h"),
            "--lib",
            kind,
            "--link",
            path.join(keysDir, file),
          ])
          const host = spawnSync(
            "clang",
            [
              "host.c",
              `-I${path.join(root, "runtime")}`,
              file,
              "-Llibs",
              "-lnishpkgdir",
              "-lm",
              "-lpthread",
              `-Wl,-rpath,${keysDir}`,
              "-o",
              "host",
            ],
            { cwd: keysDir, encoding: "utf8" }
          )
          const hosted = spawnSync(path.join(keysDir, "host"), [], { encoding: "utf8" })
          fs.rmSync(path.join(keysDir, "host"), { force: true })
          check(
            `package-link: \`--lib ${kind}\` holds the package's static library, object and source`,
            built.status === 0 && host.status === 0 && hosted.stdout === "70\n",
            `${keysShown(built)}${host.stderr}${hosted.stdout}`
          )
        }

        // A `.pc` file often names a directory its library never made. A C compiler
        // ignores one, so the link does.
        const noDir = path.join(pkgDir, "keys-no-such-dir")
        fs.writeFileSync(pcAnswer, `-DPKG_LINK_CONFIG=6 -I${noDir} -L${noDir} -lm\n`)
        const pcNoDir = keysNish(["run", "main.ts"])
        check(
          "package-link: a directory `pkg-config` names that does not exist is left out, and the program links and runs",
          pcNoDir.status === 0 && pcNoDir.stdout === "10 20 30 40 5 6\n",
          keysShown(pcNoDir)
        )

        // GNU ld takes from an archive only what an input before it asked for, and here
        // only the object asks. lld takes them in any order, so the compiler is one
        // that leaves the choice of linker to the system.
        const systemLd = path.join(pkgDir, "keys-system-ld")
        fs.writeFileSync(
          systemLd,
          `#!/usr/bin/env bash\nargs=()\nfor a in "$@"; do [ "$a" = -fuse-ld=lld ] || args+=("$a"); done\nexec clang "\${args[@]}"\n`,
          { mode: 0o755 }
        )
        keysWrite(
          "src/caller.c",
          "int pkg_link_archive(void);\nint pkg_link_caller(void) { return pkg_link_archive() + 1; }\n"
        )
        keysTool("clang", ["-c", "src/caller.c", "-o", "built/caller.o"])
        keysWrite(
          "caller.ts",
          "declare function pkg_link_caller(): i32\n\nexport const main = (): i32 => {\n  console.log(pkg_link_caller())\n  return 0\n}\n"
        )
        keysManifest({ staticLibraries: ["built/libarchive.a"], objects: ["built/caller.o"] })
        const caller = keysNish(["run", "caller.ts"], { CC: systemLd })
        check(
          "package-link: an object that calls what only a static library defines links, whichever key is written first",
          caller.status === 0 && caller.stdout === "11\n",
          keysShown(caller)
        )

        // A shared library in a directory outside the package: `libraryDirs` finds it
        // for the link, and only `rpath` finds it when the binary starts.
        const farName = process.platform === "darwin" ? "libnishpkgfar.dylib" : "libnishpkgfar.so"
        keysWrite("src/far.c", "int pkg_link_far(void) { return 7; }\n")
        keysTool("clang", [
          ...(process.platform === "darwin"
            ? ["-dynamiclib", "-install_name", `@rpath/${farName}`]
            : ["-shared", "-fPIC"]),
          "src/far.c",
          "-o",
          path.join(outDir, farName),
        ])
        fs.writeFileSync(path.join(outDir, "far.h"), "#define PKG_LINK_FAR 8\n")
        keysWrite("src/near.c", '#include "far.h"\nint pkg_link_near(void) { return PKG_LINK_FAR; }\n')
        keysWrite(
          "far.ts",
          "declare function pkg_link_far(): i32\ndeclare function pkg_link_near(): i32\n\nexport const main = (): i32 => {\n  console.log(`${pkg_link_far()} ${pkg_link_near()}`)\n  return 0\n}\n"
        )
        const far = path.relative(keysDir, outDir)
        keysManifest({
          sources: ["src/near.c"],
          includeDirs: [far],
          libraryDirs: [far],
          libraries: ["nishpkgfar"],
          rpath: [`$ORIGIN/../${path.basename(outDir)}`],
        })
        const farBin = path.join(pkgDir, "keys-far-bin", "far")
        fs.mkdirSync(path.dirname(farBin), { recursive: true })
        const farBuilt = keysNish(["far.ts", "--link", farBin])
        const farRan = spawnSync(farBin, [], { encoding: "utf8" })
        check(
          "package-link: a header and a shared library in a directory outside the package are found by the link, and the library by `rpath` when the binary starts",
          far.startsWith("..") && farBuilt.status === 0 && farRan.status === 0 && farRan.stdout === "7 8\n",
          `${keysShown(farBuilt)}${keysShown(farRan)}`
        )
      }
    }

    // ---- `nish run`: a script built into a cache and started ----------------------------
    // `nish run [flags] <file.ts> [args ...]` compiles every time, links only when the
    // IR (or the recipe, or the runtime) is new, and answers the program's own exit
    // status. Each check drives the real command with its own XDG_CACHE_HOME, so what
    // a check finds in the cache is what that run put there. A hit is proved by a run
    // that could not have linked: PATH is emptied, and neither `bash` nor `clang` is
    // reachable.
    if (!only || "run-command".includes(only) || "nish-run".includes(only)) {
      if (!HAS_CLANG) {
        skip("nish run: clang not on PATH, so no script can be linked")
      } else {
        const runDir = path.join(buildDir, "nish-run")
        fs.rmSync(runDir, { recursive: true, force: true })
        fs.mkdirSync(runDir, { recursive: true })
        const cache = path.join(runDir, "cache")
        const entries = () => {
          const dir = path.join(cache, "nish", "run")
          return fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []
        }
        const nishRun = (args, env = {}, input = undefined) =>
          spawnNish(["run", ...args], {
            cwd: root,
            encoding: "utf8",
            input,
            env: { ...process.env, XDG_CACHE_HOME: cache, ...env },
          })
        const argvExample = path.join("examples", "argv.ts")

        const first = nishRun([argvExample, "3", "4", "five"])
        check(
          "nish run: the arguments after the file reach the program, and its exit status is the run's",
          first.status === 3 &&
            first.stdout.includes("3 argument(s)") &&
            first.stdout.includes("  3: five -> not a number") &&
            first.stdout.includes("sum of the integers: 7"),
          first.stdout + first.stderr
        )
        check(
          "nish run: stderr is the program's alone -- no `wrote` or `linked` line from the build",
          first.status === 3 && first.stderr === "",
          first.stderr
        )
        const afterFirst = entries()
        const entryDir = afterFirst.length === 1 ? path.join(cache, "nish", "run", afterFirst[0]) : ""
        check(
          "nish run: a miss leaves one entry, named by 64 hex digits, holding the binary and its key and nothing else",
          afterFirst.length === 1 &&
            /^[0-9a-f]{64}$/.test(afterFirst[0]) &&
            fs.readdirSync(entryDir).sort().join(",") === "argv,key",
          afterFirst.join(", ")
        )

        const hit = nishRun([argvExample, "3", "4", "five"], { PATH: path.join(runDir, "no-tools") })
        check(
          "nish run: a second run of the same program is a hit -- it runs with no C compiler and no shell on PATH",
          hit.status === 3 && hit.stdout === first.stdout && hit.stderr === "" && entries().length === 1,
          hit.stdout + hit.stderr
        )

        const flagsToProgram = nishRun([argvExample, "--link", "-o", "--help"])
        check(
          "nish run: flags after the file are the program's, not the compiler's",
          flagsToProgram.status === 3 &&
            flagsToProgram.stdout.includes("1: --link") &&
            flagsToProgram.stdout.includes("3: --help"),
          flagsToProgram.stdout + flagsToProgram.stderr
        )

        // An edit is a new program: the IR changes, so the key does, and the old
        // entry is left where it is rather than overwritten under a running copy.
        const script = path.join(runDir, "script.ts")
        fs.writeFileSync(script, 'export const main = (): i32 => {\n  console.log("one");\n  return 0;\n};\n')
        const before = nishRun([script])
        fs.writeFileSync(script, 'export const main = (): i32 => {\n  console.log("two");\n  return 5;\n};\n')
        const after = nishRun([script])
        check(
          "nish run: an edited script is rebuilt, and the run answers the new program",
          before.status === 0 && before.stdout === "one\n" && after.status === 5 && after.stdout === "two\n",
          before.stdout + before.stderr + after.stdout + after.stderr
        )
        check("nish run: each program has its own entry", entries().length === 3, entries().join(", "))

        const stdin = path.join(runDir, "stdin.ts")
        fs.writeFileSync(
          stdin,
          'export const main = (): i32 => {\n  const text = readFileSync("/dev/stdin").unwrapOr("");\n  console.log(text.length);\n  return 0;\n};\n'
        )
        const stdinFile = fs.openSync(path.join(root, "examples", "add.ts"), "r")
        const piped = spawnNish(["run", stdin], {
          cwd: root,
          encoding: "utf8",
          stdio: [stdinFile, "pipe", "pipe"],
          env: { ...process.env, XDG_CACHE_HOME: cache },
        })
        fs.closeSync(stdinFile)
        const addBytes = fs.statSync(path.join(root, "examples", "add.ts")).size
        check(
          "nish run: stdin is the program's",
          piped.status === 0 && piped.stdout === `${addBytes}\n`,
          piped.stdout + piped.stderr
        )

        const panics = path.join(runDir, "panics.ts")
        fs.writeFileSync(panics, 'export const main = (): i32 => {\n  panic("stopped");\n};\n')
        const panicked = nishRun([panics])
        check(
          "nish run: a program that panics answers its own exit 1 and its own message",
          panicked.status === 1 && panicked.stderr === "stopped\n",
          panicked.stderr
        )

        const f64 = nishRun(["--number-mode", "f64", path.join("examples", "nbody.ts")])
        check(
          "nish run: compiler flags go before the file",
          f64.status === 0 && f64.stdout.startsWith("-0.16907516382852447\n"),
          f64.stdout + f64.stderr
        )

        const countBefore = entries().length
        const broken = path.join(runDir, "broken.ts")
        fs.writeFileSync(broken, 'export const main = (): number => "x";\n')
        const refused = nishRun([broken])
        check(
          "nish run: a program that does not compile is reported as a compile is, exit 1, and nothing is cached",
          refused.status === 1 &&
            refused.stderr.includes("Return type mismatch") &&
            refused.stdout === "" &&
            entries().length === countBefore,
          refused.stderr
        )
        const library = path.join(runDir, "library.ts")
        fs.writeFileSync(library, "export const twice = (n: number): number => n * 2;\n")
        const noMain = nishRun([library])
        check(
          "nish run: an entry with no `main` is refused before anything is linked, exit 1",
          noMain.status === 1 &&
            noMain.stderr.includes("run: the entry module") &&
            noMain.stderr.includes("export const main"),
          noMain.stderr
        )

        for (const flags of [
          ["--link", "x"],
          ["-o", "x.ll"],
          ["--emit-header", "x.h"],
          ["--emit-panics", "x.json"],
          ["--emit-arena", "x.json"],
          ["--emit-checked"],
          ["--target", "host"],
        ]) {
          const r = nishRun([...flags, argvExample])
          check(
            `nish run: \`${flags[0]}\` writes a product \`run\` keeps to itself, so it is a usage error (exit 2)`,
            r.status === 2 &&
              r.stderr.includes(`\`${flags[0]}\` cannot be used with \`nish run\``) &&
              r.stdout === "",
            r.stderr
          )
        }
        const wasi = nishRun(["--profile", "wasi", argvExample])
        check(
          "nish run: --profile wasi is a usage error, since the run starts a native binary",
          wasi.status === 2 && wasi.stderr.includes("cannot use --profile wasi"),
          wasi.stderr
        )
        const noFile = nishRun([], { NO_COLOR: "1", NISH_AGENT: "0" })
        check(
          "nish run: no file is the usage on stderr, exit 2",
          noFile.status === 2 && noFile.stderr.includes("nish run [flags] <file.ts> [args ...]"),
          noFile.stderr
        )

        // No HOME and no XDG_CACHE_HOME: the run refuses rather than keeping a
        // binary in a directory another user could write to.
        const homeless = spawnNish(["run", "--json", argvExample], {
          cwd: root,
          encoding: "utf8",
          env: Object.fromEntries(
            Object.entries(process.env).filter(([k]) => k !== "HOME" && k !== "XDG_CACHE_HOME")
          ),
        })
        const homelessObj = homeless.stdout.trim().length > 0 ? JSON.parse(homeless.stdout.trim()) : null
        check(
          "nish run: with neither HOME nor XDG_CACHE_HOME set, an NL0002 refusal under --json, exit 3",
          homeless.status === 3 &&
            homelessObj !== null &&
            homelessObj.code === "NL0002" &&
            homelessObj.message.includes("set HOME or XDG_CACHE_HOME"),
          homeless.stdout + homeless.stderr
        )
        const home = path.join(runDir, "home")
        const viaHome = spawnNish(["run", argvExample], {
          cwd: root,
          encoding: "utf8",
          env: {
            ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== "XDG_CACHE_HOME")),
            HOME: home,
          },
        })
        check(
          "nish run: without XDG_CACHE_HOME the cache is $HOME/.cache/nish/run",
          viaHome.status === 0 && fs.readdirSync(path.join(home, ".cache", "nish", "run")).length === 1,
          viaHome.stdout + viaHome.stderr
        )

        // The same stub `scripts/build.sh` failure the WP12 block drives, through a
        // miss: the link's own report, exit 3, and no key -- so the next run
        // tries again instead of starting a binary that is not there.
        const stubDir = path.join(runDir, "stub")
        fs.mkdirSync(stubDir, { recursive: true })
        const stub = path.join(stubDir, "stub-cc")
        fs.writeFileSync(
          stub,
          '#!/bin/sh\ncase "$1" in --version) exit 0 ;; esac\necho "stub-cc: refusing to link" >&2\nexit 1\n',
          { mode: 0o755 }
        )
        const stubCache = path.join(runDir, "stub-cache")
        const badLink = spawnNish(["run", argvExample], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, XDG_CACHE_HOME: stubCache, CC: stub },
        })
        const stubEntries = fs.existsSync(path.join(stubCache, "nish", "run"))
          ? fs.readdirSync(path.join(stubCache, "nish", "run"))
          : []
        check(
          "nish run: a failed link is the link's report, exit 3, and leaves no key and no scratch directory behind",
          badLink.status === 3 &&
            badLink.stderr.includes("stub-cc: refusing to link") &&
            stubEntries.length === 1 &&
            fs.readdirSync(path.join(stubCache, "nish", "run", stubEntries[0])).length === 0,
          badLink.stderr + stubEntries.join(", ")
        )
      }
    }

    // ---- WP28 C0: the compatibility dialect's machinery --------------------------------
    // Everything a feature of the dialect plugs into: the allow-list on the
    // flag, `nish.compat` in the root manifest and the ceiling it puts on a
    // dependency, the mark in every module, and the number the
    // dialect implies. The refusals with a code are `tests/link/compat_*`; what
    // is here is the flag, the files a build writes, and the pairs of builds that
    // have to agree. Like the section after it, it rides in this group's tail.
    if (!only || "compat".includes(only)) {
      const work = path.join(buildDir, "compat")
      fs.rmSync(work, { recursive: true, force: true })
      fs.mkdirSync(work, { recursive: true })
      const nish = (args, cwd = root) => spawnNish(args, { cwd, encoding: "utf8" })
      const shownRun = (r) => `exit ${r.status}\n${r.stderr}${r.stdout}`
      const smoke = path.join(casesDir, "add_plain.ts")
      /** One compile of `source` to `work/<name>.ll`: the run, and the IR it wrote (empty when it wrote none). */
      const built = (name, source, flags, cwd = root) => {
        const out = path.join(work, `${name}.ll`)
        const r = nish([source, "-o", out, ...flags], cwd)
        return { r, ir: fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "" }
      }
      /** The dialect's mark in a module's IR: the number mode it names first, or null for a module without one. */
      const markOf = (ir) => {
        const named = /^!nish\.compat = !\{(!\d+)\}$/m.exec(ir)
        const node = named === null ? null : new RegExp(`^${named[1]} = !\\{!"(\\w+)"[,}]`, "m").exec(ir)
        return node === null ? null : node[1]
      }
      const NOTE = "`--number-mode i32` beside the compatibility dialect"

      // The flag.
      const strict = built("strict", smoke, [])
      const bare = built("bare", smoke, ["--compat"])
      check(
        "compat: a bare `--compat` builds, marks the module `!nish.compat` and makes a bare `number` the double",
        bare.r.status === 0 && markOf(bare.ir) === "f64" && bare.ir.includes("double @add(double noundef %a"),
        shownRun(bare.r) + bare.ir
      )
      check(
        "compat: a strict build carries no `!nish.compat`, and its `number` is the 32-bit integer",
        strict.r.status === 0 &&
          !strict.ir.includes("nish.compat") &&
          strict.ir.includes("i32 @add(i32 noundef %a"),
        shownRun(strict.r) + strict.ir
      )
      for (const [flag, name] of [
        ["--compat=async", "async"],
        ["--compat=async,decorators", "async"],
        ["--compat=", ""],
      ]) {
        const refused = built(`refused${flag.length}`, smoke, [flag])
        check(
          `compat: \`${flag}\` names a feature this compiler has not built: a usage error that names it, and no IR`,
          refused.r.status === 2 &&
            refused.r.stderr.includes(
              `\`${flag}\` names \`${name}\`, which is no feature of the compatibility dialect: the ones this compiler has built are \`nullish\`, \`optional-chaining\`, \`string-switch\`, \`for-of-string\`, \`optional-params\`, \`overloads\`, \`date\`, \`labels\`, and a bare \`--compat\` allows every one`
            ) &&
            refused.ir === "",
          shownRun(refused.r)
        )
      }

      // The checked form opens with the dialect, and only under it.
      const checkedStrict = nish([smoke, "--emit-checked"])
      const checkedCompat = nish([smoke, "--emit-checked", "--compat"])
      const checkedPinned = nish([smoke, "--emit-checked", "--compat", "--number-mode", "i32"])
      check(
        "compat: `--emit-checked` opens with the dialect, its number and its features, and a strict build's does not",
        checkedStrict.status === 0 &&
          checkedCompat.status === 0 &&
          checkedPinned.status === 0 &&
          checkedCompat.stdout.startsWith(
            "compat number=f64 features=[nullish,optional-chaining,string-switch,for-of-string,optional-params,overloads,date,labels]\n"
          ) &&
          checkedPinned.stdout ===
            `compat number=i32 features=[nullish,optional-chaining,string-switch,for-of-string,optional-params,overloads,date,labels]\n${checkedStrict.stdout}` &&
          !checkedStrict.stdout.includes("compat "),
        shownRun(checkedCompat) + shownRun(checkedPinned)
      )

      // The number: f64 is implied, a named mode wins wherever it is written, and
      // i32 beside the dialect is priced by one note that a flag silences.
      const pinned = built("pinned", smoke, ["--compat", "--number-mode", "i32"])
      const pinnedFirst = built("pinned-first", smoke, ["--number-mode", "i32", "--compat"])
      const pinnedJson = built("pinned-json", smoke, ["--compat", "--number-mode", "i32", "--json"])
      const pinnedQuiet = built("pinned-quiet", smoke, [
        "--compat",
        "--number-mode",
        "i32",
        "--no-warn-performance",
      ])
      const double = built("double", smoke, ["--compat", "--number-mode", "f64"])
      check(
        "compat: `--number-mode i32` beside `--compat` keeps the 32-bit integer, on either side of it, and the mark says so",
        pinned.r.status === 0 &&
          markOf(pinned.ir) === "i32" &&
          pinned.ir.includes("i32 @add(i32 noundef %a") &&
          pinnedFirst.r.status === 0 &&
          pinnedFirst.ir === pinned.ir,
        shownRun(pinned.r) + shownRun(pinnedFirst.r)
      )
      const noteObjects = pinnedJson.r.stdout.split("\n").filter((line) => line.includes('"code":"NL9020"'))
      check(
        "compat: that build is priced by one performance note (NL9020) at the entry, and `--no-warn-performance` silences it",
        pinned.r.stderr.includes(`add_plain.ts:1:1: performance: ${NOTE}`) &&
          pinnedFirst.r.stderr.includes(NOTE) &&
          noteObjects.length === 1 &&
          noteObjects[0].includes('"severity":"performance"') &&
          pinnedQuiet.r.status === 0 &&
          !pinnedQuiet.r.stderr.includes(NOTE) &&
          pinnedQuiet.ir === pinned.ir,
        shownRun(pinned.r) + shownRun(pinnedJson.r) + shownRun(pinnedQuiet.r)
      )
      check(
        "compat: the dialect's own number draws no note, implied or named",
        double.r.status === 0 &&
          double.ir === bare.ir &&
          !double.r.stderr.includes(NOTE) &&
          !bare.r.stderr.includes(NOTE) &&
          !strict.r.stderr.includes(NOTE),
        shownRun(double.r) + shownRun(bare.r)
      )
      // WP28 S5: a bare `number` in `main`'s return type is the double under the
      // dialect, and is refused by the rule `--number-mode f64` already has, in
      // the same words. The dialect adds no diagnostic of its own here.
      const mainNumber = path.join(work, "main_number.ts")
      fs.writeFileSync(mainNumber, "export const main = (): number => 0\n")
      const underDouble = nish([
        mainNumber,
        "-o",
        path.join(work, "main_number.ll"),
        "--number-mode",
        "f64",
        "--json",
      ])
      const underCompat = nish([mainNumber, "-o", path.join(work, "main_number.ll"), "--compat", "--json"])
      const underStrict = nish([mainNumber, "-o", path.join(work, "main_number.ll")])
      check(
        "compat: `main` returning a bare `number` is refused as `--number-mode f64` refuses it (NL2140), word for word",
        underStrict.status === 0 &&
          underDouble.status === 1 &&
          underCompat.status === 1 &&
          underDouble.stdout.includes('"code":"NL2140"') &&
          underCompat.stdout === underDouble.stdout &&
          underCompat.stderr === underDouble.stderr,
        shownRun(underDouble) + shownRun(underCompat)
      )

      // The manifest: `nish.compat` in the root package, found from the entry.
      const packageWith = (name, nishField) => {
        const dir = path.join(work, name)
        fs.mkdirSync(path.join(dir, "src"), { recursive: true })
        fs.writeFileSync(
          path.join(dir, "package.json"),
          `${JSON.stringify({ name, private: true, ...(nishField === null ? {} : { nish: nishField }) }, null, 2)}\n`
        )
        fs.writeFileSync(
          path.join(dir, "src", "main.ts"),
          "export const half = (n: number): number => n / 2\n"
        )
        return path.join(dir, "src", "main.ts")
      }
      const HALF_DOUBLE = "double @half(double noundef %n)"
      /** A module's IR without the name of the package directory it was built from. */
      const anywhere = (output, name) => output.ir.replaceAll(name, "ROOT")
      const rootAll = built("root-all", packageWith("root-all", { compat: true }), [])
      const rootNone = built("root-none", packageWith("root-none", { compat: [] }), [])
      const rootStrict = built("root-strict", packageWith("root-strict", null), [])
      const rootOther = built("root-other", packageWith("root-other", { noPanic: [] }), [])
      check(
        "compat: `nish.compat` in the root manifest -- `true`, or a list of features -- is `--compat` without the flag",
        rootAll.r.status === 0 &&
          markOf(rootAll.ir) === "f64" &&
          rootAll.ir.includes(HALF_DOUBLE) &&
          rootNone.r.status === 0 &&
          markOf(rootNone.ir) === "f64" &&
          rootNone.ir.includes(HALF_DOUBLE),
        shownRun(rootAll.r) + shownRun(rootNone.r)
      )
      check(
        "compat: a root manifest without `nish.compat` builds the strict dialect",
        rootStrict.r.status === 0 &&
          !rootStrict.ir.includes("nish.compat") &&
          rootOther.r.status === 0 &&
          !rootOther.ir.includes("nish.compat") &&
          anywhere(rootOther, "root-other") === anywhere(rootStrict, "root-strict"),
        shownRun(rootStrict.r) + shownRun(rootOther.r)
      )
      const rootPinned = built("root-pinned", path.join(work, "root-all", "src", "main.ts"), [
        "--number-mode",
        "i32",
      ])
      check(
        "compat: `--number-mode i32` on the command line overrides the number a manifest's dialect implies, at the same price",
        rootPinned.r.status === 0 &&
          markOf(rootPinned.ir) === "i32" &&
          rootPinned.ir.includes("i32 @half(i32 noundef %n)") &&
          rootPinned.r.stderr.includes(NOTE),
        shownRun(rootPinned.r)
      )
      // The flag is the build's own word and the manifest is the package's: a
      // flag on a strict root builds the dialect, as NL3057's message promises.
      const flagged = built("root-flagged", path.join(work, "root-strict", "src", "main.ts"), ["--compat"])
      check(
        "compat: `--compat` on a root whose manifest asks for nothing builds what the manifest's `true` builds",
        flagged.r.status === 0 && anywhere(flagged, "root-strict") === anywhere(rootAll, "root-all"),
        shownRun(flagged.r)
      )

      // The ceiling and the mark, over a program of several modules: every
      // module carries the mark, the dependency's as well as the root's.
      const modulesOf = (name, source, flags) => {
        const dir = path.join(work, name)
        const r = nish([path.join(linkDir, source, "main.ts"), "-o", `${dir}${path.sep}`, ...flags])
        const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
        return { r, marks: files.map((f) => markOf(fs.readFileSync(path.join(dir, f), "utf8"))) }
      }
      const program = modulesOf("program", "compat_manifest_program", [])
      check(
        "compat: every module of a compat build carries `!nish.compat`, a dependency's as well as the root's",
        program.r.status === 0 && program.marks.length >= 2 && program.marks.every((mark) => mark === "f64"),
        shownRun(program.r) + JSON.stringify(program.marks)
      )
      const lifted = modulesOf("lifted", "compat_ceiling_dialect", ["--compat"])
      const featureLifted = modulesOf("feature-lifted", "compat_ceiling_feature", ["--compat"])
      check(
        "compat: a dependency the root's manifest refuses (NL3057) builds when the build itself passes `--compat`",
        lifted.r.status === 0 && lifted.marks.length >= 2 && lifted.marks.every((mark) => mark === "f64"),
        shownRun(lifted.r) + JSON.stringify(lifted.marks)
      )
      check(
        "compat: `--compat` allows every feature this compiler has built, and a dependency that asks for another is still refused",
        featureLifted.r.status === 1 &&
          featureLifted.r.stderr.includes("asks for the compatibility feature `async`") &&
          featureLifted.marks.length === 0,
        shownRun(featureLifted.r)
      )

      // `--help` groups the flags by what they are an axis of, and the dialect
      // is the first axis.
      const help = nish(["--help"])
      const axes = ["Dialect", "Build", "Output", "Diagnostics", "Policy"]
      const helpLines = help.stdout.split("\n")
      const axisAt = axes.map((axis) => helpLines.indexOf(axis))
      // The axes end at "Agents", which repeats two flags as advice, or, where
      // no agent is detected and that section is left out, at "Exit codes".
      const agentsAt = helpLines.indexOf("Agents")
      const axesEnd = agentsAt >= 0 ? agentsAt : helpLines.indexOf("Exit codes")
      const flagRows = helpLines
        .map((line, i) => ({ flag: /^ {2}(-[\w-]+)/.exec(line)?.[1], i }))
        .filter((row) => row.flag !== undefined && row.i < axesEnd)
      const axisOf = (flag) => {
        const row = flagRows.find((r) => r.flag === flag)
        return row === undefined ? "" : (axes.findLast((_, a) => axisAt[a] >= 0 && axisAt[a] < row.i) ?? "")
      }
      const repeated = flagRows.filter(
        (row, i) => flagRows.findIndex((other) => other.flag === row.flag) !== i
      )
      check(
        "compat: `--help` lists the flags under Dialect, Build, Output, Diagnostics and Policy, in that order, each flag once",
        help.status === 0 &&
          axisAt.every((at, a) => at >= 0 && (a === 0 || at > axisAt[a - 1])) &&
          axesEnd > axisAt[axes.length - 1] &&
          repeated.length === 0 &&
          flagRows.length > 30,
        `${JSON.stringify(axisAt)} ${repeated.map((row) => row.flag).join(" ")}\n${help.stdout}`
      )
      // WP28 C1: a link a `?.` statement skips runs nothing, so it proves nothing
      // about what follows. An index read inside the skipped call is not taken as
      // checked for the read after it: the second read keeps its bounds check
      // and panics on its own.
      const skippedLink = path.join(work, "skipped_link.ts")
      fs.writeFileSync(
        skippedLink,
        `class Sink {
  total: number = 0
  take(v: number): void {
    this.total = this.total + v
  }
}

const read = (b: Sink | null, xs: number[], i: number): number => {
  b?.take(xs[i])
  return xs[i]
}

export const main = (): void => {
  console.log(read(null, [1, 2, 3], 7))
}
`
      )
      const skippedExe = path.join(work, "skipped_link")
      const skippedBuild = nish([skippedLink, "--compat=optional-chaining", "--link", skippedExe])
      const skippedRun =
        skippedBuild.status === 0 ? spawnSync(skippedExe, [], { encoding: "utf8" }) : skippedBuild
      check(
        "compat: an index read inside a link `?.` skips leaves the next read of the same index bounds-checked",
        skippedBuild.status === 0 &&
          skippedRun.status === 1 &&
          skippedRun.stdout === "" &&
          skippedRun.stderr.includes("index out of range: 7 >= 3"),
        shownRun(skippedBuild) + shownRun(skippedRun)
      )
      // `--emit-ts` writes an element read inside a `?.` chain back as written:
      // its receiver may be missing, and the bounds-checked helper would read
      // the element of `undefined`, which throws where Node skips the statement.
      const chained = path.join(work, "chained_element.ts")
      fs.writeFileSync(
        chained,
        `class Row {
  n: number = 0
  bump(): void {
    this.n += 1
  }
}

class Grid {
  rows: Row[]
  constructor() {
    this.rows = [new Row()]
  }
}

export const main = (): void => {
  const none: Grid | null = null
  none?.rows[0].bump()
  const some: Grid | null = new Grid()
  some?.rows[0].bump()
  console.log(some === null ? -1 : some.rows[0].n)
}
`
      )
      const chainedOut = path.join(work, "chained_element_ts")
      fs.rmSync(chainedOut, { recursive: true, force: true })
      const chainedEmit = nish([chained, "--compat=optional-chaining", "--emit-ts", chainedOut])
      const chainedRun =
        chainedEmit.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(chainedOut, "entry.ts")], {
              cwd: root,
              encoding: "utf8",
            })
          : chainedEmit
      check(
        "compat: `--emit-ts` leaves an element read inside a `?.` chain to the chain, so Node skips it on a missing link",
        chainedEmit.status === 0 && chainedRun.status === 0 && chainedRun.stdout === "1\n",
        shownRun(chainedEmit) + shownRun(chainedRun)
      )
      // WP28 C1: the wrappers `optional-params` builds in front of a function
      // with a default that is not a constant are not written: the TypeScript
      // keeps the default where it was written, and Node evaluates it as the
      // native program's wrapper does.
      const liftedOut = path.join(work, "compat_defaults_ts")
      fs.rmSync(liftedOut, { recursive: true, force: true })
      const liftedEmit = nish([
        path.join(root, "tests/cases/compat_optional_params.ts"),
        "--compat",
        "--emit-ts",
        liftedOut,
      ])
      const liftedText =
        liftedEmit.status === 0
          ? fs.readFileSync(path.join(liftedOut, "compat_optional_params.ts"), "utf8")
          : ""
      const liftedRun =
        liftedEmit.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(liftedOut, "entry.ts")], {
              cwd: root,
              encoding: "utf8",
            })
          : liftedEmit
      check(
        "compat: `--emit-ts` writes no `optional-params` wrapper and keeps each default where it was written",
        liftedEmit.status === 0 &&
          !liftedText.includes("__default") &&
          liftedText.includes('height: number = tick(counter, "height")') &&
          liftedRun.status === 0 &&
          liftedRun.stdout ===
            fs.readFileSync(path.join(root, "tests/cases/compat_optional_params.out"), "utf8"),
        shownRun(liftedEmit) + shownRun(liftedRun)
      )
      // Strict `--emit-ts` keeps its checked element read inside a chain, byte
      // for byte: only a build that admits `optional-chaining` leaves it to the
      // chain. (Strict's `idx(g?.rows, 0)` throws under Node when `g` is null,
      // where the native program answers the default: an open strict finding.)
      const strictChain = path.join(work, "strict_chain_element.ts")
      fs.writeFileSync(
        strictChain,
        `class Row {
  n: number = 0
}

class Grid {
  rows: Row[]
  constructor() {
    this.rows = [new Row()]
  }
}

export const first = (g: Grid | null): number => g?.rows[0].n ?? -1

export const main = (): void => {
  console.log(first(new Grid()))
}
`
      )
      const strictChainLine = (flags) => {
        const out = path.join(work, `strict_chain_element_ts${flags.length}`)
        fs.rmSync(out, { recursive: true, force: true })
        const r = nish([strictChain, ...flags, "--emit-ts", out])
        const file = path.join(out, "strict_chain_element.ts")
        const line = fs.existsSync(file)
          ? fs
              .readFileSync(file, "utf8")
              .split("\n")
              .find((l) => l.startsWith("export const first"))
          : undefined
        return { r, line: line ?? "" }
      }
      const strictLine = strictChainLine([])
      const compatLine = strictChainLine(["--compat=optional-chaining"])
      check(
        "compat: strict `--emit-ts` still writes a chained element read as `idx(g?.rows, 0)`, and only `optional-chaining` leaves it to the chain",
        strictLine.r.status === 0 &&
          strictLine.line === "export const first = (g: Grid | null): number => idx(g?.rows, 0).n ?? -1" &&
          compatLine.r.status === 0 &&
          compatLine.line === "export const first = (g: Grid | null): number => g?.rows[0].n ?? -1",
        shownRun(strictLine.r) + shownRun(compatLine.r) + `${strictLine.line}\n${compatLine.line}\n`
      )
      const placed = [
        ["--compat", "Dialect"],
        ["--number-mode", "Dialect"],
        ["--link", "Build"],
        ["--plain", "Build"],
        ["-o", "Output"],
        ["--emit-checked", "Output"],
        ["--json", "Diagnostics"],
        ["--no-warn-performance", "Diagnostics"],
        ["--deny-panics", "Policy"],
        ["--allow-panics", "Policy"],
        ["--sandbox", "Policy"],
      ]
      const misplaced = placed.filter(([flag, axis]) => axisOf(flag) !== axis)
      check(
        "compat: `--compat` and `--number-mode` are the Dialect axis, and a flag of each other axis is under its own",
        misplaced.length === 0 &&
          helpLines.some((line) =>
            /^ {2}--compat\[=<feature>,\.\.\.\] +compatibility dialect; implies f64 numbers$/.test(line)
          ),
        `${misplaced.map(([flag, axis]) => `${flag}: ${axisOf(flag) || "nowhere"}, not ${axis}`).join("\n")}\n${help.stdout}`
      )
    }

    // ---- WP28 S3: `--compat` erases to the strict dialect ---------------------------------
    // The compatibility dialect is allowed to accept more programs as it grows and
    // is never allowed to change one the strict dialect already has an answer for.
    // `tests/compat-erasure.js` compiles every program in `tests/cases` with and
    // without the flag and compares the two answers byte for byte, the dialect's
    // mark aside, under the case's own number mode and under the one the dialect
    // implies; this section runs it over the whole corpus, then proves that it
    // can fail.
    //
    // It closes this group rather than taking a key of its own in
    // `DEALT_SECTIONS`: the group is a tail every shard deal already carries, and
    // `scripts/shard-costs.mjs` knows a group by its first check.
    if (!only || "compat-erasure".includes(only)) {
      const erasureDir = path.join(buildDir, "compat-erasure")
      const erasure = (compiler, filter, env = {}) =>
        spawnSync(
          process.execPath,
          [
            path.join(root, "tests", "compat-erasure.js"),
            "--compiler",
            compiler,
            "--out",
            path.join(erasureDir, filter === "" ? "corpus" : `self-${filter}`),
            "--jobs",
            String(LINK_JOBS),
            ...(filter === "" ? [] : [filter]),
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024 }
        )

      const corpus = erasure(NISH, "")
      const counts =
        /^compat-erasure: (\d+) positive cases byte-identical under --compat \((\d+) files\), (\d+) reject cases rejected alike \((\d+) coded diagnostics, (\d+) cases with none, (\d+) with the feature their refusal names left out\), (\d+) cases the same under --compat as under `--number-mode f64`, (\d+) cases a feature admits running as under Node, (\d+) skipped$/m.exec(
          corpus.stdout
        )
      const [
        positiveCount,
        fileCount,
        rejectCount,
        codedCount,
        uncodedCases,
        uncoveredCount,
        numberedCount,
        admittedCount,
        skippedCount,
      ] = (counts ?? []).slice(1).map(Number)
      const rejectCases = cases.filter((name) => fs.existsSync(path.join(casesDir, `${name}.err`))).length
      // The reject cases a feature admits, and the cases written for the dialect
      // that the strict dialect refuses: each run natively as under Node.
      const admittedRejects = [
        "reject_arr_forof_non_array",
        "reject_ffi_handle_walk_optional_param",
        "reject_label_strict",
        "reject_nullish",
        "reject_nullish_nullable",
        "reject_optional_chain_element_inner",
        "reject_optional_chain_statement",
        "reject_os_date_new",
        "reject_os_date_utc",
        "reject_param_default_array",
        "reject_param_default_expression",
        "reject_param_default_object",
        "reject_switch_string",
      ].filter((name) => cases.includes(name))
      const admittedDialect = [
        "cf_label_block",
        "cf_label_dispose",
        "cf_label_loops",
        "cf_label_switch",
        "cf_label_walks",
        "compat_for_of_string",
        "compat_for_of_string_fresh",
        "compat_for_of_string_invalid",
        "compat_nullish_narrowed",
        "compat_nullish_never_missing",
        "compat_optional_chain_element",
        "compat_optional_chain_fusion",
        "compat_optional_chain_loops",
        "compat_optional_chain_skipped_arguments",
        "compat_optional_chain_statement",
        "compat_optional_params",
        "compat_overloads",
        "compat_string_switch",
        "compat_string_switch_flow",
        "perf_arena_unbounded_pass",
        "perf_arena_unbounded_quiet",
      ].filter((name) => cases.includes(name))
      check(
        "compat-erasure: every positive case is byte-identical under `--compat`, and every reject case is rejected with the same exit, code and words",
        corpus.status === 0 && counts !== null,
        corpus.stderr + corpus.stdout
      )
      // A run that compared nothing would agree with itself: the counts are the
      // corpus's own, files were written and compared (a case that asks for
      // `--emit-ast` prints instead), every reject case gave at least one coded
      // diagnostic, some case was compared under the dialect's own number, and
      // none was skipped.
      check(
        `compat-erasure: the run covered the corpus (${cases.length} cases) and skipped none`,
        counts !== null &&
          positiveCount + rejectCount + admittedCount === cases.length &&
          rejectCount === rejectCases - admittedRejects.length &&
          admittedCount === admittedRejects.length + admittedDialect.length &&
          fileCount > 0 &&
          codedCount >= rejectCount &&
          uncodedCases === 0 &&
          uncoveredCount > 0 &&
          uncoveredCount < rejectCount &&
          numberedCount > 0 &&
          numberedCount <= cases.length &&
          skippedCount === 0,
        corpus.stdout
      )

      // The negative test: a compiler that is the real one until it is handed
      // `--compat`, and then changes one thing, named by COMPAT_TAMPER -- one line
      // of the IR it wrote, that line only where the dialect picks the number,
      // the mark itself, one word of a diagnostic, or the code of one in its
      // `--json` form. The runner has to catch each, and name where.
      const tamperer = path.join(erasureDir, "tampering-nish.cjs")
      fs.mkdirSync(erasureDir, { recursive: true })
      fs.writeFileSync(
        tamperer,
        `#!/usr/bin/env node
const { spawnSync } = require("node:child_process")
const fs = require("node:fs")
const args = process.argv.slice(2)
const r = spawnSync(${JSON.stringify(NISH)}, args, { maxBuffer: 64 * 1024 * 1024 })
let [out, err] = [r.stdout.toString("latin1"), r.stderr.toString("latin1")]
const mode = args.some((a) => a === "--compat" || a.startsWith("--compat=")) ? process.env.COMPAT_TAMPER : undefined
const rewrite = (pattern, to) => {
  const ll = args[args.indexOf("-o") + 1]
  fs.writeFileSync(ll, fs.readFileSync(ll, "latin1").replace(pattern, to), "latin1")
}
if ((mode === "ir" || (mode === "number" && !args.includes("--number-mode"))) && r.status === 0) {
  rewrite(/^define .*$/m, (line) => line + " ; tampered")
}
if (mode === "mark" && r.status === 0) {
  rewrite(/^!nish\\.compat = .*\\n/m, "")
}
if (mode === "accept" && r.status === 1) {
  fs.writeFileSync(args[args.indexOf("-o") + 1], "")
  err = ""
  r.status = 0
}
if (mode === "run" && args.includes("--link") && r.status === 0) {
  fs.writeFileSync(args[args.indexOf("--link") + 1], "#!/bin/sh\\necho tampered\\nexit 1\\n", { mode: 0o755 })
}
if (mode === "word" && !args.includes("--json")) {
  err = err.replace("requires", "wants")
}
if (mode === "code" && args.includes("--json")) {
  out = out.replace(/"code":"NL\\d+"/, '"code":"NL0000"')
}
process.stdout.write(out, "latin1")
process.stderr.write(err, "latin1")
process.exitCode = r.status ?? 1
`,
        { mode: 0o755 }
      )
      const positiveCase = "add_plain"
      const rejectCase = "reject_type_mismatch"
      for (const [mode, filter, phrase, caught, tamperedLine] of [
        [
          "ir",
          positiveCase,
          "one changed line of IR",
          `compat-erasure: ${positiveCase}: --compat changed the file ${positiveCase}.ll, first at line `,
          " ; tampered",
        ],
        [
          "number",
          positiveCase,
          "one line of IR that `--number-mode f64` does not have",
          `compat-erasure: ${positiveCase}: --compat is not \`--number-mode f64\` in the file ${positiveCase}.ll, first at line `,
          " ; tampered",
        ],
        [
          "mark",
          positiveCase,
          "a module without its `!nish.compat` mark",
          `compat-erasure: ${positiveCase}: --compat left the module ${positiveCase}.ll without its \`!nish.compat\` mark, first at line 1\n`,
          "; ModuleID",
        ],
        [
          "accept",
          rejectCase,
          "a reject case no feature admits that compiles",
          `compat-erasure: ${rejectCase}: --compat accepts a reject case no feature admits (list it in ADMITTED with its feature), first at line 1\n`,
          "exit 0",
        ],
        [
          "accept",
          "reject_ffi_handle_walk_coalesce",
          "a reject case that compiles with the feature its refusal names",
          "compat-erasure: reject_ffi_handle_walk_coalesce (--compat): --compat accepts a reject case no feature admits (list it in ADMITTED with its feature), first at line 1\n",
          "exit 0",
        ],
        [
          "word",
          rejectCase,
          "one changed word of a diagnostic",
          `compat-erasure: ${rejectCase}: --compat changed stderr, first at line 1\n`,
          "Operator `+` wants two",
        ],
        [
          "code",
          rejectCase,
          "one changed diagnostic code",
          `compat-erasure: ${rejectCase} (--json): --compat changed stdout, first at line 1\n`,
          '"code":"NL0000"',
        ],
      ]) {
        const honest = erasure(tamperer, filter)
        const tampered = erasure(tamperer, filter, { COMPAT_TAMPER: mode })
        const shownLines = tampered.stderr.split("\n")
        check(
          `compat-erasure: the runner fails on ${phrase} under \`--compat\`, and shows both answers`,
          honest.status === 0 &&
            tampered.status === 1 &&
            tampered.stderr.includes(caught) &&
            shownLines.some((line) => line.startsWith("  without: ") && !line.includes(tamperedLine)) &&
            shownLines.some((line) => line.startsWith("  with:    ") && line.includes(tamperedLine)) &&
            !tampered.stdout.includes("byte-identical"),
          `honest: exit ${honest.status}\n${honest.stderr}tampered: exit ${tampered.status}\n${tampered.stderr}`
        )
      }
      // A case a feature admits whose native program parts ways with Node: the
      // tamperer swaps the linked program for one that prints a word Node does not.
      const admittedCase = "reject_nullish_nullable"
      const parted = erasure(tamperer, admittedCase, { COMPAT_TAMPER: "run" })
      const partedLines = parted.stderr.split("\n")
      check(
        "compat-erasure: the runner fails on a case a feature admits whose native program does not print what Node prints, and shows both",
        parted.status === 1 &&
          parted.stderr.includes(
            `compat-erasure: ${admittedCase} (--compat=nullish): the native program does not print and exit as Node does, first at line 2\n`
          ) &&
          partedLines.some((line) => line.startsWith("  node:   ") && !line.includes("tampered")) &&
          partedLines.some((line) => line.startsWith("  native: tampered")),
        `exit ${parted.status}\n${parted.stderr}`
      )
      // Nothing to compile with is the runner's own failure (exit 2), never a
      // corpus that agrees.
      const noCompiler = erasure(path.join(erasureDir, "no-such-compiler"), positiveCase)
      check(
        "compat-erasure: the runner refuses a compiler that is not there (exit 2) instead of agreeing with nothing",
        noCompiler.status === 2 && noCompiler.stderr.includes("no compiler at"),
        noCompiler.stderr
      )
    }
  }
}

export const runCacheSections = async () => {
  if (dealtHere("runCache")) {
    // ---- `nish run`'s module cache: each module's object, kept between links -------------
    // The debug recipe keeps the object every module compiles to in
    // `$XDG_CACHE_HOME/nish/module/<sha256 of the key>/` beside its key, and a later
    // link copies it rather than compiling that module again (src/driver/build-cache.ts,
    // docs/security/cli.md CLI-12). What a link compiled is read off a `CC` wrapper on
    // PATH that logs every `.ll` it is handed, so "reused" means the module never
    // reached the compiler.
    if (
      !only ||
      "nish run".includes(only) ||
      "nish-run".includes(only) ||
      "run-command".includes(only) ||
      "module-cache".includes(only)
    ) {
      if (!HAS_CLANG) {
        skip("module cache: clang not on PATH, so nothing can be linked")
      } else {
        const mcDir = path.join(buildDir, "module-cache")
        fs.rmSync(mcDir, { recursive: true, force: true })
        const tools = path.join(mcDir, "tools")
        const app = path.join(mcDir, "app")
        fs.mkdirSync(tools, { recursive: true })
        fs.mkdirSync(app, { recursive: true })
        const ccLog = path.join(mcDir, "cc.log")
        fs.writeFileSync(
          path.join(tools, "cc-log"),
          `#!/bin/sh\nfor a in "$@"; do case "$a" in *.ll) echo "$a" >> '${ccLog}' ;; esac; done\nexec clang "$@"\n`,
          { mode: 0o755 }
        )
        const compiled = () => {
          const seen = fs.existsSync(ccLog)
            ? fs
                .readFileSync(ccLog, "utf8")
                .split("\n")
                .filter((l) => l.length > 0)
                .map((l) => path.basename(l))
                .sort()
            : []
          fs.rmSync(ccLog, { force: true })
          return seen
        }
        const cache = path.join(mcDir, "cache")
        const moduleRoot = path.join(cache, "nish", "module")
        const moduleEntries = () => (fs.existsSync(moduleRoot) ? fs.readdirSync(moduleRoot).sort() : [])
        const entryOf = (stem) =>
          moduleEntries().find((e) => fs.existsSync(path.join(moduleRoot, e, `${stem}.o`))) ?? ""
        const main = path.join(app, "main.ts")
        const writeMain = (n) =>
          fs.writeFileSync(
            main,
            `import { square } from "./math"\n\nexport const main = (): i32 => {\n  console.log(\`square ${n}: \${square(${n})}\`)\n  return 0\n}\n`
          )
        fs.writeFileSync(path.join(app, "math.ts"), "export const square = (n: number): number => n * n\n")
        const run = (flags = []) =>
          spawnNish(["run", ...flags, main], {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
            env: {
              ...process.env,
              XDG_CACHE_HOME: cache,
              CC: "cc-log",
              PATH: `${tools}:${process.env.PATH}`,
            },
          })

        writeMain(3)
        const first = run()
        const firstCompiled = compiled()
        check(
          "module cache: the first run prints what the program says",
          first.status === 0 && first.stdout === "square 3: 9\n",
          first.stdout + first.stderr
        )
        const afterFirst = moduleEntries()
        const shaped = afterFirst.every((e) => {
          const files = fs.readdirSync(path.join(moduleRoot, e)).sort()
          return (
            /^[0-9a-f]{64}$/.test(e) &&
            files.length === 2 &&
            files[0] === "key" &&
            files[1].endsWith(".o") &&
            fs.readFileSync(path.join(moduleRoot, e, "key"), "utf8").length > 0
          )
        })
        check(
          "module cache: the first link keeps one entry per module it compiled, named by 64 hex digits and holding the object and its key",
          afterFirst.length > 0 &&
            afterFirst.length === firstCompiled.length &&
            shaped &&
            entryOf("main") !== "" &&
            entryOf("math") !== "",
          `${afterFirst.join(",")} / compiled ${firstCompiled.join(",")}`
        )
        check(
          "module cache: the root is private to its owner (0700)",
          fs.existsSync(moduleRoot) && (fs.statSync(moduleRoot).mode & 0o777) === 0o700,
          fs.existsSync(moduleRoot) ? (fs.statSync(moduleRoot).mode & 0o777).toString(8) : "missing"
        )

        writeMain(4)
        const edited = run()
        const editedCompiled = compiled()
        check(
          "module cache: a rebuild after an edit to one module compiles that module alone and links the others from the cache",
          edited.status === 0 && edited.stdout === "square 4: 16\n" && editedCompiled.join(",") === "main.ll",
          `compiled ${editedCompiled.join(",")}: ${edited.stdout}${edited.stderr}`
        )

        // An entry whose key is not this module's is not linked: a planted object
        // under the right name, beside a wrong key, is compiled over.
        const mathEntry = path.join(moduleRoot, entryOf("math"))
        const mathKey = fs.readFileSync(path.join(mathEntry, "key"), "utf8")
        fs.copyFileSync(path.join(moduleRoot, entryOf("main"), "main.o"), path.join(mathEntry, "math.o"))
        fs.writeFileSync(path.join(mathEntry, "key"), mathKey.replace("module math", "module mathx"))
        writeMain(5)
        const planted = run()
        const plantedCompiled = compiled()
        check(
          "module cache: an entry whose stored key differs is not linked; the module is compiled and the entry rewritten",
          planted.status === 0 &&
            planted.stdout === "square 5: 25\n" &&
            plantedCompiled.join(",") === "main.ll,math.ll" &&
            fs.readFileSync(path.join(mathEntry, "key"), "utf8") === mathKey,
          `compiled ${plantedCompiled.join(",")}: ${planted.stdout}${planted.stderr}`
        )

        // An empty key is an entry a link was still writing: compiled again.
        fs.writeFileSync(path.join(mathEntry, "key"), "")
        writeMain(6)
        const torn = run()
        const tornCompiled = compiled()
        check(
          "module cache: an entry with an empty key is compiled again, not linked",
          torn.status === 0 &&
            torn.stdout === "square 6: 36\n" &&
            tornCompiled.join(",") === "main.ll,math.ll" &&
            fs.readFileSync(path.join(mathEntry, "key"), "utf8") === mathKey,
          `compiled ${tornCompiled.join(",")}: ${torn.stdout}${torn.stderr}`
        )

        // A key whose object is gone, as a cache cleaner leaves it, does not turn
        // the cache off: that module is compiled, its key dropped, and the next
        // link keeps it again, while the other modules come from the cache.
        fs.rmSync(path.join(mathEntry, "math.o"))
        writeMain(8)
        const cleaned = run()
        const cleanedCompiled = compiled()
        const keyDropped = !fs.existsSync(path.join(mathEntry, "key"))
        writeMain(9)
        const repaired = run()
        const repairedCompiled = compiled()
        const settled = run()
        const settledCompiled = compiled()
        check(
          "module cache: an entry whose object is missing is compiled and repaired by the next link, and the other modules still come from the cache",
          cleaned.status === 0 &&
            cleaned.stdout === "square 8: 64\n" &&
            cleanedCompiled.join(",") === "main.ll,math.ll" &&
            keyDropped &&
            repaired.stdout === "square 9: 81\n" &&
            repairedCompiled.join(",") === "main.ll,math.ll" &&
            fs.existsSync(path.join(mathEntry, "math.o")) &&
            fs.readFileSync(path.join(mathEntry, "key"), "utf8") === mathKey &&
            settled.status === 0 &&
            settledCompiled.length === 0,
          `compiled ${cleanedCompiled.join(",")} (key dropped: ${keyDropped}), then ${repairedCompiled.join(",")}, then ${settledCompiled.join(",")}: ${cleaned.stderr}${repaired.stderr}`
        )

        // The key names the IR by its SHA-256, so an entry does not hold the module twice.
        check(
          "module cache: a key holds the IR's SHA-256, not the IR",
          /\nir \d+ [0-9a-f]{64}\n$/.test(mathKey) && !mathKey.includes("define ") && mathKey.length < 65536,
          `${mathKey.length} bytes, ends ${JSON.stringify(mathKey.slice(-90))}`
        )

        // The speed recipe compiles to LTO bitcode and keeps no module objects, so
        // its binary is exactly what scripts/build.sh links without a cache.
        const beforeSpeed = moduleEntries().join(",")
        writeMain(7)
        const speed = run(["--profile", "speed"])
        const speedCompiled = compiled()
        check(
          "module cache: `--profile speed` neither reads nor writes the module cache",
          speed.status === 0 &&
            speed.stdout === "square 7: 49\n" &&
            moduleEntries().join(",") === beforeSpeed &&
            speedCompiled.includes("main.ll") &&
            speedCompiled.includes("math.ll"),
          `compiled ${speedCompiled.join(",")}: ${speed.stdout}${speed.stderr}`
        )

        // The recipe is part of the key: the same source under another `CC` is
        // compiled afresh, module for module, and the first `CC`'s entries still hit.
        fs.writeFileSync(
          path.join(tools, "cc-log2"),
          `#!/bin/sh\nfor a in "$@"; do case "$a" in *.ll) echo "$a" >> '${ccLog}' ;; esac; done\nexec clang "$@"\n`,
          { mode: 0o755 }
        )
        writeMain(9)
        const otherCc = spawnNish(["run", main], {
          cwd: root,
          encoding: "utf8",
          timeout: 300000,
          env: { ...process.env, XDG_CACHE_HOME: cache, CC: "cc-log2", PATH: `${tools}:${process.env.PATH}` },
        })
        const otherCcCompiled = compiled()
        const backCc = run(["-g"])
        const backCcCompiled = compiled()
        writeMain(10)
        const backPlain = run()
        const backPlainCompiled = compiled()
        check(
          "module cache: a change to the recipe (another CC, or -g) compiles every module again; the old recipe's entries still hit",
          otherCc.status === 0 &&
            otherCc.stdout === "square 9: 81\n" &&
            otherCcCompiled.join(",") === "main.ll,math.ll" &&
            backCc.status === 0 &&
            backCcCompiled.join(",") === "main.ll,math.ll" &&
            backPlain.stdout === "square 10: 100\n" &&
            backPlainCompiled.join(",") === "main.ll",
          `CC: ${otherCcCompiled.join(",")}; -g: ${backCcCompiled.join(",")}; back: ${backPlainCompiled.join(",")}: ${otherCc.stderr}${backCc.stderr}`
        )

        // An edit that keeps the IR's length still misses: the digest, not the
        // length, decides. `square 2` and the earlier `square 9` differ in one digit.
        const mainKeys = () =>
          moduleEntries()
            .filter((e) => fs.existsSync(path.join(moduleRoot, e, "main.o")))
            .map((e) => fs.readFileSync(path.join(moduleRoot, e, "key"), "utf8"))
        const keysBefore = new Set(mainKeys())
        writeMain(2)
        const sameLength = run()
        const sameLengthCompiled = compiled()
        const twoKey = mainKeys().find((k) => !keysBefore.has(k)) ?? ""
        const irLine = (k) => k.slice(k.lastIndexOf("\nir ") + 1)
        check(
          "module cache: an edit that keeps the IR's length is a miss, because the key holds the IR's digest",
          sameLength.status === 0 &&
            sameLength.stdout === "square 2: 4\n" &&
            sameLengthCompiled.join(",") === "main.ll" &&
            twoKey.length > 0 &&
            [...keysBefore].some((k) => irLine(k).split(" ")[1] === irLine(twoKey).split(" ")[1]),
          `compiled ${sameLengthCompiled.join(",")}: ${JSON.stringify(irLine(twoKey))} ${sameLength.stderr}`
        )

        // A root someone left open to others is made private again before a link
        // reads an entry from it.
        fs.chmodSync(moduleRoot, 0o777)
        writeMain(1)
        const reopened = run()
        const reopenedCompiled = compiled()
        check(
          "module cache: a root left group- and world-writable is made 0700 again before it is read",
          reopened.status === 0 &&
            reopened.stdout === "square 1: 1\n" &&
            reopenedCompiled.join(",") === "main.ll" &&
            (fs.statSync(moduleRoot).mode & 0o777) === 0o700,
          `${(fs.statSync(moduleRoot).mode & 0o777).toString(8)}, compiled ${reopenedCompiled.join(",")}: ${reopened.stderr}`
        )

        // WP21 S4: a debug `--link` build links each module's object from the same
        // cache, a package's modules included (src/compile.ts, `linkProgram`'s
        // `irs`). The package is imported by name through `node_modules`, and its
        // version never enters the key: an edit to its source under `node_modules`
        // that keeps `package.json` as it was still recompiles its module.
        {
          const linkApp = path.join(mcDir, "link-app")
          const pkgDir = path.join(linkApp, "node_modules", "s4_pkg")
          fs.mkdirSync(path.join(pkgDir, "src"), { recursive: true })
          fs.writeFileSync(
            path.join(pkgDir, "package.json"),
            JSON.stringify({ name: "s4_pkg", version: "1.0.0", exports: { ".": { nish: "./src/index.ts" } } })
          )
          const writePkg = (k) =>
            fs.writeFileSync(
              path.join(pkgDir, "src", "index.ts"),
              `export const scale = (n: number): number => n * ${k}\n`
            )
          writePkg(3)
          const linkMain = path.join(linkApp, "main.ts")
          const writeLinkMain = (n) =>
            fs.writeFileSync(
              linkMain,
              `import { scale } from "s4_pkg"\n\nexport const main = (): i32 => {\n  console.log(\`scale ${n}: \${scale(${n})}\`)\n  return 0\n}\n`
            )
          writeLinkMain(2)
          const linkWith = (out, xdg, flags = ["--profile", "debug"]) => {
            const r = spawnNish([linkMain, ...flags, "--link", out], {
              cwd: root,
              encoding: "utf8",
              timeout: 300000,
              env: {
                ...process.env,
                XDG_CACHE_HOME: xdg,
                CC: "cc-log",
                PATH: `${tools}:${process.env.PATH}`,
              },
            })
            const ran =
              r.status === 0 ? spawnSync(out, [], { encoding: "utf8", timeout: 30000 }) : { stdout: "" }
            return { status: r.status, err: r.stdout + r.stderr, stdout: ran.stdout ?? "" }
          }
          const sameBytes = (a, b) =>
            fs.existsSync(a) && fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b))
          const coldCache = path.join(mcDir, "link-cold-cache")
          const coldOut = path.join(linkApp, "cold")
          const cold = linkWith(coldOut, coldCache)
          compiled()
          const warmOut = path.join(linkApp, "warm")
          linkWith(warmOut, cache)
          compiled()
          const warm = linkWith(warmOut, cache)
          const warmCompiled = compiled()
          check(
            "module cache: a warm debug `--link` compiles no module and its binary equals a cold one byte for byte",
            cold.status === 0 &&
              cold.stdout === "scale 2: 6\n" &&
              warm.status === 0 &&
              warm.stdout === "scale 2: 6\n" &&
              warmCompiled.length === 0 &&
              sameBytes(coldOut, warmOut),
            `cold ${cold.status}, warm ${warm.status} compiled ${warmCompiled.join(",")}, same ${sameBytes(coldOut, warmOut)}: ${cold.err}${warm.err}`
          )

          writePkg(5)
          const pkgEdit = linkWith(warmOut, cache)
          const pkgEditCompiled = compiled()
          check(
            "module cache: an edit to a package's source under node_modules, its version unchanged, recompiles that module alone under `--link`",
            pkgEdit.status === 0 &&
              pkgEdit.stdout === "scale 2: 10\n" &&
              pkgEditCompiled.length === 1 &&
              !pkgEditCompiled.includes("main.ll"),
            `compiled ${pkgEditCompiled.join(",")}: ${pkgEdit.stdout}${pkgEdit.err}`
          )

          // The objects are staged inside the cache root, never beside the `.ll`
          // files, which under `--link` are the caller's: an object standing there
          // under a module's name is neither linked nor kept, and the staging
          // directory is gone after the link.
          const modulesDir = `${warmOut}.modules`
          fs.writeFileSync(path.join(modulesDir, "main.o"), "not an object\n")
          writeLinkMain(4)
          const stray = linkWith(warmOut, cache)
          const strayCompiled = compiled()
          check(
            "module cache: a debug `--link` stages objects in the cache root, not beside the `.ll` files, and removes them after",
            stray.status === 0 &&
              stray.stdout === "scale 4: 20\n" &&
              strayCompiled.join(",") === "main.ll" &&
              fs.readFileSync(path.join(modulesDir, "main.o"), "utf8") === "not an object\n" &&
              fs
                .readdirSync(modulesDir)
                .filter((f) => f.endsWith(".o"))
                .join(",") === "main.o" &&
              moduleEntries().every((e) => /^[0-9a-f]{64}$/.test(e)),
            `compiled ${strayCompiled.join(",")}; ${fs.readdirSync(modulesDir).join(",")}; root ${moduleEntries()
              .filter((e) => !/^[0-9a-f]{64}$/.test(e))
              .join(",")}: ${stray.stdout}${stray.err}`
          )

          const beforeLinkSpeed = moduleEntries().join(",")
          writeLinkMain(6)
          const linkSpeed = linkWith(path.join(linkApp, "fast"), cache, ["--profile", "speed"])
          const linkSpeedCompiled = compiled()
          check(
            "module cache: `--profile speed --link` neither reads nor writes the module cache",
            linkSpeed.status === 0 &&
              linkSpeed.stdout === "scale 6: 30\n" &&
              moduleEntries().join(",") === beforeLinkSpeed &&
              linkSpeedCompiled.includes("main.ll") &&
              linkSpeedCompiled.length === 2,
            `compiled ${linkSpeedCompiled.join(",")}: ${linkSpeed.stdout}${linkSpeed.err}`
          )
        }

        const speedObjects = spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            "--profile",
            "speed",
            "--runtime-from",
            mcDir,
            "--module-objects",
            mcDir,
            "-o",
            path.join(mcDir, "x"),
            path.join(mcDir, "x.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 60000 }
        )
        check(
          "module cache: scripts/build.sh refuses --module-objects outside the debug profile (exit 2)",
          speedObjects.status === 2 &&
            speedObjects.stderr.includes("--module-objects takes the debug profile"),
          `${speedObjects.status}: ${speedObjects.stderr}`
        )

        const lonely = spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            "--module-objects",
            mcDir,
            "-o",
            path.join(mcDir, "x"),
            path.join(mcDir, "x.ll"),
          ],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        check(
          "module cache: scripts/build.sh refuses --module-objects without --runtime-from (exit 2)",
          lonely.status === 2 && lonely.stderr.includes("--module-objects takes --runtime-from"),
          `${lonely.status}: ${lonely.stderr}`
        )
      }
    }

    // `nish run --watch` (src/driver/watch.ts): the program runs, an edit to a file it
    // imports rebuilds and reruns it, a failed build prints its diagnostics and
    // keeps what runs, and Ctrl-C ends it all. A server is swapped under load:
    // the new build starts beside the old one on its SO_REUSEPORT port before the
    // old one is stopped, so every request is answered -- Linux only, where the
    // kernel spreads connections over both listeners.
    if (selects("watch", "nish-run")) {
      if (!HAS_CLANG) {
        skip("nish run --watch: clang not on PATH, so no program can be linked")
      } else {
        const watchDir = path.join(buildDir, "watch")
        fs.rmSync(watchDir, { recursive: true, force: true })
        fs.mkdirSync(watchDir, { recursive: true })
        const cache = path.join(watchDir, "cache")
        const startWatch = (args) => {
          const child = spawn(NISH, withAllowPanics(NISH, ["run", "--watch", ...args]), {
            cwd: watchDir,
            detached: true,
            stdio: ["ignore", "pipe", "pipe"],
            env: { ...process.env, XDG_CACHE_HOME: cache },
          })
          const seen = { out: "", err: "", status: null, signal: null, exited: false, waiters: [] }
          const wake = () => {
            for (const w of seen.waiters.splice(0)) {
              w()
            }
          }
          child.stdout.on("data", (d) => {
            seen.out += d
            wake()
          })
          child.stderr.on("data", (d) => {
            seen.err += d
            wake()
          })
          child.on("exit", (status, signal) => {
            seen.status = status
            seen.signal = signal
            seen.exited = true
            wake()
          })
          // Resolves once `ready(seen)` holds, or with false after `ms`.
          seen.until = (ready, ms = 60000) =>
            new Promise((resolve) => {
              const timer = setTimeout(() => resolve(false), ms)
              const look = () => {
                if (ready(seen)) {
                  clearTimeout(timer)
                  resolve(true)
                } else if (seen.exited) {
                  clearTimeout(timer)
                  resolve(false)
                } else {
                  seen.waiters.push(look)
                }
              }
              look()
            })
          // Ctrl-C, as a terminal sends it to the whole process group.
          seen.interrupt = () => {
            process.kill(-child.pid, "SIGINT")
            return seen.until(() => false, 20000)
          }
          seen.pgid = child.pid
          return seen
        }
        // Whether every process of the watch's group exits within 10 s; one that
        // does not is killed, so a failure leaves nothing running.
        const groupGone = async (pgid) => {
          for (let at = Date.now(); Date.now() - at < 10000; await pause(20)) {
            try {
              process.kill(-pgid, 0)
            } catch {
              return true
            }
          }
          process.kill(-pgid, "SIGKILL")
          return false
        }
        const leftovers = () =>
          fs
            .readdirSync(path.join(cache, "nish", "run"))
            .filter((name) => name.startsWith("watch-"))
            .flatMap((name) => fs.readdirSync(path.join(cache, "nish", "run", name)))
            .filter((name) => name.startsWith("driver-"))
        const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
        const count = (text, part) => text.split(part).length - 1

        // A program, its library edited under the watch.
        const lib = path.join(watchDir, "lib.ts")
        const word = (w) => fs.writeFileSync(lib, `export const word = (): string => ${w}\n`)
        word(`"one"`)
        fs.writeFileSync(
          path.join(watchDir, "app.ts"),
          'import { word } from "./lib"\n' +
            "export const main = (): i32 => {\n" +
            '  const w = getenv("NISH_WATCH")\n' +
            '  console.log(`${word()} ${w === null ? "unset" : w} ${process.argv.length}`)\n' +
            "  return 0\n" +
            "}\n"
        )
        const app = startWatch(["app.ts", "a", "b"])
        const first = await app.until(
          (s) => s.out.includes("one 1 3\n") && s.err.includes("the program exited with status 0")
        )
        check(
          "nish run --watch: the program is built and run with its arguments, NISH_WATCH=1 set, and its build time printed",
          first && /^watch: built in \d+ ms$/m.test(app.err),
          app.out + app.err
        )
        word(`"two"`)
        const second = await app.until((s) => s.out.includes("two 1 3\n"))
        check(
          "nish run --watch: an edit to an imported file rebuilds the program and runs it again",
          second && /^watch: rebuilt in \d+ ms$/m.test(app.err),
          app.out + app.err
        )
        word("42")
        const broken = await app.until((s) => s.err.includes("watch: the build failed; waiting for a change"))
        check(
          "nish run --watch: a failed build prints its diagnostics and waits for the next change",
          broken && app.err.includes("lib.ts:1:") && !app.out.includes("42"),
          app.out + app.err
        )
        word(`"three"`)
        const third = await app.until((s) => s.out.includes("three 1 3\n"))
        check(
          "nish run --watch: the change that fixes the build runs the program again",
          third,
          app.out + app.err
        )
        // A burst of writes, as an editor's save can be, waits out the debounce and builds once.
        const rebuildsBefore = count(app.err, "watch: rebuilt in")
        for (const w of ["four", "five", "six"]) {
          word(`"${w}"`)
        }
        const burst = await app.until((s) => s.out.includes("six 1 3\n"))
        await pause(600)
        check(
          "nish run --watch: a burst of edits is gathered into one rebuild of the newest files",
          burst &&
            count(app.err, "watch: rebuilt in") === rebuildsBefore + 1 &&
            !app.out.includes("four 1 3"),
          app.out + app.err
        )
        await app.interrupt()
        const appGone = await groupGone(app.pgid)
        check(
          "nish run --watch: Ctrl-C ends the watch as SIGINT ends a program, and leaves no process or state file behind",
          app.signal === "SIGINT" && appGone && leftovers().length === 0,
          `${app.status} ${app.signal} ${appGone} ${leftovers()}: ${app.err}`
        )

        // A first build that fails in an imported module still watches that module.
        const helper = path.join(watchDir, "helper.ts")
        fs.writeFileSync(helper, "export const greeting = (): string => 7\n")
        fs.writeFileSync(
          path.join(watchDir, "greet.ts"),
          'import { greeting } from "./helper"\nexport const main = (): i32 => {\n  console.log(greeting())\n  return 0\n}\n'
        )
        const greet = startWatch(["greet.ts"])
        const greetFailed = await greet.until((s) =>
          s.err.includes("watch: the build failed; waiting for a change")
        )
        fs.writeFileSync(helper, 'export const greeting = (): string => "fixed"\n')
        const greetFixed = await greet.until((s) => s.out.includes("fixed\n"))
        await greet.interrupt()
        await groupGone(greet.pgid)
        check(
          "nish run --watch: fixing the imported module a first build failed in rebuilds and runs the program",
          greetFailed && greetFixed && greet.err.includes("helper.ts:1:"),
          greet.out + greet.err
        )

        // A module of the standard library is watched like a file of the program's own.
        const importer = startWatch(["nish/ui/import-tokens", "--help"])
        const importerRan = await importer.until((s) => s.err.includes("exited with status 0"))
        await importer.interrupt()
        await groupGone(importer.pgid)
        check(
          "nish run --watch: a program of the standard library runs by the name of its module",
          importerRan && importer.out.includes("usage: import-tokens"),
          importer.out + importer.err
        )
        const library = startWatch(["nish/ui/theme"])
        const libraryRefused = await library.until((s) => s.err.includes("watch: the build failed"))
        await library.interrupt()
        await groupGone(library.pgid)
        check(
          "nish run --watch: a module of the standard library with no main is refused",
          libraryRefused && library.err.includes("main"),
          library.out + library.err
        )
        const unknown = startWatch(["nish/ui/import-token"])
        await unknown.until(() => false, 20000)
        await groupGone(unknown.pgid)
        check(
          "nish run --watch: a name the standard library does not have is a usage error",
          unknown.status === 2 &&
            unknown.err.includes("`nish/ui/import-token` is not a file here or a module of the standard"),
          `${unknown.status}: ${unknown.err}`
        )

        // `--json` reaches each build, so a failed one prints its diagnostics as JSON lines.
        fs.writeFileSync(path.join(watchDir, "bad.ts"), 'export const main = (): i32 => "x"\n')
        const json = startWatch(["--json", "bad.ts"])
        const jsonFailed = await json.until((s) =>
          s.err.includes("watch: the build failed; waiting for a change")
        )
        await json.interrupt()
        await groupGone(json.pgid)
        check(
          "nish run --watch --json: a failed build's diagnostics are JSON lines",
          jsonFailed &&
            json.out
              .split("\n")
              .some((line) => line.startsWith('{"file":"bad.ts"') && line.includes('"severity":"error"')),
          json.out + json.err
        )
        const misplaced = spawnNish(["--watch", "bad.ts"], { cwd: watchDir, encoding: "utf8" })
        check(
          "nish --watch: outside `nish run` the flag is a usage error (exit 2) that names `nish run`",
          misplaced.status === 2 && misplaced.stderr.includes("--watch is a flag of `nish run`"),
          `${misplaced.status}: ${misplaced.stderr}`
        )

        if (process.platform !== "linux") {
          skip(
            "nish run --watch: the server swap is checked on Linux, whose SO_REUSEPORT spreads connections over both listeners"
          )
        } else {
          const freePort = await new Promise((resolve) => {
            const s = net.createServer()
            s.listen(0, "127.0.0.1", () => {
              const { port } = s.address()
              s.close(() => resolve(port))
            })
          })
          // A server that answers each connection with its version, `v1` or `v2`,
          // on a port it shares with SO_REUSEPORT; on SIGTERM it answers what is
          // queued, then closes.
          const serverFile = path.join(watchDir, "server.ts")
          const serverSource = (digit) =>
            'import { netClose, netWrite, pollAdd, pollCreate, pollWait, tcpAccept, tcpListenFlags } from "nish:net"\n' +
            "\n" +
            "const serve = (listener: i32, peer: u8[], reply: u8[]): void => {\n" +
            "  let fd: i32 = tcpAccept(listener, peer)\n" +
            "  while (fd >= 0) {\n" +
            "    netWrite(fd, reply, 0, 3)\n" +
            "    netClose(fd)\n" +
            "    fd = tcpAccept(listener, peer)\n" +
            "  }\n" +
            "}\n" +
            "\n" +
            "export const main = (): i32 => {\n" +
            '  const listener: i32 = tcpListenFlags("127.0.0.1", parseInt(process.argv[1]), 128, 1)\n' +
            "  if (listener < 0) {\n" +
            "    console.error(`listen: ${listener}`)\n" +
            "    return 1\n" +
            "  }\n" +
            "  const signals: i32 = signalFd()\n" +
            "  const loop: i32 = pollCreate()\n" +
            "  pollAdd(loop, listener, 1, 0)\n" +
            "  pollAdd(loop, signals, 1, 1)\n" +
            "  const ready: i32[] = new Array<i32>(4)\n" +
            "  const peer: u8[] = new Array<u8>(18)\n" +
            `  const reply: u8[] = [118, ${48 + digit}, 10]\n` +
            "  let running = true\n" +
            "  while (running) {\n" +
            "    const n: i32 = pollWait(loop, ready, -1)\n" +
            "    for (let i: i32 = 0; i < n; i++) {\n" +
            "      if (ready[2 * i] === 1) {\n" +
            "        readSignal(signals)\n" +
            "        running = false\n" +
            "      }\n" +
            "    }\n" +
            "    serve(listener, peer, reply)\n" +
            "  }\n" +
            "  return netClose(listener)\n" +
            "}\n"
          fs.writeFileSync(serverFile, serverSource(1))
          const ask = () =>
            new Promise((resolve) => {
              const socket = net.connect(freePort, "127.0.0.1")
              let got = ""
              socket.setEncoding("utf8")
              socket.on("data", (d) => (got += d))
              socket.on("error", (e) => resolve(e.code))
              socket.on("close", () => resolve(got.trim()))
            })
          const server = startWatch(["server.ts", `${freePort}`])
          // The load starts once the first build answers, so a refusal before it is up is not counted.
          const up = await server.until((s) => s.err.includes("watch: built in"))
          for (let tries = 0; up && tries < 200 && (await ask()) !== "v1"; tries++) {
            await pause(50)
          }
          const answers = []
          let asking = up
          const load = (async () => {
            while (asking) {
              answers.push(await ask())
              await pause(2)
            }
          })()
          const answered = (reply) => answers.includes(reply)
          const waitFor = async (ready, ms = 60000) => {
            for (let at = Date.now(); !ready() && Date.now() - at < ms && !server.exited; ) {
              await pause(20)
            }
            return ready()
          }
          fs.writeFileSync(serverFile, serverSource(2))
          const swapped = await waitFor(() => answered("v2"))
          fs.writeFileSync(
            serverFile,
            serverSource(2).replace("return netClose(listener)", "return netClose(listener) + nope")
          )
          const keeps = await server.until((s) =>
            s.err.includes("watch: the build failed; the running program keeps running")
          )
          const before = answers.length
          await waitFor(() => answers.length > before + 20)
          asking = false
          await load
          const lost = answers.filter((a) => a !== "v1" && a !== "v2")
          // When the old server closes its listener, Linux resets every connection
          // still waiting in that listener's accept queue unless
          // net.ipv4.tcp_migrate_req is 1 (Linux 5.14+), which moves them to the
          // new server's listener. Without it a connection the kernel queues on
          // the old listener between its last accept and its close is lost,
          // whatever the server does, and the check failed at random (#1158).
          // CI's `test` job turns the setting on; elsewhere the check is a skip
          // naming it rather than a coin toss.
          const migrates = (() => {
            try {
              return fs.readFileSync("/proc/sys/net/ipv4/tcp_migrate_req", "utf8").trim() === "1"
            } catch {
              return false
            }
          })()
          const swapName =
            "nish run --watch: a rebuilt server starts beside the old one, so no request across the swap goes unanswered"
          if (migrates) {
            check(
              swapName,
              swapped && lost.length === 0 && answered("v1") && answers.at(-1) === "v2",
              `${answers.length} answers, lost: ${lost.slice(0, 5).join(" ")}; ${server.err}`
            )
          } else {
            skip(`${swapName}: needs net.ipv4.tcp_migrate_req=1 (sudo sysctl -w net.ipv4.tcp_migrate_req=1)`)
          }
          check(
            "nish run --watch: a failed build leaves the running server answering",
            keeps && answers.slice(before).every((a) => a === "v2") && answers.length > before + 20,
            server.err
          )
          await server.interrupt()
          const serverGone = await groupGone(server.pgid)
          check(
            "nish run --watch: Ctrl-C stops the watch and the server it runs",
            server.signal === "SIGINT" &&
              serverGone &&
              leftovers().length === 0 &&
              count(server.err, "watch: built in") === 1,
            `${server.status}: ${server.err}`
          )
        }
      }
    }

    // Cost: two `nish run` compiles (the in-memory program and the loopback
    // probe), a Node loopback server, and a 300 ms wait on its silent route.
    if (selects("oidc", "std/net/oidc")) {
      if (!HAS_CLANG) {
        skip("std/net/oidc: clang not on PATH, so the probes cannot be linked")
      } else {
        const oidcDir = path.join(buildDir, "oidc")
        fs.rmSync(oidcDir, { recursive: true, force: true })
        fs.mkdirSync(oidcDir, { recursive: true })
        /** A discovery document as a provider serves it. */
        const oidcDoc = (fields) => JSON.stringify(snakeKeys(fields))

        // Keys, JWK Sets and tokens, signed by node:crypto for `issuer`.
        const oidcFixtures = (issuer) => {
          const b64 = (b) => Buffer.from(b).toString("base64url")
          const NOW = 1800000000
          const pair = (type, opts) => crypto.generateKeyPairSync(type, opts)
          const rsa = pair("rsa", { modulusLength: 2048 })
          const rsa2 = pair("rsa", { modulusLength: 2048 })
          const p256 = pair("ec", { namedCurve: "P-256" })
          const p384 = pair("ec", { namedCurve: "P-384" })
          const ed = pair("ed25519")
          const small = pair("rsa", { modulusLength: 1024 })
          const pub = (k, extra) => ({ ...k.publicKey.export({ format: "jwk" }), ...extra })
          // The key named "a" with this `key_ops`, given as a string since the lint refuses the name as a property.
          const withOps = (k, keyOps, extra) => ({
            ...pub(k, { kid: "a", ...extra }),
            ...Object.fromEntries([["key_ops", keyOps]]),
          })
          const priv = (k, extra) => ({ ...k.privateKey.export({ format: "jwk" }), ...extra })
          const sign = (alg, key, header, payload) => {
            const h = b64(JSON.stringify({ alg, typ: "JWT", ...header }))
            const p = b64(JSON.stringify(payload))
            const data = Buffer.from(`${h}.${p}`)
            const bits = {
              RS256: "sha256",
              RS384: "sha384",
              RS512: "sha512",
              ES256: "sha256",
              ES384: "sha384",
            }
            let sig
            if (alg === "none") {
              sig = Buffer.alloc(0)
            } else if (alg === "HS256") {
              sig = crypto.createHmac("sha256", key).update(data).digest()
            } else if (alg === "EdDSA") {
              sig = crypto.sign(null, data, key)
            } else if (alg.startsWith("ES")) {
              sig = crypto.sign(bits[alg], data, { key, dsaEncoding: "ieee-p1363" })
            } else {
              sig = crypto.sign(bits[alg], data, key)
            }
            return `${h}.${p}.${b64(sig)}`
          }
          const claims = (extra) => ({
            iss: issuer,
            aud: "api",
            sub: "u1",
            iat: NOW - 10,
            exp: NOW + 600,
            ...extra,
          })
          const good = claims({})
          const set = (...keys) => JSON.stringify({ keys })
          const docs = {
            // One of each key this module takes, with and without alg.
            all: set(
              pub(rsa, { kid: "rsa", use: "sig", alg: "RS256" }),
              pub(rsa, { kid: "rsa384", alg: "RS384" }),
              pub(rsa, { kid: "rsa512", alg: "RS512" }),
              pub(p256, { kid: "p256" }),
              pub(p384, { kid: "p384", alg: "ES384" }),
              pub(ed, { kid: "ed", alg: "EdDSA" })
            ),
            one: set(pub(rsa, {})),
            rsaOnly: set(pub(rsa, { kid: "rsa" })),
            rotated: set(pub(rsa2, { kid: "rsa2" })),
            skips: set(
              pub(rsa, { kid: "enc", use: "enc" }),
              { kty: "oct-like", kid: "u" },
              pub(rsa, { kid: "ps", alg: "PS256" }),
              { ...pub(p256, {}), crv: "P-521", kid: "p521" },
              pub(ed, { kid: "ed" })
            ),
            octSkip: set({ kty: "oct", kid: "o" }, pub(ed, { kid: "ed" })),
            octSecret: set({ kty: "oct", kid: "o", k: b64("secret") }, pub(ed, { kid: "ed" })),
            private: set(priv(p256, { kid: "p256" })),
            privateRsa: set(pub(rsa, { kid: "a" }), { ...pub(rsa, { kid: "b" }), p: "AQAB" }),
            privateQ: set({ ...pub(rsa, { kid: "x" }), q: "AQAB" }),
            privateDp: set({ ...pub(rsa, { kid: "x" }), dp: "AQAB" }),
            privateDq: set({ ...pub(rsa, { kid: "x" }), dq: "AQAB" }),
            privateQi: set({ ...pub(rsa, { kid: "x" }), qi: "AQAB" }),
            privateOth: set({ ...pub(rsa, { kid: "x" }), oth: [] }),
            // The alg names the other type, and the entry also carries that type's material.
            algEsOnRsaWithEc: set({ ...pub(p256, {}), ...pub(rsa, { kid: "x", alg: "ES256" }) }),
            algRsaOnEcWithRsa: set({ ...pub(rsa, {}), ...pub(p256, { kid: "x", alg: "RS256" }) }),
            algRsaOnEc: set(pub(p256, { kid: "x", alg: "RS256" })),
            algEsOnRsa: set(pub(rsa, { kid: "x", alg: "ES256" })),
            algEs384OnP256: set(pub(p256, { kid: "x", alg: "ES384" })),
            algEdOnP256: set(pub(p256, { kid: "x", alg: "EdDSA" })),
            algHs: set(pub(rsa, { kid: "x", alg: "HS256" })),
            algEdOnUnknownCrv: set({ kty: "OKP", crv: "X25519", x: pub(ed, {}).x, kid: "x", alg: "EdDSA" }),
            unknownCrvNoAlg: set(
              { kty: "OKP", crv: "X25519", x: pub(ed, {}).x, kid: "x" },
              pub(ed, { kid: "ed" })
            ),
            dupKid: set(pub(rsa, { kid: "k" }), pub(p256, { kid: "k" })),
            dupNoKid: set(pub(rsa, {}), pub(p256, {})),
            dupSkipped: set(pub(rsa, { kid: "k", use: "enc" }), pub(p256, { kid: "k" })),
            smallRsa: set(pub(small, { kid: "s" })),
            badX: set({ ...pub(p256, { kid: "x" }), x: b64(Buffer.alloc(31, 1)) }),
            badEd: set({ ...pub(ed, { kid: "x" }), x: b64(Buffer.alloc(31, 1)) }),
            noKty: set({ kid: "x", n: "AQAB" }),
            algNotString: set({ ...pub(ed, { kid: "x" }), alg: 7 }),
            entryNotObject: JSON.stringify({ keys: ["x"] }),
            keysNotArray: JSON.stringify({ keys: {} }),
            notJson: '{"keys": [',
            longKid: set(pub(ed, { kid: "k".repeat(257) })),
            maxKid: set(pub(ed, { kid: "k".repeat(256) })),
            ctlKid: set(pub(ed, { kid: "a\nb" })),
            emptyKid: set(pub(ed, { kid: "" })),
            delKid: set(pub(ed, { kid: "a\u007f" })),
            utf8Kid: set(pub(ed, { kid: "k\u00e9" })),
            kid31: set(pub(ed, { kid: "a\u001f" })),
            kid32: set(pub(ed, { kid: " " })),
            kid126: set(pub(ed, { kid: "~" })),
            // A use other than sig skips an entry only after the private-member and kid rules.
            encPrivate: set({ ...pub(rsa, { kid: "e", use: "enc" }), d: "AQAB" }, pub(ed, { kid: "ed" })),
            encBadKid: set(pub(rsa, { kid: "a\nb", use: "enc" }), pub(ed, { kid: "ed" })),
            // Rule 3: each member present and not a string refuses the set, where reading it as empty would skip or refuse otherwise.
            ktyNotString: set({ kty: 5, kid: "u" }, pub(ed, { kid: "ed" })),
            useNotString: set(pub(ed, { kid: "a", use: 5 }), pub(ed, { kid: "ed" })),
            kidNotString: set(pub(ed, { kid: 5 }), pub(ed, { kid: "ed" })),
            crvNotString: set({ ...pub(ed, { kid: "a" }), crv: 5 }, pub(ed, { kid: "ed" })),
            // key_ops (RFC 7517 section 4.3). Each set holds one good key beside "a", so a skip is a count of 1 and never NO_KEYS.
            opsVerify: set(withOps(ed, ["verify"]), pub(ed, { kid: "ed" })),
            opsSignVerify: set(withOps(ed, ["sign", "verify"]), pub(ed, { kid: "ed" })),
            opsSigVerify: set(withOps(ed, ["verify"], { use: "sig" }), pub(ed, { kid: "ed" })),
            opsVerifyOther: set(withOps(ed, ["urn:x", "verify"]), pub(ed, { kid: "ed" })),
            opsEncrypt: set(withOps(rsa, ["encrypt"]), pub(ed, { kid: "ed" })),
            opsEncryptAlg: set(withOps(rsa, ["encrypt"], { alg: "RS256" }), pub(ed, { kid: "ed" })),
            opsSign: set(withOps(ed, ["sign"]), pub(ed, { kid: "ed" })),
            opsEmpty: set(withOps(ed, []), pub(ed, { kid: "ed" })),
            opsCase: set(withOps(ed, ["Verify"]), pub(ed, { kid: "ed" })),
            opsSigEncrypt: set(withOps(rsa, ["encrypt"], { use: "sig" }), pub(ed, { kid: "ed" })),
            opsEncVerify: set(withOps(rsa, ["verify"], { use: "enc" }), pub(ed, { kid: "ed" })),
            opsString: set(withOps(ed, "verify"), pub(ed, { kid: "ed" })),
            opsNull: set(withOps(ed, null), pub(ed, { kid: "ed" })),
            opsObject: set(withOps(ed, { verify: true }), pub(ed, { kid: "ed" })),
            opsNumber: set(withOps(ed, ["verify", 5]), pub(ed, { kid: "ed" })),
            opsTwice: set(withOps(ed, ["verify", "verify"]), pub(ed, { kid: "ed" })),
            opsTwiceApart: set(withOps(ed, ["sign", "verify", "sign"]), pub(ed, { kid: "ed" })),
            opsEncBad: set(withOps(ed, "encrypt", { use: "enc" }), pub(ed, { kid: "ed" })),
            opsOnly: set(withOps(rsa, ["encrypt"])),
            // An unknown type naming any algorithm nish/crypto/jwt has, HMAC included, is refused.
            algHs384: set(pub(rsa, { kid: "x", alg: "HS384" }), pub(ed, { kid: "ed" })),
            algHs512: set(pub(rsa, { kid: "x", alg: "HS512" }), pub(ed, { kid: "ed" })),
            // A crv this module takes, under the wrong kty, is skipped.
            p256UnderOkp: set({ ...pub(p256, { kid: "a" }), kty: "OKP" }, pub(ed, { kid: "ed" })),
            p384UnderOkp: set({ ...pub(p384, { kid: "a" }), kty: "OKP" }, pub(ed, { kid: "ed" })),
            edUnderEc: set({ ...pub(ed, { kid: "a" }), kty: "EC" }, pub(ed, { kid: "ed" })),
            // Key material missing, of the wrong type or the wrong length.
            noX: set({ ...pub(p256, { kid: "x" }), x: undefined }),
            numX: set({ ...pub(p256, { kid: "x" }), x: 5 }),
            noY: set({ ...pub(p256, { kid: "x" }), y: undefined }),
            shortY: set({ ...pub(p256, { kid: "x" }), y: b64(Buffer.alloc(31, 1)) }),
            // The real point's 64 bytes, split 31 and 33: the whole point is the right length.
            skewY: (() => {
              const k = pub(p256, { kid: "x" })
              const xy = Buffer.concat([Buffer.from(k.x, "base64url"), Buffer.from(k.y, "base64url")])
              return set({ ...k, x: b64(xy.subarray(0, 31)), y: b64(xy.subarray(31)) })
            })(),
            p384ShortX: set({ ...pub(p384, { kid: "x" }), x: b64(Buffer.alloc(47, 1)) }),
            p384NoY: set({ ...pub(p384, { kid: "x" }), y: undefined }),
            p384ShortY: set({ ...pub(p384, { kid: "x" }), y: b64(Buffer.alloc(47, 1)) }),
            p256CoordsOnP384: set({ ...pub(p256, { kid: "x" }), crv: "P-384" }),
            edNoX: set({ ...pub(ed, { kid: "x" }), x: undefined }),
            rsaNoN: set({ ...pub(rsa, { kid: "x" }), n: undefined }),
            rsaNoE: set({ ...pub(rsa, { kid: "x" }), e: undefined }),
            rsaNumN: set({ ...pub(rsa, { kid: "x" }), n: 5 }),
            // An 8192-bit modulus is the most RSA takes; one bit more is refused.
            rsa8192: set({ kty: "RSA", kid: "x", e: "AQAB", n: b64(Buffer.alloc(1024, 0xff)) }),
            rsa8193: set({
              kty: "RSA",
              kid: "x",
              e: "AQAB",
              n: b64(Buffer.concat([Buffer.from([1]), Buffer.alloc(1024, 0xff)])),
            }),
            ...(() => {
              // A 2048-bit modulus that is 1 modulo every prime the ROCA
              // fingerprint reads, so it has the fingerprint.
              const primes = [
                2n,
                11n,
                13n,
                17n,
                19n,
                37n,
                53n,
                61n,
                71n,
                73n,
                79n,
                97n,
                103n,
                107n,
                109n,
                127n,
                151n,
                157n,
              ]
              const product = primes.reduce((a, p) => a * p, 1n)
              const n = ((3n << 2046n) / product) * product + 1n
              const weak = (extra) => ({
                kty: "RSA",
                e: "AQAB",
                n: b64(Buffer.from(n.toString(16), "hex")),
                ...extra,
              })
              return {
                roca: set(pub(rsa, { kid: "rsa" }), weak({ kid: "weak" })),
                rocaTwo: set(weak({ kid: "weak" }), weak({ kid: "other" })),
                rocaNoKid: set(weak({})),
                rocaRefused: set(weak({ kid: "refused" }), weak({ kid: "refused" })),
                rocaSkipped: set(pub(rsa, { kid: "rsa" }), weak({ kid: "skipped", use: "enc" })),
              }
            })(),
            none: set(),
            tooMany: set(...Array.from({ length: 65 }, (_, i) => pub(ed, { kid: `k${i}`, use: "enc" }))),
            maxKeys: set(...Array.from({ length: 64 }, (_, i) => pub(ed, { kid: `k${i}` }))),
          }
          docs.big = JSON.stringify({ keys: [pub(ed, { kid: "ed" })], pad: "x".repeat(65536) })
          const rsaKey = rsa.privateKey
          const tokens = {
            rs256: sign("RS256", rsaKey, { kid: "rsa" }, good),
            rs384: sign("RS384", rsaKey, { kid: "rsa384" }, good),
            rs512: sign("RS512", rsaKey, { kid: "rsa512" }, good),
            es256: sign("ES256", p256.privateKey, { kid: "p256" }, good),
            es384: sign("ES384", p384.privateKey, { kid: "p384" }, good),
            eddsa: sign("EdDSA", ed.privateKey, { kid: "ed" }, good),
            rs256On384: sign("RS256", rsaKey, { kid: "rsa384" }, good),
            hs256: sign(
              "HS256",
              Buffer.from(rsa.publicKey.export({ format: "pem", type: "spki" })),
              { kid: "rsa" },
              good
            ),
            none: sign("none", null, { kid: "rsa" }, good),
            wrongIss: sign("RS256", rsaKey, { kid: "rsa" }, claims({ iss: `${issuer}/` })),
            wrongAud: sign("RS256", rsaKey, { kid: "rsa" }, claims({ aud: "other" })),
            audArray: sign("RS256", rsaKey, { kid: "rsa" }, claims({ aud: ["x", "api"] })),
            audArrayMiss: sign("RS256", rsaKey, { kid: "rsa" }, claims({ aud: ["x", "y"] })),
            expired: sign("RS256", rsaKey, { kid: "rsa" }, claims({ exp: NOW - 61 })),
            expiredInLeeway: sign("RS256", rsaKey, { kid: "rsa" }, claims({ exp: NOW - 59 })),
            nbf: sign("RS256", rsaKey, { kid: "rsa" }, claims({ nbf: NOW + 61 })),
            nbfInLeeway: sign("RS256", rsaKey, { kid: "rsa" }, claims({ nbf: NOW + 59 })),
            noExp: sign("RS256", rsaKey, { kid: "rsa" }, { iss: issuer, aud: "api", iat: NOW }),
            noKid: sign("RS256", rsaKey, {}, good),
            unknownKid: sign("RS256", rsaKey, { kid: "nope" }, good),
            rotated: sign("RS256", rsa2.privateKey, { kid: "rsa2" }, good),
            tampered: `${sign("RS256", rsaKey, { kid: "rsa" }, good).slice(0, -4)}AAAA`,
            nonAscii: `${sign("RS256", rsaKey, { kid: "rsa" }, good)}é`,
            // Each code unit of this token's header is the signed one plus 0x100, so its low byte is
            // the signed byte, a base64url character: cut to a byte per unit, it reads as the signed
            // token. Natively each is two UTF-8 bytes, and without the guard the header is unreadable,
            // its kid none, and the refusal OIDC_ERR_KID_REQUIRED, not JWT_ERR_FORMAT.
            lowByte: (() => {
              const tk = sign("RS256", rsaKey, { kid: "rsa" }, good)
              const at = tk.indexOf(".")
              return (
                [...tk.slice(0, at)].map((c) => String.fromCharCode(0x100 + c.charCodeAt(0))).join("") +
                tk.slice(at)
              )
            })(),
            iatFuture: sign("RS256", rsaKey, { kid: "rsa" }, claims({ iat: NOW + 61 })),
            long: `${sign("RS256", rsaKey, { kid: "rsa" }, good)}${"A".repeat(8192)}`,
            longKid: sign("RS256", rsaKey, { kid: "k".repeat(300) }, good),
            kid256: sign("RS256", rsaKey, { kid: "k".repeat(256) }, good),
            kid257: sign("RS256", rsaKey, { kid: "k".repeat(257) }, good),
            numKid: sign("RS256", rsaKey, { kid: 7 }, good),
            emptyKid: sign("RS256", rsaKey, { kid: "" }, good),
          }
          const disc = (extra) => oidcDoc({ issuer, jwksUri: "https://keys.example/jwks", ...extra })
          const discovery = {
            ok: disc({}),
            slash: disc({ issuer: `${issuer}/` }),
            case: disc({ issuer: issuer.toUpperCase() }),
            httpJwks: disc({ jwksUri: "http://keys.example/jwks" }),
            loopJwks: disc({ jwksUri: "http://127.0.0.1:9/jwks" }),
            httpIssuer: oidcDoc({ issuer: "http://127.0.0.1:8080", jwksUri: "http://127.0.0.1:9/jwks" }),
            httpIssuerRemoteJwks: oidcDoc({
              issuer: "http://127.0.0.1:8080",
              jwksUri: "http://keys.example/jwks",
            }),
            userJwks: disc({ jwksUri: "https://u:p@keys.example/jwks" }),
            userOnlyJwks: disc({ jwksUri: "https://u@keys.example/jwks" }),
            passOnlyJwks: disc({ jwksUri: "https://:p@keys.example/jwks" }),
            emptyHostJwks: disc({ jwksUri: "https:///jwks" }),
            notUrlJwks: disc({ jwksUri: "keys" }),
            noJwks: oidcDoc({ issuer }),
            numIssuer: oidcDoc({ issuer: 1, jwksUri: "https://keys.example/jwks" }),
            array: "[]",
            upperHttpIssuer: oidcDoc({ issuer: "HTTP://127.0.0.1:8080", jwksUri: "http://127.0.0.1:9/jwks" }),
          }
          return { NOW, docs, tokens, discovery }
        }
        // The in-memory probe: every rule, with an injected clock and no network.
        const oidcProbe = (file, fx, issuer) => {
          const { NOW, docs, tokens, discovery } = fx
          const lit = (s) => JSON.stringify(s)
          const consts = []
          for (const [k, v] of Object.entries(docs)) {
            if (k !== "big") {
              consts.push(`const doc_${k}: string = ${lit(v)}`)
            }
          }
          for (const [k, v] of Object.entries(tokens)) {
            consts.push(`const tok_${k}: string = ${lit(v)}`)
          }
          for (const [k, v] of Object.entries(discovery)) {
            consts.push(`const disc_${k}: string = ${lit(v)}`)
          }
          const src = `import { Suite } from "nish/testing"
        import {
          JWT_ERR_ALG, JWT_ERR_AUDIENCE, JWT_ERR_CLAIMS, JWT_ERR_EXPIRED, JWT_ERR_FORMAT, JWT_ERR_IAT, JWT_ERR_ISSUER,
          JWT_ERR_NOT_YET, JWT_ERR_SIGNATURE, JWT_ERR_SIZE, JWT_OK,
        } from "nish/crypto/jwt"
        import {
          OIDC_DEFAULT_LIFETIME, OIDC_ERR_DUPLICATE_KID, OIDC_ERR_FETCH, OIDC_ERR_ISSUER, OIDC_ERR_JSON,
          OIDC_ERR_KEY, OIDC_ERR_KID_REQUIRED, OIDC_ERR_NO_KEYS, OIDC_ERR_PRIVATE, OIDC_ERR_SCHEME,
          OIDC_ERR_SIZE, OIDC_ERR_STALE, OIDC_ERR_TOO_MANY_KEYS, OIDC_ERR_UNKNOWN_KID, OIDC_MAX_JWKS_BYTES,
          OIDC_MAX_DISCOVERY_BYTES, OIDC_MAX_LIFETIME, OIDC_MIN_LIFETIME, OIDC_MIN_REFRESH_INTERVAL, OIDC_OK,
          OIDC_SKIPPED, OIDC_STALE_GRACE, OIDC_DEFAULT_TIMEOUT_MS, OidcKeySet, OidcKeys, OidcMetadata, OidcOptions,
          oidcDiscoveryUrl, oidcHttpOptions, oidcIssuerAllowed, oidcLifetime, oidcParseDiscovery, oidcParseJwks,
          oidcDiscover, oidcVerify,
        } from "nish/net/oidc"
        import { HttpOptions } from "nish/net/fetch"

        const ISSUER: string = ${lit(issuer)}
        const NOW: i64 = ${NOW}
        ${consts.join("\n")}

        const bytes = (text: string): u8[] => {
          const out: u8[] = []
          for (let i: i32 = 0; i < toI32(text.length); i += 1) {
            out.push(toU8(text.charCodeAt(i)))
          }
          return out
        }

        /** \`prefix\`, then \`n\` x's, then \`suffix\`. */
        const padded = (prefix: string, n: i32, suffix: string): u8[] => {
          const out: u8[] = bytes(prefix)
          for (let i: i32 = 0; i < n; i += 1) {
            out.push(toU8(120))
          }
          for (const b of bytes(suffix)) {
            out.push(b)
          }
          return out
        }

        const jwks = (doc: string): i32 => oidcParseJwks(bytes(doc)).error

        /** The fetch options for a \`timeoutMs\` of \`ms\` and a 4096-byte bound. */
        const fetchOptions = (ms: i32): HttpOptions => {
          const x: OidcOptions = new OidcOptions()
          x.timeoutMs = ms
          return oidcHttpOptions(x, 4096, null)
        }

        const keysWith = (doc: string, now: i64): OidcKeys => {
          const keys: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), new OidcOptions())
          keys.refreshWith(bytes(doc), null, now)
          return keys
        }

        export const main = (): i32 => {
          const t: Suite = new Suite("oidc")
          const o: OidcOptions = new OidcOptions()
          const loop: OidcOptions = new OidcOptions()
          loop.allowLoopbackHttp = true

          // Discovery.
          t.eqStr("discovery url", oidcDiscoveryUrl(ISSUER), ISSUER + "/.well-known/openid-configuration")
          t.eqStr("discovery url, trailing slash", oidcDiscoveryUrl(ISSUER + "/"), ISSUER + "/.well-known/openid-configuration")
          t.eqI32("discovery ok", oidcParseDiscovery(ISSUER, bytes(disc_ok), o).error, OIDC_OK)
          t.eqStr("discovery jwks_uri", oidcParseDiscovery(ISSUER, bytes(disc_ok), o).jwksUri, "https://keys.example/jwks")
          t.eqI32("issuer: trailing slash differs", oidcParseDiscovery(ISSUER, bytes(disc_slash), o).error, OIDC_ERR_ISSUER)
          t.eqI32("issuer: case differs", oidcParseDiscovery(ISSUER, bytes(disc_case), o).error, OIDC_ERR_ISSUER)
          t.eqI32("jwks_uri http refused", oidcParseDiscovery(ISSUER, bytes(disc_httpJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri loopback http refused by default", oidcParseDiscovery(ISSUER, bytes(disc_loopJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri http under an https issuer refused even with the option", oidcParseDiscovery(ISSUER, bytes(disc_loopJwks), loop).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri loopback http under a loopback http issuer", oidcParseDiscovery("http://127.0.0.1:8080", bytes(disc_httpIssuer), loop).error, OIDC_OK)
          t.eqI32("jwks_uri http to a remote host under an http issuer refused", oidcParseDiscovery("http://127.0.0.1:8080", bytes(disc_httpIssuerRemoteJwks), loop).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri http to a remote host refused even with the option", oidcParseDiscovery(ISSUER, bytes(disc_httpJwks), loop).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri userinfo refused", oidcParseDiscovery(ISSUER, bytes(disc_userJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri user without password refused", oidcParseDiscovery(ISSUER, bytes(disc_userOnlyJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri password without user refused", oidcParseDiscovery(ISSUER, bytes(disc_passOnlyJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri empty host refused", oidcParseDiscovery(ISSUER, bytes(disc_emptyHostJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("jwks_uri not a URL refused", oidcParseDiscovery(ISSUER, bytes(disc_notUrlJwks), o).error, OIDC_ERR_SCHEME)
          t.eqI32("no jwks_uri", oidcParseDiscovery(ISSUER, bytes(disc_noJwks), o).error, OIDC_ERR_JSON)
          t.eqI32("issuer not a string", oidcParseDiscovery(ISSUER, bytes(disc_numIssuer), o).error, OIDC_ERR_JSON)
          t.eqI32("discovery not an object", oidcParseDiscovery(ISSUER, bytes(disc_array), o).error, OIDC_ERR_JSON)
          t.eqI32("discovery over the bound", oidcParseDiscovery(ISSUER, padded("{\\"pad\\":\\"", OIDC_MAX_DISCOVERY_BYTES, "\\"}"), o).error, OIDC_ERR_SIZE)
          t.eqI32("discovery at the bound is read", oidcParseDiscovery(ISSUER, padded("{\\"pad\\":\\"", OIDC_MAX_DISCOVERY_BYTES - 10, "\\"}"), o).error, OIDC_ERR_JSON)
          t.ok("issuer http refused", !oidcIssuerAllowed("http://idp.example", o))
          t.ok("issuer loopback http refused by default", !oidcIssuerAllowed("http://127.0.0.1:8080", o))
          t.ok("issuer loopback http with the option", oidcIssuerAllowed("http://127.0.0.1:8080", loop))
          t.ok("issuer localhost http with the option", oidcIssuerAllowed("http://localhost:8080", loop))
          t.ok("issuer ::1 http with the option", oidcIssuerAllowed("http://[::1]:8080", loop))
          t.ok("issuer ::1 http refused by default", !oidcIssuerAllowed("http://[::1]:8080", o))
          t.ok("issuer remote http refused with the option", !oidcIssuerAllowed("http://idp.example", loop))
          t.ok("issuer userinfo refused", !oidcIssuerAllowed("https://u@idp.example", o))
          t.ok("issuer uppercase scheme", oidcIssuerAllowed("HTTPS://idp.example", o))
          t.ok("issuer query refused", !oidcIssuerAllowed("https://idp.example?a=1", o))
          t.ok("issuer fragment refused", !oidcIssuerAllowed("https://idp.example#a", o))
          t.ok("issuer https", oidcIssuerAllowed("https://idp.example/tenant", o))
          t.eqI32("issuer refused before parsing", oidcParseDiscovery("http://idp.example", bytes(disc_ok), o).error, OIDC_ERR_SCHEME)
          t.ok("issuer of another scheme refused with the option", !oidcIssuerAllowed("ftp://127.0.0.1", loop))
          t.eqI32("jwks_uri loopback http under an uppercase HTTP issuer", oidcParseDiscovery("HTTP://127.0.0.1:8080", bytes(disc_upperHttpIssuer), loop).error, OIDC_OK)
          t.eqI32("discover refuses the issuer before fetching", oidcDiscover("http://127.0.0.1:1", o).error, OIDC_ERR_SCHEME)
          t.eqI32("timeoutMs default", new OidcOptions().timeoutMs, OIDC_DEFAULT_TIMEOUT_MS)

          // The key set.
          const all: OidcKeySet = oidcParseJwks(bytes(doc_all))
          t.eqI32("jwks all", all.error, OIDC_OK)
          t.eqI32("jwks all count", all.count(), 6)
          t.ok("jwks find p256", all.find("p256") !== null)
          t.ok("jwks find is exact", all.find("P256") === null)
          const skips: OidcKeySet = oidcParseJwks(bytes(doc_skips))
          t.eqI32("enc, unknown kty, PS256, unknown crv skipped", skips.error, OIDC_OK)
          t.eqI32("only the signing key taken", skips.count(), 1)
          t.ok("the signing key is ed", skips.find("ed") !== null)
          t.eqI32("oct without k skipped", oidcParseJwks(bytes(doc_octSkip)).count(), 1)
          t.eqI32("oct with k refused", jwks(doc_octSecret), OIDC_ERR_PRIVATE)
          t.eqI32("private EC key refused", jwks(doc_private), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member refused", jwks(doc_privateRsa), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member q refused", jwks(doc_privateQ), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member dp refused", jwks(doc_privateDp), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member dq refused", jwks(doc_privateDq), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member qi refused", jwks(doc_privateQi), OIDC_ERR_PRIVATE)
          t.eqI32("private RSA member oth refused", jwks(doc_privateOth), OIDC_ERR_PRIVATE)
          t.eqI32("ES256 on an RSA key carrying P-256 coordinates refused", jwks(doc_algEsOnRsaWithEc), OIDC_ERR_KEY)
          t.eqI32("RS256 on a P-256 key carrying an RSA modulus refused", jwks(doc_algRsaOnEcWithRsa), OIDC_ERR_KEY)
          t.eqI32("RS256 on an EC key refused", jwks(doc_algRsaOnEc), OIDC_ERR_KEY)
          t.eqI32("ES256 on an RSA key refused", jwks(doc_algEsOnRsa), OIDC_ERR_KEY)
          t.eqI32("ES384 on a P-256 key refused", jwks(doc_algEs384OnP256), OIDC_ERR_KEY)
          t.eqI32("EdDSA on a P-256 key refused", jwks(doc_algEdOnP256), OIDC_ERR_KEY)
          t.eqI32("HS256 on an RSA key refused", jwks(doc_algHs), OIDC_ERR_KEY)
          t.eqI32("EdDSA on X25519 refused", jwks(doc_algEdOnUnknownCrv), OIDC_ERR_KEY)
          t.eqI32("X25519 without alg skipped", oidcParseJwks(bytes(doc_unknownCrvNoAlg)).count(), 1)
          t.eqI32("duplicate kid refused", jwks(doc_dupKid), OIDC_ERR_DUPLICATE_KID)
          t.eqI32("two keys without kid refused", jwks(doc_dupNoKid), OIDC_ERR_DUPLICATE_KID)
          t.eqI32("a skipped key does not collide", jwks(doc_dupSkipped), OIDC_OK)
          t.eqI32("RSA-1024 refused", jwks(doc_smallRsa), OIDC_ERR_KEY)
          t.eqI32("short EC coordinate refused", jwks(doc_badX), OIDC_ERR_KEY)
          t.eqI32("short Ed25519 key refused", jwks(doc_badEd), OIDC_ERR_KEY)
          t.eqI32("no kty", jwks(doc_noKty), OIDC_ERR_JSON)
          t.eqI32("alg not a string", jwks(doc_algNotString), OIDC_ERR_JSON)
          t.eqI32("entry not an object", jwks(doc_entryNotObject), OIDC_ERR_JSON)
          t.eqI32("keys not an array", jwks(doc_keysNotArray), OIDC_ERR_JSON)
          t.eqI32("not JSON", jwks(doc_notJson), OIDC_ERR_JSON)
          t.eqI32("kid over OIDC_MAX_KID refused", jwks(doc_longKid), OIDC_ERR_KEY)
          t.eqI32("kid at OIDC_MAX_KID", jwks(doc_maxKid), OIDC_OK)
          t.eqI32("kid with a control byte refused", jwks(doc_ctlKid), OIDC_ERR_KEY)
          t.eqI32("empty kid refused", jwks(doc_emptyKid), OIDC_ERR_KEY)
          t.eqI32("kid with 0x7f refused", jwks(doc_delKid), OIDC_ERR_KEY)
          t.eqI32("kid with a non-ASCII byte refused", jwks(doc_utf8Kid), OIDC_ERR_KEY)
          t.eqI32("kid with 0x1f refused", jwks(doc_kid31), OIDC_ERR_KEY)
          t.eqI32("kid of a space (0x20)", jwks(doc_kid32), OIDC_OK)
          t.eqI32("kid of a tilde (0x7e)", jwks(doc_kid126), OIDC_OK)
          t.eqI32("enc entry with a private member refused", jwks(doc_encPrivate), OIDC_ERR_PRIVATE)
          t.eqI32("enc entry with a bad kid refused", jwks(doc_encBadKid), OIDC_ERR_KEY)
          t.eqI32("kty not a string refused", jwks(doc_ktyNotString), OIDC_ERR_JSON)
          t.eqI32("use not a string refused", jwks(doc_useNotString), OIDC_ERR_JSON)
          t.eqI32("kid not a string refused", jwks(doc_kidNotString), OIDC_ERR_JSON)
          t.eqI32("crv not a string refused", jwks(doc_crvNotString), OIDC_ERR_JSON)
          for (const doc of [doc_opsVerify, doc_opsSignVerify, doc_opsSigVerify, doc_opsVerifyOther]) {
            const kept: OidcKeySet = oidcParseJwks(bytes(doc))
            t.eqI32("key_ops with verify: set taken", kept.error, OIDC_OK)
            t.ok("key_ops with verify: key taken", kept.count() === 2 && kept.find("a") !== null)
          }
          for (const doc of [
            doc_opsEncrypt,
            doc_opsEncryptAlg,
            doc_opsSign,
            doc_opsEmpty,
            doc_opsCase,
            doc_opsSigEncrypt,
            doc_opsEncVerify,
          ]) {
            const without: OidcKeySet = oidcParseJwks(bytes(doc))
            t.eqI32("key_ops without verify, or use enc: set taken", without.error, OIDC_OK)
            t.ok("key_ops without verify, or use enc: key skipped", without.count() === 1 && without.find("a") === null)
          }
          t.eqI32("key_ops a string refused", jwks(doc_opsString), OIDC_ERR_JSON)
          t.eqI32("key_ops null refused", jwks(doc_opsNull), OIDC_ERR_JSON)
          t.eqI32("key_ops an object refused", jwks(doc_opsObject), OIDC_ERR_JSON)
          t.eqI32("key_ops holding a number refused", jwks(doc_opsNumber), OIDC_ERR_JSON)
          t.eqI32("key_ops naming verify twice refused", jwks(doc_opsTwice), OIDC_ERR_JSON)
          t.eqI32("key_ops naming sign twice refused", jwks(doc_opsTwiceApart), OIDC_ERR_JSON)
          t.eqI32("a malformed key_ops refused whatever the use", jwks(doc_opsEncBad), OIDC_ERR_JSON)
          t.eqI32("a set whose only key may not verify", jwks(doc_opsOnly), OIDC_ERR_NO_KEYS)
          t.eqI32("HS384 on an RSA key refused", jwks(doc_algHs384), OIDC_ERR_KEY)
          t.eqI32("HS512 on an RSA key refused", jwks(doc_algHs512), OIDC_ERR_KEY)
          for (const doc of [doc_p256UnderOkp, doc_p384UnderOkp, doc_edUnderEc]) {
            const under: OidcKeySet = oidcParseJwks(bytes(doc))
            t.eqI32("a crv under the wrong kty: set taken", under.error, OIDC_OK)
            t.ok("a crv under the wrong kty: key skipped", under.count() === 1 && under.find("a") === null)
          }
          t.eqI32("P-256 without x refused", jwks(doc_noX), OIDC_ERR_KEY)
          t.eqI32("P-256 x not a string refused", jwks(doc_numX), OIDC_ERR_KEY)
          t.eqI32("P-256 without y refused", jwks(doc_noY), OIDC_ERR_KEY)
          t.eqI32("P-256 short y refused", jwks(doc_shortY), OIDC_ERR_KEY)
          t.eqI32("P-256 x short and y long by one byte refused", jwks(doc_skewY), OIDC_ERR_KEY)
          t.eqI32("P-384 short x refused", jwks(doc_p384ShortX), OIDC_ERR_KEY)
          t.eqI32("P-384 without y refused", jwks(doc_p384NoY), OIDC_ERR_KEY)
          t.eqI32("P-384 short y refused", jwks(doc_p384ShortY), OIDC_ERR_KEY)
          t.eqI32("P-256 coordinates named P-384 refused", jwks(doc_p256CoordsOnP384), OIDC_ERR_KEY)
          t.eqI32("Ed25519 without x refused", jwks(doc_edNoX), OIDC_ERR_KEY)
          t.eqI32("RSA without n refused", jwks(doc_rsaNoN), OIDC_ERR_KEY)
          t.eqI32("RSA without e refused", jwks(doc_rsaNoE), OIDC_ERR_KEY)
          t.eqI32("RSA n not a string refused", jwks(doc_rsaNumN), OIDC_ERR_KEY)
          t.eqI32("RSA-8192 taken", jwks(doc_rsa8192), OIDC_OK)
          t.eqI32("RSA-8193 refused", jwks(doc_rsa8193), OIDC_ERR_KEY)
          t.ok("an empty kid finds no key", oidcParseJwks(bytes(doc_one)).find("") === null)
          t.eqI32("empty set", jwks(doc_none), OIDC_ERR_NO_KEYS)
          t.eqI32("over OIDC_MAX_KEYS entries refused", jwks(doc_tooMany), OIDC_ERR_TOO_MANY_KEYS)
          t.eqI32("OIDC_MAX_KEYS entries", jwks(doc_maxKeys), OIDC_OK)
          t.eqI32("set over the bound", oidcParseJwks(padded("{\\"keys\\":[],\\"pad\\":\\"", OIDC_MAX_JWKS_BYTES, "\\"}")).error, OIDC_ERR_SIZE)
          t.eqI32("set at the bound is read", oidcParseJwks(padded("{\\"keys\\":[],\\"pad\\":\\"", OIDC_MAX_JWKS_BYTES - 20, "\\"}")).error, OIDC_ERR_NO_KEYS)

          // The fetch options: every wait bounded by timeoutMs, or the default for 0 or less.
          const h: HttpOptions = fetchOptions(250)
          t.eqI32("connect timeout", h.connectTimeoutMs, 250)
          t.eqI32("read timeout", h.readTimeoutMs, 250)
          t.eqI32("total timeout", h.totalTimeoutMs, 250)
          t.ok("no redirect followed", !h.followRedirects)
          t.eqI64("body bounded", h.maxBodyBytes, toI64(4096))
          t.ok("no outbound policy when none is given", h.outbound === null)
          for (const ms of [0, -5]) {
            const d: HttpOptions = fetchOptions(ms)
            t.eqI32(\`connect timeout default for \${ms}\`, d.connectTimeoutMs, OIDC_DEFAULT_TIMEOUT_MS)
            t.eqI32(\`read timeout default for \${ms}\`, d.readTimeoutMs, OIDC_DEFAULT_TIMEOUT_MS)
            t.eqI32(\`total timeout default for \${ms}\`, d.totalTimeoutMs, OIDC_DEFAULT_TIMEOUT_MS)
          }

          // Lifetime.
          t.eqI64("no cache-control", oidcLifetime(null), OIDC_DEFAULT_LIFETIME)
          t.eqI64("max-age taken", oidcLifetime("public, max-age=7200"), toI64(7200))
          t.eqI64("max-age case", oidcLifetime("Max-Age=7200"), toI64(7200))
          t.eqI64("max-age clamped low", oidcLifetime("max-age=0"), OIDC_MIN_LIFETIME)
          t.eqI64("max-age clamped high", oidcLifetime("max-age=31536000"), OIDC_MAX_LIFETIME)
          t.eqI64("max-age too long a number", oidcLifetime("max-age=99999999999999999999"), OIDC_MAX_LIFETIME)
          t.eqI64("max-age that wraps 2^64 to a small number", oidcLifetime("max-age=18446744073709551916"), OIDC_MAX_LIFETIME)
          t.eqI64("max-age not a number", oidcLifetime("max-age=soon"), OIDC_DEFAULT_LIFETIME)
          t.eqI64("max-age empty", oidcLifetime("max-age="), OIDC_DEFAULT_LIFETIME)
          t.eqI64("max-age, space before =", oidcLifetime("max-age =7200"), toI64(7200))
          t.eqI64("max-age, space after =", oidcLifetime("max-age= 7200"), toI64(7200))
          t.eqI64("max-age with a sign", oidcLifetime("max-age=+7200"), OIDC_DEFAULT_LIFETIME)
          t.eqI64("max-age with a byte below 0 after the digits", oidcLifetime("max-age=700/"), OIDC_DEFAULT_LIFETIME)
          t.eqI64("max-age with a byte above 9 after the digits", oidcLifetime("max-age=700:"), OIDC_DEFAULT_LIFETIME)
          t.eqI64("s-maxage ignored", oidcLifetime("s-maxage=7200"), OIDC_DEFAULT_LIFETIME)
          t.eqI64("no-store", oidcLifetime("no-store"), OIDC_DEFAULT_LIFETIME)

          // Verification.
          const k: OidcKeys = keysWith(doc_all, NOW)
          t.eqI32("RS256", oidcVerify(k, tok_rs256, "api", NOW), JWT_OK)
          t.contains("claims after OK", k.claimsText(), "\\"sub\\":\\"u1\\"")
          t.eqI32("RS384", oidcVerify(k, tok_rs384, "api", NOW), JWT_OK)
          t.eqI32("RS512", oidcVerify(k, tok_rs512, "api", NOW), JWT_OK)
          t.eqI32("ES256, alg from the key", oidcVerify(k, tok_es256, "api", NOW), JWT_OK)
          t.eqI32("ES384", oidcVerify(k, tok_es384, "api", NOW), JWT_OK)
          t.eqI32("EdDSA", oidcVerify(k, tok_eddsa, "api", NOW), JWT_OK)
          t.eqI32("RS256 token on an RS384 key", oidcVerify(k, tok_rs256On384, "api", NOW), JWT_ERR_ALG)
          t.eqI32("HS256 with the public key as secret", oidcVerify(k, tok_hs256, "api", NOW), JWT_ERR_ALG)
          t.eqI32("alg none", oidcVerify(k, tok_none, "api", NOW), JWT_ERR_ALG)
          t.eqI32("tampered", oidcVerify(k, tok_tampered, "api", NOW), JWT_ERR_SIGNATURE)
          t.eqI32("a non-ASCII token refused", oidcVerify(k, tok_nonAscii, "api", NOW), JWT_ERR_FORMAT)
          t.eqI32("a code unit above 0x7f whose low byte is base64url refused", oidcVerify(k, tok_lowByte, "api", NOW), JWT_ERR_FORMAT)
          t.eqI32("wrong iss", oidcVerify(k, tok_wrongIss, "api", NOW), JWT_ERR_ISSUER)
          t.eqI32("wrong aud", oidcVerify(k, tok_wrongAud, "api", NOW), JWT_ERR_AUDIENCE)
          t.eqI32("aud array holds it", oidcVerify(k, tok_audArray, "api", NOW), JWT_OK)
          t.eqI32("aud array lacks it", oidcVerify(k, tok_audArrayMiss, "api", NOW), JWT_ERR_AUDIENCE)
          t.eqI32("another audience", oidcVerify(k, tok_rs256, "other", NOW), JWT_ERR_AUDIENCE)
          t.eqI32("expired past leeway", oidcVerify(k, tok_expired, "api", NOW), JWT_ERR_EXPIRED)
          t.eqI32("expired within leeway", oidcVerify(k, tok_expiredInLeeway, "api", NOW), JWT_OK)
          t.eqI32("nbf past leeway", oidcVerify(k, tok_nbf, "api", NOW), JWT_ERR_NOT_YET)
          t.eqI32("nbf within leeway", oidcVerify(k, tok_nbfInLeeway, "api", NOW), JWT_OK)
          t.eqI32("no exp", oidcVerify(k, tok_noExp, "api", NOW), JWT_ERR_CLAIMS)
          t.eqI32("no kid, several keys", oidcVerify(k, tok_noKid, "api", NOW), OIDC_ERR_KID_REQUIRED)
          t.eqI32("unknown kid", oidcVerify(k, tok_unknownKid, "api", NOW), OIDC_ERR_UNKNOWN_KID)
          const solo: OidcKeys = keysWith(doc_one, NOW)
          t.eqI32("an empty kid is unknown, even against one key", oidcVerify(solo, tok_emptyKid, "api", NOW), OIDC_ERR_UNKNOWN_KID)
          t.ok("an empty kid marks the set as wanted", solo.due(NOW + OIDC_MIN_REFRESH_INTERVAL))
          const known: OidcKeys = keysWith(doc_all, NOW)
          t.eqI32("a known kid verifies", oidcVerify(known, tok_rs256, "api", NOW), JWT_OK)
          t.ok("a known kid does not mark the set as wanted", !known.due(NOW + OIDC_MIN_REFRESH_INTERVAL + toI64(1)))
          const atMax: OidcOptions = new OidcOptions()
          atMax.maxToken = ${tokens.rs256.length}
          const km: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), atMax)
          km.refreshWith(bytes(doc_all), null, NOW)
          t.eqI32("a token of maxToken bytes", oidcVerify(km, tok_rs256, "api", NOW), JWT_OK)
          const belowMax: OidcOptions = new OidcOptions()
          belowMax.maxToken = ${tokens.rs256.length - 1}
          const kb: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), belowMax)
          kb.refreshWith(bytes(doc_all), null, NOW)
          t.eqI32("a token one byte over maxToken", oidcVerify(kb, tok_rs256, "api", NOW), JWT_ERR_SIZE)
          const strict: OidcOptions = new OidcOptions()
          strict.leeway = toI64(0)
          const ks: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), strict)
          ks.refreshWith(bytes(doc_all), null, NOW)
          t.eqI32("leeway 0 is taken", oidcVerify(ks, tok_expiredInLeeway, "api", NOW), JWT_ERR_EXPIRED)
          t.eqI32("a kid over OIDC_MAX_KID reads as none", oidcVerify(k, tok_longKid, "api", NOW), OIDC_ERR_KID_REQUIRED)
          t.eqI32("a kid of OIDC_MAX_KID bytes is read", oidcVerify(k, tok_kid256, "api", NOW), OIDC_ERR_UNKNOWN_KID)
          t.eqI32("a kid of OIDC_MAX_KID + 1 bytes reads as none", oidcVerify(k, tok_kid257, "api", NOW), OIDC_ERR_KID_REQUIRED)
          t.eqI32("a kid that is not a string reads as none", oidcVerify(k, tok_numKid, "api", NOW), OIDC_ERR_KID_REQUIRED)
          t.eqI32("over maxToken", oidcVerify(k, tok_long, "api", NOW), JWT_ERR_SIZE)
          t.eqI32("claims cleared after a refusal", toI32(k.claimsText().length), 0)
          // Every refusal leaves no claims behind, whether decided before the verifier runs or inside
          // it: each follows an accepted token that carries exp, nbf and iat, and every one is cleared.
          const refusals: string[] = [
            "oversize", "kid required", "unknown kid", "stale", "wrong aud", "wrong iss", "expired",
            "not yet", "iat in the future", "a code unit above 0x7f",
          ]
          const refused: string[] = [
            tok_long, tok_noKid, tok_unknownKid, tok_rs256, tok_wrongAud, tok_wrongIss, tok_expired,
            tok_nbf, tok_iatFuture, tok_lowByte,
          ]
          const codes: i32[] = [
            JWT_ERR_SIZE, OIDC_ERR_KID_REQUIRED, OIDC_ERR_UNKNOWN_KID, OIDC_ERR_STALE, JWT_ERR_AUDIENCE, JWT_ERR_ISSUER, JWT_ERR_EXPIRED,
            JWT_ERR_NOT_YET, JWT_ERR_IAT, JWT_ERR_FORMAT,
          ]
          for (let i: i32 = 0; i < 10; i += 1) {
            const name: string = refusals[i]
            t.eqI32(\`accept before \${name}\`, oidcVerify(k, tok_nbfInLeeway, "api", NOW), JWT_OK)
            t.ok(\`exp, nbf and iat set before \${name}\`, k.verifier.hasExp && k.verifier.hasNbf && k.verifier.hasIat)
            const at: i64 = i === 3 ? NOW + OIDC_DEFAULT_LIFETIME + OIDC_STALE_GRACE : NOW
            t.eqI32(\`\${name} after an accept\`, oidcVerify(k, refused[i], "api", at), codes[i])
            t.eqStr(\`no claims after \${name}\`, k.claimsText(), "")
            t.ok(\`no exp after \${name}\`, !k.verifier.hasExp)
            t.ok(\`no nbf after \${name}\`, !k.verifier.hasNbf)
            t.ok(\`no iat after \${name}\`, !k.verifier.hasIat)
            t.eqI64(\`exp 0 after \${name}\`, k.verifier.exp, toI64(0))
            t.eqI64(\`nbf 0 after \${name}\`, k.verifier.nbf, toI64(0))
            t.eqI64(\`iat 0 after \${name}\`, k.verifier.iat, toI64(0))
          }
          // An accepted token's claims are its own: one without nbf, after one with it, leaves none.
          t.eqI32("accept with nbf", oidcVerify(k, tok_nbfInLeeway, "api", NOW), JWT_OK)
          t.eqI32("accept without nbf after one with it", oidcVerify(k, tok_rs256, "api", NOW), JWT_OK)
          t.ok("no nbf left from the token before", !k.verifier.hasNbf)
          const one: OidcKeys = keysWith(doc_one, NOW)
          t.eqI32("no kid, one key", oidcVerify(one, tok_noKid, "api", NOW), JWT_OK)
          const never: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), o)
          t.eqI32("no set yet", oidcVerify(never, tok_rs256, "api", NOW), OIDC_ERR_STALE)

          // Rotation: the clock is a parameter.
          const r: OidcKeys = keysWith(doc_rsaOnly, NOW)
          const fresh: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), o)
          t.ok("never tried: due", fresh.due(NOW))
          t.ok("never tried: due near 0", fresh.due(toI64(10)))
          t.ok("never tried: due at any time", fresh.due(toI64(-5)))
          t.ok("no set: not usable", !fresh.usable(toI64(-1)))
          t.ok("fresh after taking", !r.due(NOW + toI64(10)))
          t.eqI32("not due while fresh", r.refreshWith(bytes(doc_rotated), null, NOW + toI64(100)), OIDC_SKIPPED)
          t.eqI32("rotated token, unknown kid", oidcVerify(r, tok_rotated, "api", NOW + toI64(100)), OIDC_ERR_UNKNOWN_KID)
          t.ok("an unknown kid makes a refresh due", r.due(NOW + toI64(100)))
          t.ok("but not inside the minimum interval", !r.due(NOW + OIDC_MIN_REFRESH_INTERVAL - toI64(1)))
          t.eqI32("refresh after an unknown kid", r.refreshWith(bytes(doc_rotated), null, NOW + toI64(100)), OIDC_OK)
          t.ok("the refreshed set is no longer wanted", !r.due(NOW + toI64(100) + OIDC_MIN_REFRESH_INTERVAL))
          t.eqI32("rotated token verifies", oidcVerify(r, tok_rotated, "api", NOW + toI64(100)), JWT_OK)
          t.eqI32("removed key stops verifying", oidcVerify(r, tok_rs256, "api", NOW + toI64(100)), OIDC_ERR_UNKNOWN_KID)
          t.eqI32("unknown kid again: one refresh per interval", r.refreshWith(bytes(doc_rsaOnly), null, NOW + toI64(130)), OIDC_SKIPPED)
          t.eqI32("unknown kid after the interval", r.refreshWith(bytes(doc_rsaOnly), null, NOW + toI64(160)), OIDC_OK)
          t.eqI32("a refused set keeps the last", r.refreshWith(bytes(doc_dupKid), null, NOW + toI64(160) + OIDC_DEFAULT_LIFETIME), OIDC_ERR_DUPLICATE_KID)
          t.ok("last good set still verifies", r.key("rsa", NOW + toI64(160) + OIDC_DEFAULT_LIFETIME) !== null)
          t.eqI32("a failed fetch keeps the last", r.refreshWith(null, null, NOW + toI64(400) + OIDC_DEFAULT_LIFETIME), OIDC_ERR_FETCH)
          t.eqI32("lastError", r.lastError, OIDC_ERR_FETCH)
          const back: OidcKeys = keysWith(doc_rsaOnly, NOW)
          t.eqI32("a refused set after a good one", back.refreshWith(bytes(doc_dupKid), null, NOW + OIDC_DEFAULT_LIFETIME), OIDC_ERR_DUPLICATE_KID)
          t.eqI32("a refused set: lastError", back.lastError, OIDC_ERR_DUPLICATE_KID)
          t.eqI32("a set taken after a failure", back.refreshWith(bytes(doc_rsaOnly), null, NOW + OIDC_DEFAULT_LIFETIME + OIDC_MIN_REFRESH_INTERVAL), OIDC_OK)
          t.eqI32("a set taken after a failure: lastError", back.lastError, OIDC_OK)
          const hard: i64 = NOW + toI64(160) + OIDC_DEFAULT_LIFETIME + OIDC_STALE_GRACE
          t.ok("usable just before the hard expiry", r.usable(hard - toI64(1)))
          t.ok("not usable at the hard expiry", !r.usable(hard))
          t.ok("no key at the hard expiry", r.key("rsa", hard) === null)
          t.eqI32("stale past the hard expiry", oidcVerify(r, tok_rs256, "api", hard), OIDC_ERR_STALE)
          // A key with the ROCA weakness (CVE-2017-15361) is taken and named. The
          // lines the refreshes write to standard error are checked by the caller.
          const weakIn = (doc: string): string => {
            const set: OidcKeySet = oidcParseJwks(bytes(doc))
            return \`\${set.error}/\${set.count()}: \${set.weakKids.join(",")}\`
          }
          t.eqStr("a weak RSA key beside an ordinary one", weakIn(doc_roca), \`\${OIDC_OK}/2: weak\`)
          t.eqStr("two weak RSA keys", weakIn(doc_rocaTwo), \`\${OIDC_OK}/2: weak,other\`)
          t.eqStr("a weak RSA key that is not taken", weakIn(doc_rocaSkipped), \`\${OIDC_OK}/1: \`)
          t.eqI32("no weak key among ordinary ones", toI32(oidcParseJwks(bytes(doc_all)).weakKids.length), 0)
          t.eqI32("a weak RSA key without a kid", toI32(oidcParseJwks(bytes(doc_rocaNoKid)).weakKids.length), 1)
          const LATER: i64 = OIDC_DEFAULT_LIFETIME + OIDC_MIN_REFRESH_INTERVAL
          const w: OidcKeys = keysWith(doc_roca, NOW)
          t.ok("a weak RSA key is used", w.key("weak", NOW) !== null)
          t.eqI32("the weak key again", w.refreshWith(bytes(doc_roca), null, NOW + LATER), OIDC_OK)
          t.eqI32("a refused set of weak keys", w.refreshWith(bytes(doc_rocaRefused), null, NOW + LATER * toI64(2)), OIDC_ERR_DUPLICATE_KID)
          t.eqI32("the weak key after a refused set", w.refreshWith(bytes(doc_roca), null, NOW + LATER * toI64(3)), OIDC_OK)
          t.eqI32("the weak key gone", w.refreshWith(bytes(doc_rsaOnly), null, NOW + LATER * toI64(4)), OIDC_OK)
          t.eqI32("the weak key back", w.refreshWith(bytes(doc_roca), null, NOW + LATER * toI64(5)), OIDC_OK)
          t.eqI32("another weak key beside it", w.refreshWith(bytes(doc_rocaTwo), null, NOW + LATER * toI64(6)), OIDC_OK)
          t.ok("a weak RSA key without a kid is used", keysWith(doc_rocaNoKid, NOW).usable(NOW))
          const m: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_OK, ISSUER, "https://keys.example/jwks"), o)
          m.refreshWith(bytes(doc_rsaOnly), "max-age=600", NOW)
          t.ok("max-age sets the lifetime", !m.due(NOW + toI64(599)))
          t.ok("due at max-age", m.due(NOW + toI64(600)))
          t.ok("a known kid does not make a refresh due", m.key("rsa", NOW + toI64(1)) !== null && !m.due(NOW + toI64(1)))
          t.ok("an unknown kid inside the interval", m.key("gone", NOW + toI64(1)) === null && !m.due(NOW + toI64(1)))
          t.ok("a clock stepped back does not block a refresh", m.due(NOW - toI64(1000)))
          const failed: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_ERR_ISSUER, "", ""), o)
          const failedWith: OidcKeys = new OidcKeys(new OidcMetadata(OIDC_ERR_ISSUER, "", ""), o)
          t.eqI32("refreshWith after failed discovery", failedWith.refreshWith(bytes(doc_rsaOnly), null, NOW), OIDC_ERR_ISSUER)
          t.eqI32("refreshWith after failed discovery: lastError", failedWith.lastError, OIDC_ERR_ISSUER)
          t.ok("failed discovery takes no set", !failedWith.usable(NOW))
          t.eqI32("refresh after failed discovery", failed.refresh(NOW), OIDC_ERR_ISSUER)
          t.eqI32("refresh after failed discovery: lastError", failed.lastError, OIDC_ERR_ISSUER)
          t.eqI32("failed discovery: rate-limited", failed.refresh(NOW + toI64(1)), OIDC_SKIPPED)
          return t.done()
        }
        `
          fs.writeFileSync(file, src)
        }
        const failureLines = (r) =>
          `exit ${r.status}${r.error ? ` (${r.error.message})` : ""}\n${(r.stdout || "")
            .split("\n")
            .filter((l) => !l.startsWith("PASS"))
            .join("\n")}${r.stderr || ""}`
        const memory = path.join(oidcDir, "memory.ts")
        oidcProbe(memory, oidcFixtures("https://idp.example/tenant"), "https://idp.example/tenant")
        const mem = spawnNish(["run", memory], { encoding: "utf8", timeout: 120000 })
        check(
          "std/net/oidc: discovery, the key set, rotation and verification, in memory",
          mem.status === 0 && mem.stdout.includes(" 0 failed"),
          failureLines(mem)
        )
        // One line when a weak key first comes, or comes back; none for a repeat,
        // a refused set, a key not taken, an ordinary key, or a parse alone.
        const weakLine = (which) =>
          `nish/net/oidc: https://idp.example/tenant: the RSA key ${which} has the ROCA weakness (CVE-2017-15361) and can be factored far faster than its size suggests; it is still accepted, so ask the issuer to replace it\n`
        check(
          "std/net/oidc: a refresh warns once of an RSA key with the ROCA weakness",
          mem.stderr === ['"weak"', '"weak"', '"other"', "without a kid"].map(weakLine).join(""),
          mem.stderr
        )
        // The loopback round trip: discovery, refresh and verify over real HTTP.
        const served = path.join(oidcDir, "served")
        fs.mkdirSync(served)
        const serverJs = path.join(oidcDir, "server.cjs")
        fs.writeFileSync(
          serverJs,
          `// Serves the oidc loopback fixtures from a directory, written after the port is known.
const fs = require("fs")
const http = require("http")
const path = require("path")
const dir = process.argv[2]
let flaky = 0
const answer = (req, res) => {
  const route = req.url
  // Accepts and never answers: only the client's own timeouts end the fetch.
  if (route.startsWith("/hang/")) return
  // The first fetch of the key set answers, every later one fails.
  if (route === "/flaky/jwks" && flaky++ > 0) {
    res.writeHead(500)
    res.end()
    return
  }
  if (route === "/redir/jwks") {
    res.writeHead(302, { location: "/good/jwks" })
    res.end()
    return
  }
  const file = path.join(dir, route.replace(/[^a-z]/g, "_"))
  if (!route.startsWith("/") || !fs.existsSync(file)) {
    res.writeHead(404)
    res.end()
    return
  }
  const headers = { "content-type": "application/json" }
  if (route.endsWith("/jwks")) headers["cache-control"] = "public, max-age=600"
  res.writeHead(200, headers)
  res.end(fs.readFileSync(file))
}
// Two ports on 127.0.0.1: the second is another origin without a name to resolve.
const server = http.createServer(answer)
const other = http.createServer(answer)
server.listen(0, "127.0.0.1", () =>
  other.listen(0, "127.0.0.1", () => process.stdout.write(\`\${server.address().port} \${other.address().port}\\n\`)),
)
`
        )
        const server = spawn(process.execPath, [serverJs, served], { stdio: ["ignore", "pipe", "inherit"] })
        try {
          // A server that dies or never listens fails the check rather than hanging the run.
          const ports = await new Promise((resolve) => {
            const timer = setTimeout(() => resolve(""), 10000)
            const fail = () => {
              clearTimeout(timer)
              resolve("")
            }
            server.once("error", fail)
            server.once("exit", fail)
            server.stdout.once("data", (d) => {
              clearTimeout(timer)
              resolve(String(d).trim())
            })
          })
          if (!/^[0-9]+ [0-9]+$/.test(ports)) {
            check("std/net/oidc: the loopback server started", false, "it printed no ports within 10 s")
          } else {
            const [port, otherPort] = ports.split(" ")
            const base = `http://127.0.0.1:${port}`
            const fx = oidcFixtures(`${base}/good`)
            const put = (route, body) =>
              fs.writeFileSync(path.join(served, route.replace(/[^a-z]/g, "_")), body)
            const wk = "/.well-known/openid-configuration"
            put(`/good${wk}`, oidcDoc({ issuer: `${base}/good`, jwksUri: `${base}/good/jwks` }))
            put("/good/jwks", fx.docs.all)
            put(
              `/big${wk}`,
              oidcDoc({ issuer: `${base}/big`, jwksUri: `${base}/good/jwks`, pad: "x".repeat(70000) })
            )
            put(`/redir${wk}`, oidcDoc({ issuer: `${base}/redir`, jwksUri: `${base}/redir/jwks` }))
            put(`/bigkeys${wk}`, oidcDoc({ issuer: `${base}/bigkeys`, jwksUri: `${base}/bigkeys/jwks` }))
            put("/bigkeys/jwks", fx.docs.big)
            put(`/flaky${wk}`, oidcDoc({ issuer: `${base}/flaky`, jwksUri: `${base}/flaky/jwks` }))
            put("/flaky/jwks", fx.docs.all)
            put(`/other${wk}`, oidcDoc({ issuer: `${base}/good`, jwksUri: `${base}/good/jwks` }))
            // Another origin for the same server, its second port: fetched under the outbound policy, which refuses loopback.
            put(
              `/cross${wk}`,
              oidcDoc({ issuer: `${base}/cross`, jwksUri: `http://127.0.0.1:${otherPort}/good/jwks` })
            )
            const loopback = path.join(oidcDir, "loopback.ts")
            fs.writeFileSync(
              loopback,
              `import { Suite } from "nish/testing"
            import { JWT_OK } from "nish/crypto/jwt"
            import {
              OIDC_ERR_FETCH, OIDC_ERR_ISSUER, OIDC_ERR_SCHEME, OIDC_ERR_SIZE, OIDC_OK, OIDC_SKIPPED, OidcKeys, OidcMetadata,
              OidcOptions, oidcDiscover, oidcVerify,
            } from "nish/net/oidc"

            const BASE: string = ${JSON.stringify(base)}
            const NOW: i64 = ${fx.NOW}

            export const main = (): i32 => {
              const t: Suite = new Suite("oidc loopback")
              const o: OidcOptions = new OidcOptions()
              o.allowLoopbackHttp = true
              const meta: OidcMetadata = oidcDiscover(BASE + "/good", o)
              t.eqI32("discover", meta.error, OIDC_OK)
              const keys: OidcKeys = new OidcKeys(meta, o)
              t.eqI32("refresh", keys.refresh(NOW), OIDC_OK)
              t.ok("max-age from the response", !keys.due(NOW + toI64(599)) && keys.due(NOW + toI64(600)))
              t.eqI32("verify", oidcVerify(keys, ${JSON.stringify(fx.tokens.es256)}, "api", NOW), JWT_OK)
              t.eqI32("http refused without the option", oidcDiscover(BASE + "/good", new OidcOptions()).error, OIDC_ERR_SCHEME)
              t.eqI32("discovery over the bound", oidcDiscover(BASE + "/big", o).error, OIDC_ERR_SIZE)
              t.eqI32("discovery 404", oidcDiscover(BASE + "/gone", o).error, OIDC_ERR_FETCH)
              t.eqI32("issuer mismatch", oidcDiscover(BASE + "/other", o).error, OIDC_ERR_ISSUER)
              const redir: OidcKeys = new OidcKeys(oidcDiscover(BASE + "/redir", o), o)
              t.eqI32("redirect not followed", redir.refresh(NOW), OIDC_ERR_FETCH)
              const big: OidcKeys = new OidcKeys(oidcDiscover(BASE + "/bigkeys", o), o)
              t.eqI32("key set over the bound", big.refresh(NOW), OIDC_ERR_SIZE)
              const crossMeta: OidcMetadata = oidcDiscover(BASE + "/cross", o)
              t.eqI32("cross-origin discover", crossMeta.error, OIDC_OK)
              const cross: OidcKeys = new OidcKeys(crossMeta, o)
              t.eqI32("cross-origin jwks_uri refused by the default outbound policy", cross.refresh(NOW), OIDC_ERR_FETCH)
              const open: OidcOptions = new OidcOptions()
              open.allowLoopbackHttp = true
              open.jwksOutbound = null
              const crossOpen: OidcKeys = new OidcKeys(crossMeta, open)
              t.eqI32("cross-origin jwks_uri with jwksOutbound null", crossOpen.refresh(NOW), OIDC_OK)
              const zero: OidcOptions = new OidcOptions()
              zero.allowLoopbackHttp = true
              zero.timeoutMs = 0
              t.eqI32("timeoutMs 0 takes the default", oidcDiscover(BASE + "/good", zero).error, OIDC_OK)
              // A server that accepts and never answers: the fetch ends at timeoutMs, not the 10 s default.
              const short: OidcOptions = new OidcOptions()
              short.allowLoopbackHttp = true
              short.timeoutMs = 300
              const began: i64 = monotonicNanos()
              t.eqI32("a silent server fails the fetch", oidcDiscover(BASE + "/hang", short).error, OIDC_ERR_FETCH)
              const tookMs: i64 = (monotonicNanos() - began) / toI64(1000000)
              t.ok("the silent server is given up within 5 s", tookMs < toI64(5000))
              // The route did stall: a fetch refused at once would be FETCH too, well under timeoutMs.
              t.ok("the silent server held the fetch until near timeoutMs", tookMs >= toI64(250))
              // A failed fetch keeps the last set, through the real refresh.
              const flaky: OidcKeys = new OidcKeys(oidcDiscover(BASE + "/flaky", o), o)
              t.eqI32("flaky: first refresh", flaky.refresh(NOW), OIDC_OK)
              t.eqI32("flaky: a failed refresh", flaky.refresh(NOW + toI64(600)), OIDC_ERR_FETCH)
              t.eqI32("flaky: lastError", flaky.lastError, OIDC_ERR_FETCH)
              t.ok("flaky: the last set is kept", flaky.usable(NOW + toI64(600)) && flaky.key("p256", NOW + toI64(600)) !== null)
              t.eqI32("flaky: no retry inside the interval", flaky.refresh(NOW + toI64(659)), OIDC_SKIPPED)
              return t.done()
            }
            `
            )
            // No proxy variable reaches the probe, so every fetch goes to the loopback server itself.
            const env = { ...process.env }
            for (const name of ["http_proxy", "https_proxy", "all_proxy", "no_proxy"]) {
              delete env[name]
              delete env[name.toUpperCase()]
            }
            const lr = spawnNish(["run", loopback], { encoding: "utf8", env, timeout: 120000 })
            check(
              "std/net/oidc: discovery, refresh and verify over loopback http",
              lr.status === 0 && lr.stdout.includes(" 0 failed"),
              failureLines(lr)
            )
          }
        } finally {
          server.kill()
        }
      }
    }

    // `nish upgrade` and the update notice (src/driver/upgrade.ts, std/release.ts,
    // docs/security/release.md). A local server stands in for GitHub: its
    // `/<name>/releases/latest` answers as the name says, and every request is
    // logged so a check can say none was made. The notice is read through a
    // pseudo-terminal (`script`), the only way stderr is a TTY here.
    if (selects("upgrade", "nish/release", "update-notice")) {
      if (!HAS_CLANG) {
        skip("nish upgrade: clang not on PATH, so the release helper cannot be linked")
      } else {
        const upDir = path.join(buildDir, "upgrade")
        fs.rmSync(upDir, { recursive: true, force: true })
        fs.mkdirSync(upDir, { recursive: true })
        const cacheHome = path.join(upDir, "cache")
        const requests = path.join(upDir, "requests.log")
        fs.writeFileSync(requests, "")
        const serverJs = path.join(upDir, "server.cjs")
        fs.writeFileSync(
          serverJs,
          `const http = require("http")
const fs = require("fs")
const log = process.argv[2]
const server = http.createServer((req, res) => {
  fs.appendFileSync(log, req.url + "\\n")
  const at = \`http://127.0.0.1:\${server.address().port}\`
  const [, name, ...rest] = req.url.split("/")
  const tail = rest.join("/")
  if (tail === "releases/latest") {
    if (name === "newer") return res.writeHead(302, { Location: \`\${at}/newer/releases/tag/v99.0.0\` }).end()
    if (name === "older") return res.writeHead(302, { Location: \`\${at}/older/releases/tag/v0.0.1\` }).end()
    if (name === "elsewhere") return res.writeHead(302, { Location: \`\${at}/other/releases/tag/v99.0.0\` }).end()
    if (name === "login") return res.writeHead(302, { Location: "https://example.com/login?v99.0.0" }).end()
    if (name === "refuse") return res.writeHead(500).end("no")
    if (name === "garbage") return res.writeHead(200).end("v99.0.0\\n<html>")
    if (name === "slow") return
  }
  if (name === "raw" && tail.endsWith("/install.sh")) {
    return res.writeHead(200).end('printf "%s\\\\n" "$@" > "$3/installed-with"\\n')
  }
  res.writeHead(404).end()
})
server.listen(0, "127.0.0.1", () => console.log(server.address().port))
`
        )
        const server = spawn(process.execPath, [serverJs, requests], { stdio: ["ignore", "pipe", "inherit"] })
        const port = await new Promise((resolve) =>
          server.stdout.once("data", (d) => resolve(String(d).trim()))
        )
        const origin = `http://127.0.0.1:${port}`
        const asked = () => fs.readFileSync(requests, "utf8").split("\n").filter(Boolean)
        const env = (name, extra = {}) => {
          const e = {
            ...process.env,
            XDG_CACHE_HOME: cacheHome,
            NISH_RELEASE_URL: `${origin}/${name}`,
            NISH_RELEASE_RAW_URL: `${origin}/raw`,
          }
          delete e.CI
          delete e.NISH_NO_UPDATE_CHECK
          return { ...e, ...extra }
        }
        const up = (args, name = "newer", extra = {}, exe = NISH) =>
          spawnSync(exe, ["upgrade", ...args], { encoding: "utf8", env: env(name, extra), timeout: 120000 })
        try {
          // The library's pure half, from a program: what a version is, which is newer, and what a redirect names.
          const probe = path.join(upDir, "release_probe.ts")
          fs.writeFileSync(
            probe,
            `import { releaseBaseAllowed, releaseCacheRead, releaseCompare, releaseIsNewer, releaseParseVersion, releaseTagFromLocation, releaseValidVersion } from "nish/release"

export const main = (): i32 => {
  const b = "https://github.com/o/r"
  console.log(\`\${releaseValidVersion("0.40.0")} \${releaseValidVersion("1.0.0-rc.1+b.2")} \${releaseValidVersion("1.0.0/../x")} \${releaseValidVersion("0.40.0?x")} \${releaseValidVersion("1.0.0%2f")}\`)
  console.log(\`\${releaseCompare("1.0.0-rc.1", "1.0.0")} \${releaseCompare("0.10.0", "0.9.0")} \${releaseCompare("1.0.0+a", "1.0.0+b")}\`)
  console.log(\`\${releaseIsNewer("0.40.0", "0.39.0")} \${releaseIsNewer("0.39.0", "0.39.0")} \${releaseIsNewer("0.38.0", "0.39.0")}\`)
  const t = releaseTagFromLocation(b, \`\${b}/releases/tag/v0.40.0\`)
  const other = releaseTagFromLocation(b, "https://github.com/o/other/releases/tag/v0.40.0")
  const list = releaseTagFromLocation(b, \`\${b}/releases\`)
  const escape = releaseTagFromLocation(b, \`\${b}/releases/tag/v0.40.0/../../x\`)
  console.log(\`\${t === null ? "null" : t} \${other === null} \${list === null} \${escape === null}\`)
  console.log(\`\${releaseBaseAllowed(b)} \${releaseBaseAllowed("http://127.0.0.1:8/x")} \${releaseBaseAllowed("http://example.com")} \${releaseBaseAllowed("http://127.0.0.1.example.com")}\`)
  const bare = releaseTagFromLocation(b, b + "/releases/tag/0.40.0")
  console.log(\`\${releaseParseVersion("1.0.0-01") === null} \${releaseParseVersion("1.0.0+01") !== null} \${bare === null} \${releaseBaseAllowed("http://localhost:@evil.example")} \${releaseBaseAllowed("http://localhost:8080")}\`)
  console.log(\`\${releaseCacheRead(${JSON.stringify(path.join(upDir, "shared", "notice"))}) === null} \${releaseCacheRead(${JSON.stringify(path.join(upDir, "private", "notice"))}) !== null}\`)
  console.log(\`\${releaseValidVersion("1.0.0#x")} \${releaseValidVersion("1.0.0 x")} \${releaseValidVersion("1.0.0\\tx")} \${releaseValidVersion("1.0.0\\nx")} \${releaseValidVersion("1.0.0%2e")}\`)
  const query = releaseTagFromLocation(b, \`\${b}/releases/tag/v0.40.0?x\`)
  const fragment = releaseTagFromLocation(b, \`\${b}/releases/tag/v0.40.0#x\`)
  console.log(\`\${query === null} \${fragment === null}\`)
  console.log(\`\${releaseIsNewer("garbage", "0.39.0")} \${releaseIsNewer("0.40.0", "garbage")} \${releaseIsNewer("x", "y")} \${releaseCompare("garbage", "0.1.0")} \${releaseCompare("0.1.0", "garbage")} \${releaseCompare("x", "y")}\`)
  console.log(\`\${releaseCompare("1.0.0-rc.1", "1.0.0-rc.2")} \${releaseCompare("1.0.0-1", "1.0.0-a")} \${releaseCompare("1.0.0-alpha", "1.0.0-alpha.1")} \${releaseCompare("1.0.0-2", "1.0.0-10")} \${releaseCompare("1.0.0-rc.10", "1.0.0-rc.2")} \${releaseCompare("1.0.0-alpha.beta", "1.0.0-beta")}\`)
  console.log(\`\${releaseCompare("1.0.0-9999999999999999", "1.0.0-10000000000000000")} \${releaseCompare("1.0.0-20000000000000000", "1.0.0-10000000000000000")} \${releaseCompare("1.0.0-a", "1.0.0-10000000000000000")} \${releaseCompare("1.0.0-10000000000000000", "1.0.0-10000000000000000")} \${releaseCompare("1.0.0-99", "1.0.0-100000000000000000")}\`)
  return 0
}
`
          )
          for (const [dir, mode] of [
            ["shared", 0o775],
            ["private", 0o700],
          ]) {
            fs.mkdirSync(path.join(upDir, dir), { recursive: true })
            fs.writeFileSync(path.join(upDir, dir, "notice"), "checked 1\nlatest 99.0.0\n", { mode: 0o600 })
            fs.chmodSync(path.join(upDir, dir), mode)
          }
          const lib = spawnNish(["run", probe], {
            encoding: "utf8",
            env: env("newer", { NISH_NO_UPDATE_CHECK: "1" }),
          })
          check(
            "nish/release: versions, ordering, redirects and bases",
            lib.status === 0 &&
              lib.stdout ===
                "true true false false false\n-1 1 0\ntrue false false\n0.40.0 true true true\ntrue true false false\ntrue true true false true\ntrue true\n" +
                  "false false false false false\ntrue true\nfalse false false -1 1 0\n-1 -1 -1 -1 1 -1\n-1 1 1 0 -1\n",
            `${lib.status}: ${lib.stdout}${lib.stderr}`
          )

          // The library's cache, from a program: written private and over a planted link, read only when
          // believed, fresh for less than its age and never when dated ahead, and the cached check asking at most once.
          const cacheDir = path.join(upDir, "libcache")
          const cachePaths = {
            good: path.join(cacheDir, "r", "good"),
            link: path.join(cacheDir, "r", "link"),
            groupWritable: path.join(cacheDir, "r", "group-writable"),
            garbage: path.join(cacheDir, "r", "garbage"),
            missing: path.join(cacheDir, "r", "missing"),
            foreignFile: path.join(cacheDir, "foreign-file", "c"),
            foreignDir: path.join(cacheDir, "foreign-dir", "c"),
            fifo: path.join(cacheDir, "r", "fifo"),
          }
          fs.mkdirSync(path.join(cacheDir, "r"), { recursive: true, mode: 0o700 })
          fs.mkdirSync(path.join(cacheDir, "s"), { mode: 0o700 })
          fs.writeFileSync(cachePaths.good, "checked 7\nlatest 1.0.0\n", { mode: 0o600 })
          fs.symlinkSync(cachePaths.good, cachePaths.link)
          fs.writeFileSync(cachePaths.groupWritable, "checked 7\nlatest 1.0.0\n", { mode: 0o600 })
          fs.chmodSync(cachePaths.groupWritable, 0o620)
          fs.writeFileSync(cachePaths.garbage, "latest 1.0.0\nchecked 7\n", { mode: 0o600 })
          // A private FIFO is this user's and writable by nobody else, so only the file-kind check refuses it.
          const madeFifo = spawnSync("sh", ["-c", 'mkfifo -m 600 "$1"', "sh", cachePaths.fifo]).status === 0
          const linkTarget = path.join(cacheDir, "s", "target")
          fs.writeFileSync(linkTarget, "kept\n", { mode: 0o600 })
          fs.symlinkSync(linkTarget, path.join(cacheDir, "s", "c"))
          // Another user's file, or directory, needs root or sudo to make: the test makes them where it can.
          const modeOf = (p) => fs.lstatSync(p).mode & 0o777
          const privileged = (args) =>
            process.getuid() === 0 ? spawnSync(args[0], args.slice(1)) : spawnSync("sudo", ["-n", ...args])
          const canChown = process.platform === "linux" && privileged(["true"]).status === 0
          if (canChown) {
            fs.mkdirSync(path.dirname(cachePaths.foreignFile), { mode: 0o700 })
            // World-readable, so only the owner check can refuse it: an unprivileged run reads it.
            fs.writeFileSync(cachePaths.foreignFile, "checked 7\nlatest 1.0.0\n", { mode: 0o644 })
            fs.mkdirSync(path.dirname(cachePaths.foreignDir), { mode: 0o755 })
            fs.writeFileSync(cachePaths.foreignDir, "checked 7\nlatest 1.0.0\n", { mode: 0o600 })
            privileged(["chown", "65534", cachePaths.foreignFile, path.dirname(cachePaths.foreignDir)])
          }
          try {
            const cacheProbe = path.join(upDir, "release_cache_probe.ts")
            const q = (p) => JSON.stringify(p)
            fs.writeFileSync(
              cacheProbe,
              `import { ReleaseCache, releaseCacheFresh, releaseCacheParse, releaseCacheRead, releaseCacheWrite, releaseCheckCached, releaseFileTrusted } from "nish/release"

  const show = (c: ReleaseCache | null): string => (c === null ? "null" : \`\${c.checkedMs}/\${c.latest}\`)
  const orNull = (s: string | null): string => (s === null ? "null" : s)

  export const main = (): i32 => {
    const d = ${q(cacheDir)}
    console.log(\`\${releaseCacheWrite(\`\${d}/w/c\`, "99.0.0", 1000)} \${show(releaseCacheRead(\`\${d}/w/c\`))} \${releaseCacheWrite(\`\${d}/s/c\`, "1.0.0", 3)} \${show(releaseCacheRead(\`\${d}/s/c\`))}\`)
    const c = releaseCacheParse("checked 1000\\nlatest 99.0.0\\n")
    if (c === null) {
      return 1
    }
    const day: i64 = 86400000
    const early: ReleaseCache = new ReleaseCache()
    early.checkedMs = -10
    console.log(\`\${releaseCacheFresh(c, 1010, day)} \${releaseCacheFresh(c, 1000 + day - 1, day)} \${releaseCacheFresh(c, 1000 + day, day)} \${releaseCacheFresh(c, 999, day)} \${releaseCacheFresh(early, 5, day)}\`)
    console.log(\`\${show(releaseCacheParse("checked 5\\nlatest \\n"))} \${show(releaseCacheParse("checked 5\\nlatest 1.0.0/../x\\n"))} \${show(releaseCacheParse("checked x\\nlatest 1.0.0\\n"))} \${show(releaseCacheParse("latest 1.0.0\\nchecked 5\\n"))} \${show(releaseCacheParse("checked 5\\nlatest 1.0.0\\nextra\\n"))} \${show(releaseCacheParse("checked 5\\nlatest 1.0.0\\n\\n"))} \${show(releaseCacheParse("checked 5\\nlatest 1.0.0"))}\`)
    console.log(\`\${show(releaseCacheRead(${q(cachePaths.good)}))} \${show(releaseCacheRead(${q(cachePaths.link)}))} \${show(releaseCacheRead(${q(cachePaths.groupWritable)}))} \${show(releaseCacheRead(${q(cachePaths.garbage)}))} \${show(releaseCacheRead(${q(cachePaths.missing)}))} \${releaseFileTrusted(${q(cachePaths.good)})} \${releaseFileTrusted(${q(cachePaths.link)})}\`)
    const newer = releaseCheckCached(${q(`${origin}/newer`)}, "0.39.0", \`\${d}/k/c\`, day, 5000)
    const again = releaseCheckCached(${q(`${origin}/newer`)}, "0.39.0", \`\${d}/k/c\`, day, 5000)
    const current = releaseCheckCached(${q(`${origin}/newer`)}, "99.0.0", \`\${d}/k/c\`, day, 5000)
    const refused = releaseCheckCached(${q(`${origin}/refuse`)}, "0.39.0", \`\${d}/f/c\`, day, 5000)
    const kept = releaseCacheRead(\`\${d}/f/c\`)
    const refusedAgain = releaseCheckCached(${q(`${origin}/refuse`)}, "0.39.0", \`\${d}/f/c\`, day, 5000)
    console.log(\`\${orNull(newer)} \${orNull(again)} \${orNull(current)} \${orNull(refused)} [\${kept === null ? "null" : kept.latest}] \${orNull(refusedAgain)}\`)
    console.log(show(releaseCacheRead(${q(cachePaths.foreignFile)})))
    console.log(show(releaseCacheRead(${q(cachePaths.foreignDir)})))
    console.log(show(releaseCacheRead(${q(cachePaths.fifo)})))
    return 0
  }
  `
            )
            const lookupsOf = (name) => asked().filter((u) => u === `/${name}/releases/latest`).length
            const [newerBefore, refuseBefore] = [lookupsOf("newer"), lookupsOf("refuse")]
            // A writer waits on the FIFO, so a read that opened it would get a believable cache, not hang.
            const fifoWriter = madeFifo
              ? spawn("sh", ["-c", 'printf "checked 7\\nlatest 1.0.0\\n" > "$1"', "sh", cachePaths.fifo], {
                  stdio: "ignore",
                })
              : null
            const cacheRun = spawnNish(["run", cacheProbe], {
              encoding: "utf8",
              env: env("newer", { NISH_NO_UPDATE_CHECK: "1" }),
              timeout: 120000,
            })
            if (fifoWriter !== null) {
              fifoWriter.kill()
            }
            const cacheLines = (cacheRun.stdout || "").split("\n")
            check(
              "nish/release: the cache is written 0600 in a 0700 directory, and over a planted link without following it",
              cacheRun.status === 0 &&
                cacheLines[0] === "true 1000/99.0.0 true 3/1.0.0" &&
                modeOf(path.join(cacheDir, "w", "c")) === 0o600 &&
                modeOf(path.join(cacheDir, "w")) === 0o700 &&
                fs.lstatSync(path.join(cacheDir, "s", "c")).isFile() &&
                fs.readFileSync(linkTarget, "utf8") === "kept\n",
              `${cacheRun.status}: ${cacheRun.stdout}${cacheRun.stderr}`
            )
            check(
              "nish/release: a cache is fresh for less than its age, never at it, and never when dated ahead",
              cacheLines[1] === "true true false false false",
              cacheLines[1]
            )
            check(
              "nish/release: a cache parses only as its two lines, with a valid or empty version and nothing after them",
              cacheLines[2] === "5/ null null null null null 5/1.0.0",
              cacheLines[2]
            )
            check(
              "nish/release: a cache that is a symlink, group-writable, garbage or missing is not believed",
              cacheLines[3] === "7/1.0.0 null null null null true false",
              cacheLines[3]
            )
            check(
              "nish/release: the cached check asks once, then answers from the cache; a failed one is kept as none",
              cacheLines[4] === "99.0.0 99.0.0 null null [] null" &&
                lookupsOf("newer") === newerBefore + 1 &&
                lookupsOf("refuse") === refuseBefore + 1,
              `${cacheLines[4]}; ${lookupsOf("newer") - newerBefore} and ${lookupsOf("refuse") - refuseBefore} lookups`
            )
            if (madeFifo) {
              check(
                "nish/release: a private FIFO at the cache path is not believed",
                cacheLines[7] === "null",
                cacheLines[7]
              )
            } else {
              skip("nish/release: a FIFO at the cache path: mkfifo failed")
            }
            if (canChown) {
              // Each is readable by this run and otherwise private, so the owner check alone refuses it.
              const readable = (p) => {
                try {
                  return fs.readFileSync(p, "utf8") === "checked 7\nlatest 1.0.0\n"
                } catch {
                  return false
                }
              }
              check(
                "nish/release: a world-readable cache file owned by another user is not believed",
                cacheLines[5] === "null" && readable(cachePaths.foreignFile),
                `${cacheLines[5]}; readable ${readable(cachePaths.foreignFile)}`
              )
              check(
                "nish/release: a cache in a directory owned by another user is not believed",
                cacheLines[6] === "null" && readable(cachePaths.foreignDir),
                `${cacheLines[6]}; readable ${readable(cachePaths.foreignDir)}`
              )
            } else {
              skip("nish/release: a cache owned by another user: making one needs root or passwordless sudo")
            }
          } finally {
            if (canChown) {
              privileged(["chown", "-R", String(process.getuid()), cacheDir])
            }
          }

          // Refusals that need no network: a version that is not one, an unknown flag.
          // The CLI's own `validVersion` (src/driver/upgrade.ts) runs first, so it is held to the library's cases too.
          for (const bad of [
            "1.0.0/../x",
            "0.40.0?x",
            "v0.40.0",
            "--yes",
            "1.2",
            "01.2.3",
            "1.2.3.4",
            "1.2.3-",
            "1.0.0-01",
            "1.0.0#x",
            "1.0.0 x",
            "1.0.0\tx",
            "1.0.0\nx",
            "1.0.0%2e",
            "1.0.0%2f",
          ]) {
            const before = asked().length
            const r = up([bad])
            check(
              `nish upgrade ${/\s/.test(bad) ? JSON.stringify(bad) : bad}: exit 2, before any network access`,
              r.status === 2 && r.stderr.includes("usage: nish upgrade") && asked().length === before,
              `${r.status}: ${r.stderr}`
            )
          }
          for (const flag of ["--help", "-h"]) {
            const before = asked().length
            const r = up([flag])
            check(
              `nish upgrade ${flag}: the usage on stdout, exit 0, no network access`,
              r.status === 0 &&
                r.stdout.startsWith("usage: nish upgrade") &&
                r.stderr === "" &&
                asked().length === before,
              `${r.status}: ${r.stdout}${r.stderr}`
            )
          }
          // Refused before any request, naming the override; a bad raw URL beside a good release URL too.
          for (const [what, extra, named] of [
            [
              "a release URL that is plain http to another host",
              { NISH_RELEASE_URL: "http://example.com/x" },
              "NISH_RELEASE_URL",
            ],
            [
              "a loopback release URL that names another host after the colon",
              { NISH_RELEASE_URL: "http://localhost:@example.com/x" },
              "NISH_RELEASE_URL",
            ],
            [
              "a raw URL that is plain http to another host, beside a good release URL",
              { NISH_RELEASE_RAW_URL: "http://example.com/x" },
              "NISH_RELEASE_RAW_URL",
            ],
          ]) {
            const before = asked().length
            const r = up(["--check"], "newer", extra)
            check(
              `nish upgrade: ${what} is refused (exit 2), named, before any request`,
              r.status === 2 &&
                r.stderr.includes(`${named} must be`) &&
                r.stdout === "" &&
                asked().length === before,
              `${r.status}: ${r.stderr}; ${asked().length - before} requests`
            )
          }

          // --check: current and latest, exit 0; no answer of any kind, exit 3 and nothing on stdout.
          const checked = up(["--check"])
          const version = spawnNish(["--version"], { encoding: "utf8" }).stdout.trim().split(" ")[1]
          check(
            "nish upgrade --check: prints current and latest, exit 0",
            checked.status === 0 && checked.stdout === `current ${version}\nlatest  99.0.0\n`,
            `${checked.status}: ${checked.stdout}${checked.stderr}`
          )
          // Each server but `down` (no server at all) is asked once; `slow` is ended by the lookup's 2 s limit.
          for (const name of ["elsewhere", "login", "refuse", "garbage", "slow", "down"]) {
            const before = asked().filter((u) => u === `/${name}/releases/latest`).length
            const started = Date.now()
            const r = up(
              ["--check"],
              name,
              name === "down" ? { NISH_RELEASE_URL: "http://127.0.0.1:9/x" } : {}
            )
            const took = Date.now() - started
            const reached = asked().filter((u) => u === `/${name}/releases/latest`).length - before
            check(
              `nish upgrade --check: a server that is ${name} gives exit 3 within the lookup's time`,
              r.status === 3 &&
                r.stdout === "" &&
                took < 15000 &&
                reached === (name === "down" ? 0 : 1) &&
                (name !== "slow" || took >= 1900),
              `${r.status} after ${took} ms, ${reached} requests: ${r.stdout}${r.stderr}`
            )
          }
          // A check that learns nothing leaves the cache as it was: a newer release it names is not forgotten.
          const kept = path.join(cacheHome, "nish", "release", `notice-${version}`)
          fs.mkdirSync(path.dirname(kept), { recursive: true, mode: 0o700 })
          fs.writeFileSync(kept, "checked 1\nnewer 99.0.0\n", { mode: 0o600 })
          const failed = up(["--check"], "refuse")
          check(
            "nish upgrade --check: a failed check keeps the newer release the cache names",
            failed.status === 3 && fs.readFileSync(kept, "utf8") === "checked 1\nnewer 99.0.0\n",
            `${failed.status}: ${fs.readFileSync(kept, "utf8")}`
          )

          // npm's install and a checkout's: refused with the way to upgrade, exit 2, nothing fetched or changed.
          const npmExe = path.join(upDir, "npm", "node_modules", "@amritk", "nish-linux-x64", "nish")
          fs.mkdirSync(path.dirname(npmExe), { recursive: true })
          fs.copyFileSync(NISH, npmExe)
          fs.chmodSync(npmExe, 0o755)
          const before = asked().length
          const npm = up(["0.40.0"], "newer", {}, npmExe)
          check(
            "nish upgrade: an npm install prints the npm line and exits 2",
            npm.status === 2 &&
              npm.stderr.includes("npm install -g nish@0.40.0") &&
              asked().length === before,
            `${npm.status}: ${npm.stderr}`
          )
          const source = up([])
          check(
            "nish upgrade: a build from a checkout refuses, exit 2",
            source.status === 2 &&
              source.stderr.includes("not installed by install.sh") &&
              asked().length === before,
            `${source.status}: ${source.stderr}`
          )

          // A curl install: install.sh comes from the tag and is run with the version and the install directory.
          const inst = path.join(upDir, "curl-install")
          fs.mkdirSync(path.join(inst, "libexec"), { recursive: true })
          fs.mkdirSync(path.join(inst, "bin"))
          fs.mkdirSync(path.join(inst, "scripts"))
          fs.copyFileSync(NISH, path.join(inst, "libexec", "nish"))
          fs.chmodSync(path.join(inst, "libexec", "nish"), 0o755)
          fs.writeFileSync(
            path.join(inst, "bin", "nish"),
            `#!/bin/sh\n# Written by install.sh.\nexec '${path.join(inst, "libexec", "nish")}' "$@"\n`,
            { mode: 0o755 }
          )
          fs.cpSync(path.join(root, "std"), path.join(inst, "std"), { recursive: true })
          fs.cpSync(path.join(root, "runtime"), path.join(inst, "runtime"), { recursive: true })
          fs.copyFileSync(path.join(root, "scripts", "build.sh"), path.join(inst, "scripts", "build.sh"))
          fs.copyFileSync(path.join(root, "package.json"), path.join(inst, "package.json"))
          const wrapper = path.join(inst, "bin", "nish")
          const installedWith = path.join(inst, "installed-with")
          const latest = up([], "newer", {}, wrapper)
          check(
            "nish upgrade: a curl install runs the tag's install.sh with the latest version and its directory",
            latest.status === 0 &&
              asked().includes("/raw/v99.0.0/install.sh") &&
              fs.existsSync(installedWith) &&
              fs.readFileSync(installedWith, "utf8") === `99.0.0\n--dir\n${inst}\n`,
            `${latest.status}: ${latest.stderr}`
          )
          fs.rmSync(installedWith, { force: true })
          const older = up([], "older", {}, wrapper)
          check(
            "nish upgrade: with no version, an older latest installs nothing",
            older.status === 0 && older.stderr.includes("up to date") && !fs.existsSync(installedWith),
            `${older.status}: ${older.stderr}`
          )
          const pinned = up(["0.1.0"], "newer", {}, wrapper)
          check(
            "nish upgrade 0.1.0: an explicit older version says it is a downgrade and installs it",
            pinned.status === 0 &&
              pinned.stderr.includes("downgrade") &&
              fs.readFileSync(installedWith, "utf8") === `0.1.0\n--dir\n${inst}\n`,
            `${pinned.status}: ${pinned.stderr}`
          )

          // The notice, read through a terminal.
          if (process.platform !== "linux" || !has("script")) {
            skip("update notice: needs util-linux script for a terminal")
          } else {
            const cacheFile = path.join(cacheHome, "nish", "release", `notice-${version}`)
            const notice = `nish 99.0.0 is available (you have ${version}); run \`nish upgrade\``
            const plant = (checkedMs, newer = "99.0.0") => {
              fs.rmSync(cacheFile, { force: true })
              fs.mkdirSync(path.dirname(cacheFile), { recursive: true, mode: 0o700 })
              fs.writeFileSync(cacheFile, `checked ${checkedMs}\nnewer${newer === "" ? "" : ` ${newer}`}\n`, {
                mode: 0o600,
              })
            }
            // `runAs` prefixes the command, to run it as another user.
            const tty = (args, extra = {}, runAs = []) => {
              const cmd = [...runAs, "script", "-qec", '"$NISH_UP_EXE" $NISH_UP_ARGS', "/dev/null"]
              const r = spawnSync(cmd[0], cmd.slice(1), {
                encoding: "utf8",
                env: env("newer", { NISH_UP_EXE: NISH, NISH_UP_ARGS: args, ...extra }),
                timeout: 60000,
              })
              return { status: r.status, out: (r.stdout || "").replace(/\r/g, "") }
            }
            const hello = path.join(upDir, "hello.ts")
            fs.writeFileSync(hello, 'export const main = (): i32 => {\n  console.log("hi")\n  return 0\n}\n')
            const lines = (out) => out.split("\n").filter((l) => l === notice).length
            plant(Date.now())
            const quiet = tty("--version", { NISH_NO_UPDATE_CHECK: "1" })
            const versionShown = tty("--version")
            check(
              "update notice: nish --version on a terminal prints the line once, exit unchanged",
              versionShown.status === 0 &&
                lines(versionShown.out) === 1 &&
                versionShown.out.replace(`${notice}\n`, "") === quiet.out,
              JSON.stringify(versionShown)
            )
            const compiled = tty(`${hello} -o ${path.join(upDir, "hello.ll")}`)
            check(
              "update notice: a compile on a terminal prints the line once",
              compiled.status === 0 && lines(compiled.out) === 1,
              JSON.stringify(compiled)
            )
            for (const [what, args, extra] of [
              ["NISH_NO_UPDATE_CHECK=1", "--version", { NISH_NO_UPDATE_CHECK: "1" }],
              ["CI=true", "--version", { CI: "true" }],
              ["--json", `--json ${hello} -o ${path.join(upDir, "hello.ll")}`, {}],
              ["nish run", `run ${hello}`, {}],
              ["a usage error", "--number-mode", {}],
            ]) {
              const r = tty(args, extra)
              check(`update notice: not shown with ${what}`, lines(r.out) === 0, JSON.stringify(r))
            }
            const piped = spawnNish(["--version"], { encoding: "utf8", env: env("newer") })
            check(
              "update notice: not shown when stderr is not a terminal",
              !piped.stderr.includes("available"),
              piped.stderr
            )

            // A cache that is not to be believed: no line, whatever it says. Each run starts a check in the
            // background; it asks the refusing server, so it never writes a cache over the next case's plant.
            const refusing = { NISH_RELEASE_URL: `${origin}/refuse` }
            const refuseLookups = () => asked().filter((u) => u === "/refuse/releases/latest").length
            const refusedBefore = refuseLookups()
            fs.rmSync(cacheFile, { force: true })
            const planted = path.join(upDir, "planted")
            fs.writeFileSync(planted, `checked ${Date.now()}\nnewer 99.0.0\n`, { mode: 0o600 })
            fs.symlinkSync(planted, cacheFile)
            const planting = fs.readFileSync(planted, "utf8")
            check(
              "update notice: a cache that is a symlink is not believed",
              lines(tty("--version", refusing).out) === 0
            )
            check(
              "update notice: the cache written over a planted link replaces the link and leaves its target alone",
              !fs.lstatSync(cacheFile).isSymbolicLink() &&
                fs.readFileSync(planted, "utf8") === planting &&
                modeOf(cacheFile) === 0o600,
              `${fs.lstatSync(cacheFile).isSymbolicLink()} ${modeOf(cacheFile).toString(8)}`
            )
            plant(Date.now())
            fs.chmodSync(cacheFile, 0o620)
            check(
              "update notice: a group-writable cache is not believed",
              lines(tty("--version", refusing).out) === 0
            )
            plant(Date.now())
            fs.chmodSync(path.dirname(cacheFile), 0o777)
            check(
              "update notice: a cache in a world-writable directory is not believed",
              lines(tty("--version", refusing).out) === 0
            )
            // That run made the directory 0700 and wrote the cache with no newer: plant again, and the next run believes it.
            const dirMode = fs.statSync(path.dirname(cacheFile)).mode & 0o777
            plant(Date.now())
            const believed = tty("--version", refusing)
            check(
              "update notice: a world-writable cache directory is made 0700, so the next run believes it",
              dirMode === 0o700 && lines(believed.out) === 1,
              `${dirMode.toString(8)}; ${JSON.stringify(believed)}`
            )
            // A private cache whose newer is not a version, an escape sequence or a path: no line, and no ESC.
            let refusedRuns = 3
            for (const [what, newer] of [
              ["an escape sequence", "\x1b[31m9.9.9"],
              ["a path", "1.0.0/../x"],
            ]) {
              plant(Date.now(), newer)
              const r = tty("--version", refusing)
              check(
                `update notice: a private cache whose newer is ${what} is not believed`,
                lines(r.out) === 0 && !r.out.includes("available") && !r.out.includes("\x1b"),
                JSON.stringify(r)
              )
              refusedRuns++
            }
            // A private cache with a line after its two, or a checked time that is not one: no line.
            for (const [what, text] of [
              ["a third line", `checked ${Date.now()}\nnewer 99.0.0\nnewer 99.0.0\n`],
              ["a checked time that is not a number", "checked x\nnewer 99.0.0\n"],
            ]) {
              plant(Date.now())
              fs.writeFileSync(cacheFile, text, { mode: 0o600 })
              const r = tty("--version", refusing)
              check(
                `update notice: a private cache with ${what} is not believed`,
                lines(r.out) === 0,
                JSON.stringify(r)
              )
              refusedRuns++
            }
            // A private FIFO is this user's and writable by nobody else: only the regular-file pattern refuses it.
            // A writer waits on it, so a run that opened it would read a believable cache, not hang.
            fs.rmSync(cacheFile, { force: true })
            if (spawnSync("sh", ["-c", 'mkfifo -m 600 "$1"', "sh", cacheFile]).status === 0) {
              const writer = spawn(
                "sh",
                [
                  "-c",
                  'printf "checked %s\\nnewer 99.0.0\\n" "$2" > "$1"',
                  "sh",
                  cacheFile,
                  String(Date.now()),
                ],
                {
                  stdio: "ignore",
                }
              )
              spawnSync("sleep", ["0.5"])
              const r = tty("--version", refusing)
              writer.kill()
              check(
                "update notice: a private FIFO at the cache path is not believed",
                lines(r.out) === 0,
                JSON.stringify(r)
              )
              refusedRuns++
            } else {
              skip("update notice: a FIFO at the cache path: mkfifo failed")
            }
            // Another user's cache, readable and otherwise private: only the owner check (\`-O\`) refuses it.
            if (canChown) {
              plant(Date.now())
              fs.chmodSync(cacheFile, 0o644)
              privileged(["chown", "65534", cacheFile])
              try {
                const r = tty("--version", refusing)
                check(
                  "update notice: a world-readable cache owned by another user is not believed",
                  lines(r.out) === 0,
                  JSON.stringify(r)
                )
                refusedRuns++
              } finally {
                privileged(["rm", "-f", cacheFile])
              }
            } else {
              skip("update notice: a cache owned by another user: making one needs root or passwordless sudo")
            }

            // At most one network check a day: a fresh cache asks nothing, a stale or future one is refreshed once.
            // Polls until `ok`, for at most `ms`. Waiting out a short `ms` for what must not happen ends early when it does.
            const waitFor = (ok, ms = 20000) => {
              const until = Date.now() + ms
              while (!ok() && Date.now() < until) {
                spawnSync("sleep", ["0.2"])
              }
              return ok()
            }
            const lookups = () => asked().filter((u) => u === "/newer/releases/latest").length
            // The checks the refused caches above started have each asked, and so are done with the cache.
            check(
              "update notice: each refused cache started one check",
              waitFor(() => refuseLookups() === refusedBefore + refusedRuns),
              `${refuseLookups() - refusedBefore} lookups`
            )
            // The check is detached: a run that starts one against a server that never answers is back before the
            // lookup's 2 s limit could end it, and the check still asks.
            const slowLookups = () => asked().filter((u) => u === "/slow/releases/latest").length
            const slowBefore = slowLookups()
            plant(Date.now())
            fs.chmodSync(cacheFile, 0o620)
            const startedAt = Date.now()
            const detached = tty("--version", { NISH_RELEASE_URL: `${origin}/slow` })
            const took = Date.now() - startedAt
            check(
              "update notice: a run that starts a check is not held by it",
              detached.status === 0 && took < 2000 && waitFor(() => slowLookups() === slowBefore + 1),
              `${took} ms; ${slowLookups() - slowBefore} lookups`
            )
            plant(Date.now())
            let base = lookups()
            const fresh = fs.readFileSync(cacheFile, "utf8")
            tty("--version")
            tty("--version")
            // A started check rewrites the cache before it asks, so an unchanged cache shows none started.
            const unchanged = fs.readFileSync(cacheFile, "utf8") === fresh
            check(
              "update notice: two runs on a fresh cache make no network check",
              unchanged && !waitFor(() => lookups() !== base, 3000),
              `cache unchanged ${unchanged}; ${lookups() - base} lookups`
            )
            for (const [what, when] of [
              ["older than 24 h", Date.now() - 25 * 3600 * 1000],
              ["dated in the future", Date.now() + 3600 * 1000],
            ]) {
              plant(when, "")
              base = lookups()
              tty("--version")
              tty("--version")
              const refreshed = waitFor(() => /newer 99\.0\.0/.test(fs.readFileSync(cacheFile, "utf8")))
              // A second check, if the second run started one, would ask within the wait.
              const second = waitFor(() => lookups() > base + 1, 3000)
              check(
                `update notice: a cache ${what} is refreshed by exactly one check`,
                refreshed && !second && lookups() === base + 1 && modeOf(cacheFile) === 0o600,
                `${lookups() - base} lookups, mode ${modeOf(cacheFile).toString(8)}; ${fs.readFileSync(cacheFile, "utf8")}`
              )
            }
            // This user's private cache in another user's directory. At 0755 only the directory half of the owner
            // check refuses it; at 0777 the mode check does, and only the failed `chmod 700` keeps the run from
            // writing its cache there and starting a check (REL-5). A started check rewrites the cache first, and
            // then asks the server. Root may chmod any directory, so under root the run is made as uid 65534,
            // which is given the cache's other directories (where the release helper is built) while the cache's
            // own stays root's; otherwise sudo gives the cache's directory to 65534.
            const asOther = process.getuid() === 0
            if (canChown && (!asOther || has("setpriv"))) {
              const dir = path.dirname(cacheFile)
              const runAs = asOther ? ["setpriv", "--reuid=65534", "--regid=65534", "--clear-groups"] : []
              const foreignLookups = () => asked().filter((u) => u === "/foreign/releases/latest").length
              try {
                if (asOther) {
                  privileged(["chown", "-R", "65534", cacheHome])
                }
                for (const mode of [0o755, 0o777]) {
                  plant(Date.now())
                  const cacheBefore = fs.readFileSync(cacheFile, "utf8")
                  fs.chmodSync(dir, mode)
                  privileged(["chown", asOther ? "0" : "65534", dir])
                  if (asOther) {
                    privileged(["chown", "65534", cacheFile])
                  }
                  try {
                    const r = tty("--version", { NISH_RELEASE_URL: `${origin}/foreign` }, runAs)
                    const after = fs.readFileSync(cacheFile, "utf8")
                    check(
                      `update notice: a private cache in a ${mode.toString(8)} directory owned by another user is not believed or rewritten`,
                      r.status === 0 && lines(r.out) === 0 && after === cacheBefore,
                      `${JSON.stringify(r)}; cache ${JSON.stringify(after)}`
                    )
                  } finally {
                    privileged(["chown", "-R", asOther ? "65534" : String(process.getuid()), dir])
                    fs.chmodSync(dir, 0o700)
                  }
                }
                const asking = waitFor(() => foreignLookups() > 0, 5000)
                check(
                  "update notice: a cache in another user's directory starts no network check",
                  !asking,
                  `${foreignLookups()} lookups`
                )
              } finally {
                privileged(["chown", "-R", String(process.getuid()), cacheHome])
              }
            } else {
              skip(
                "update notice: a cache in another user's directory: needs root with setpriv, or passwordless sudo"
              )
            }
          }
        } finally {
          server.kill()
        }
      }
    }
  }
}

export const buildIdSections = () => {
  if (!picks("buildId")) {
    return
  }
  // The GNU build-id note (scripts/build.sh, `--build-id=sha1`): what perf, gdb
  // and debuginfod match a stripped binary to its debug file by. Every native ELF
  // profile carries one, the size and debug links included, and it is a hash of
  // the output's bytes, so two links of one input give one id -- the property the
  // bootstrap's `stage3 == stage2` rests on. The notes are read from the section
  // headers here rather than through readelf, so the check needs only a link.
  if (!only || "build_id".includes(only)) {
    /** The NT_GNU_BUILD_ID descriptors of an ELF64 little-endian file, as hex. */
    const gnuBuildIds = (file) => {
      const elf = fs.readFileSync(file)
      if (elf.readUInt32BE(0) !== 0x7f454c46 || elf[4] !== 2 || elf[5] !== 1) {
        return null
      }
      const shoff = Number(elf.readBigUInt64LE(0x28))
      const shentsize = elf.readUInt16LE(0x3a)
      const align = (n) => (n + 3) & ~3
      const ids = []
      for (let i = 0; i < elf.readUInt16LE(0x3c); i++) {
        const sh = shoff + i * shentsize
        if (elf.readUInt32LE(sh + 4) !== 7) {
          continue // not SHT_NOTE
        }
        const start = Number(elf.readBigUInt64LE(sh + 0x18))
        const end = start + Number(elf.readBigUInt64LE(sh + 0x20))
        for (let at = start; at + 12 <= end; ) {
          const namesz = elf.readUInt32LE(at)
          const descsz = elf.readUInt32LE(at + 4)
          const name = elf.subarray(at + 12, at + 12 + namesz).toString("latin1")
          const desc = at + 12 + align(namesz)
          if (elf.readUInt32LE(at + 8) === 3 && name === "GNU\0") {
            ids.push(elf.subarray(desc, desc + descsz).toString("hex"))
          }
          at = desc + align(descsz)
        }
      }
      return ids
    }
    if (!HAS_CLANG) {
      skip("build_id: the links need clang")
    } else if (process.platform === "darwin" || process.platform === "win32") {
      skip(`build_id: a GNU build-id is an ELF note, and ${process.platform} links another format`)
    } else {
      const idDir = path.join(buildDir, "build-id")
      fs.rmSync(idDir, { recursive: true, force: true })
      fs.mkdirSync(idDir, { recursive: true })
      const src = path.join(linkDir, "build_id", "program.ts")
      const link = (out, profile) =>
        spawnNish(
          [src, "-o", path.join(idDir, `${out}.ll`), "--link", path.join(idDir, out), "--profile", profile],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
      const ids = {}
      for (const [out, profile] of [
        ["speed-a", "speed"],
        ["speed-b", "speed"],
        ["size", "size"],
        ["debug", "debug"],
      ]) {
        const built = link(out, profile)
        ids[out] = built.status === 0 ? gnuBuildIds(path.join(idDir, out)) : null
        check(
          `build_id: --profile ${profile} links a binary with one 20-byte NT_GNU_BUILD_ID note (${out})`,
          ids[out] !== null && ids[out].length === 1 && ids[out][0].length === 40,
          built.status === 0 ? `notes: ${JSON.stringify(ids[out])}` : built.stderr
        )
      }
      check(
        "build_id: two speed links of one input carry the same build id",
        ids["speed-a"]?.length === 1 && ids["speed-a"][0] === ids["speed-b"]?.[0],
        `${ids["speed-a"]} against ${ids["speed-b"]}`
      )
      check(
        "build_id: a debug link carries a different build id from a speed link",
        ids.debug?.length === 1 && ids["speed-a"]?.length === 1 && ids.debug[0] !== ids["speed-a"][0],
        `${ids.debug} against ${ids["speed-a"]}`
      )
    }
  }
}

export const stdTermSections = () => {
  if (!picks("stdTerm")) {
    return
  }
  // `nish/term` does no I/O, so a frame and a key decode are pure functions of
  // what was drawn or fed, and a program that prints them prints the same bytes
  // under runtime/nish.mjs as compiled. The comparison is of bytes, not decoded
  // text: the canvas lines carry raw half blocks, and Node builds them from
  // UTF-16 code units where the native screen builds UTF-8, so a wrong lead or
  // continuation byte would decode to U+FFFD on both sides of a string compare.
  // The pure modules nish/term-io drives (an event stream, the probe, the rate
  // controller, the pixel encoders and the base64 they send) are held to the same
  // bytes. Trailing newlines are not compared, as the link loop trims them too.
  for (const name of [
    "std_term",
    "std_term_f64",
    "std_term_events",
    "std_term_probe",
    "std_term_rate",
    "std_term_rate_f64",
    "std_term_pixels",
    "std_term_pixels_f64",
    "std_base64",
    "std_base64_f64",
  ]) {
    if (only && !name.includes(only) && !"term-under-node".includes(only)) {
      continue
    }
    const entry = path.join(linkDir, name, "main.ts")
    const run = runFixtureUnderNode(entry, "buffer")
    const want = fs.readFileSync(path.join(linkDir, name, "expected.out"))
    const untrailed = (bytes) => {
      let end = bytes.length
      while (end > 0 && bytes[end - 1] === 0x0a) {
        end--
      }
      return bytes.subarray(0, end)
    }
    check(
      `link/${name}: prints the same bytes under runtime/nish.mjs as natively`,
      run.status === 0 && Buffer.compare(untrailed(run.stdout), untrailed(want)) === 0,
      `exit ${run.status}\n--- native (expected.out)\n${want.toString("utf8")}--- node\n${run.stdout.toString("utf8")}${run.stderr.toString("utf8")}`
    )
  }

  // `nish/cli`'s menu, under styles the program makes by hand, is a pure function
  // of its rows: the same bytes under runtime/nish.mjs as compiled.
  if (!only || "std_cli".includes(only) || "cli-under-node".includes(only)) {
    const run = runFixtureUnderNode(path.join(linkDir, "std_cli", "main.ts"), "utf8")
    const want = fs.readFileSync(path.join(linkDir, "std_cli", "expected.out"), "utf8")
    check(
      "link/std_cli: nish/cli prints the same menu under runtime/nish.mjs as natively",
      run.status === 0 && run.stdout === want,
      `exit ${run.status}\n--- native (expected.out)\n${want}--- node\n${run.stdout}${run.stderr}`
    )
  }

  // A game calls `flush` on a screen made before its frame loop. Were the call to
  // store into the screen (growing its byte buffer, say), the loop could not take
  // a pass's string back, and a 200×60 frame would keep its ~100 KB to the end of
  // the run on every pass. std_term's frame loop holds the placement to `pass`.
  if (!only || "std_term".includes(only) || "term-frame-loop".includes(only)) {
    const arenaFile = path.join(buildDir, "std_term.arena.json")
    const placed = spawnNish(
      [
        path.join(linkDir, "std_term", "main.ts"),
        "-o",
        path.join(buildDir, "std_term-arena") + "/",
        "--emit-arena",
        arenaFile,
      ],
      { cwd: root, encoding: "utf8" }
    )
    const main =
      placed.status === 0
        ? JSON.parse(fs.readFileSync(arenaFile, "utf8")).functions.find((f) => f.symbol === "nish_main")
        : undefined
    const sites = main === undefined ? [] : main.sites
    const piling = sites.filter((s) => s.accumulates === true)
    check(
      "link/std_term: a frame loop's `flush` is taken back every pass, and nothing in main piles up",
      sites.some((s) => s.callee === "Screen.flush" && s.placement === "pass") && piling.length === 0,
      placed.status !== 0
        ? `exit ${placed.status}\n${placed.stderr}`
        : JSON.stringify(main === undefined ? null : piling)
    )
  }
}

export const pageCSections = () => {
  if (!picks("pageC")) {
    return
  }
  // ---- page-c: a page that links C sources ------------------------------------
  //
  // scripts/build.sh compiles a package's C into a wasm page (WP115 S1), against
  // runtime/page-libc.c and a WASI sysroot's libc.a. The IR here is written by
  // hand, so nothing waits on what the compiler makes of a `nish.link`; the
  // compiler's own pages are tests/page-c/calls.js, called at the end. Node is
  // the page.
  if (!selects("page-c")) {
    return
  }
  if (!HAS_CLANG || !WASI_SYSROOT || !has("wasm-ld")) {
    skip("skipped: page-c needs clang, wasm-ld and a WASI sysroot (set WASI_SYSROOT) to link C into a page")
    return
  }
  const dir = path.join(root, "tests/page-c")
  const at = (name) => path.join(dir, name)
  const out = path.join(buildDir, "page-c")
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const runtime = (name) => path.join(root, "runtime", name)
  const env = { ...process.env, WASI_SYSROOT }
  const build = (inputs, output, flags) => wasmHostLink(inputs, ["-o", output, ...flags], env)
  const page = (ll, name, flags, profile = "wasm-host") => {
    const wasm = path.join(out, `${name}.wasm`)
    return { wasm, run: build([at(ll), runtime("runtime-wasm.c")], wasm, ["--profile", profile, ...flags]) }
  }
  /** The module a build wrote, or undefined; `Module.imports` says what it asks for. */
  const moduleOf = ({ wasm, run }) =>
    run.status === 0 ? new WebAssembly.Module(fs.readFileSync(wasm)) : undefined
  const instantiate = (module) => new WebAssembly.Instance(module, {}).exports
  /** What a page answers, or what stopped it: a trap is an answer here. */
  const answer = (call) => {
    try {
      return call()
    } catch (error) {
      return String(error)
    }
  }
  const linkFile = (name, args) => {
    const file = path.join(out, name)
    fs.writeFileSync(file, args.map((arg) => `${arg}\n`).join(""))
    return file
  }

  // Two C files, one of them with a header and a define of its own.
  const twoFiles = [
    ...["--link-source", at("twice.c"), "--link-include", at("include"), "--link-define", "WANTED=2"],
    ...["--link-source", at("report.c"), "--link-lib", "m"],
  ]
  // What a page exports of the runtime, whether it links C or not.
  const arena = [
    "nish_arena_mark",
    "nish_arena_release",
    "nish_alloc_array",
    "nish_reset_arena",
    "nish_free_arena",
  ]
  const viaFile = linkFile("two.link", twoFiles)
  for (const [profile, how, flags] of [
    ["wasm", "the flags themselves", twoFiles],
    ["wasm-host", "the flags themselves", twoFiles],
    ["wasm-host", "a --link-file", ["--link-file", viaFile]],
    ["wasm-host", "--opt speed --cpu simd128", [...twoFiles, "--opt", "speed", "--cpu", "simd128"]],
  ]) {
    const built = page("main.ll", `two-${profile}`, flags, profile)
    const module = moduleOf(built)
    const answered = module && answer(() => instantiate(module).run(20))
    check(
      `page-c: IR that calls two C files runs under --profile ${profile}, given ${how}`,
      answered === 41,
      `run(20) = ${answered}\n${shown(built.run)}`
    )
    const names = module ? WebAssembly.Module.exports(module).map((each) => each.name) : []
    check(
      `page-c: that page (${profile}, ${how}) exports what its IR defines and imports nothing`,
      module !== undefined &&
        names.filter((name) => !arena.includes(name)).join(" ") === "memory run" &&
        WebAssembly.Module.imports(module).length === 0,
      `exports: ${names.join(" ")}\n${shown(built.run)}`
    )
  }

  // Memory 1 mirrors the program's storage, so it has to reach past it, and not
  // past the C heap. The C here never allocates; under LTO (--opt speed) the
  // linker meets the program's storage last.
  for (const level of ["size", "speed"]) {
    const built = page("memories.ll", `memories-${level}`, [...twoFiles.slice(0, 6), "--opt", level])
    const module = moduleOf(built)
    const both = module && instantiate(module)
    const answered = both && answer(() => both.run(21))
    const end = both && both["nish_storage_0_data.data"].value + 4096
    const mirrored = both?.memory.buffer.byteLength
    check(
      `page-c: at --opt ${level} a page with two memories mirrors its storage, and not the C heap`,
      answered === 42 && end <= mirrored && mirrored < 16 * 1048576,
      `run(21) = ${answered}, storage ends at ${end}, memory 1 has ${mirrored} bytes\n${shown(built.run)}`
    )
  }

  // What a source's compile reads is asked with the flags a page compiles it with.
  const reads = build([], path.join(out, "depends"), [
    ...["--profile", "wasm-host", "--link-depends", at("threads.c")],
  ])
  check(
    "page-c: --link-depends lists the headers a page's C is compiled with",
    reads.status === 0 && reads.stdout.includes("runtime/page-libc/pthread.h"),
    shown(reads)
  )

  // --link-file is a native link's too, and an empty one is a program with no C.
  const native = path.join(out, "native")
  const nativeFile = linkFile("native.link", twoFiles.slice(0, 6))
  const nativeBuild = build([at("native.ll"), runtime("runtime.c")], native, [
    ...["--profile", "debug", "--link-file", nativeFile],
  ])
  const nativeRun = nativeBuild.status === 0 ? spawnSync(native, { encoding: "utf8" }) : nativeBuild
  check(
    "page-c: a native link reads the same --link-file",
    nativeRun.status === 42,
    `${shown(nativeBuild)}\n${shown(nativeRun)}`
  )
  const empty = linkFile("empty.link", [])
  const bare = fs.mkdtempSync(path.join(out, "bare-"))
  const bareLl = path.join(bare, "bare.ll")
  fs.writeFileSync(bareLl, "define i32 @run() {\n  ret i32 7\n}\n")
  const bareBuild = (name, flags) => {
    const wasm = path.join(bare, name)
    const run = build([bareLl, runtime("runtime-wasm.c")], wasm, ["--profile", "wasm-host", ...flags])
    return { run, bytes: run.status === 0 ? fs.readFileSync(wasm) : Buffer.alloc(0) }
  }
  const without = bareBuild("without.wasm", [])
  const withEmpty = bareBuild("with.wasm", ["--link-file", empty])
  check(
    "page-c: an empty --link-file leaves a page with the bytes it has without one",
    without.bytes.length > 0 && without.bytes.equals(withEmpty.bytes),
    `${without.bytes.length} and ${withEmpty.bytes.length} bytes\n${shown(withEmpty.run)}`
  )

  const llvmSize = ["llvm-size", "llvm-size-18"].find(has)
  if (llvmSize === undefined) {
    skip("llvm-size not installed: runtime/page-libc.c's CODE budget is not measured")
  } else {
    // The flags are build.sh's own line, so the row measures what a page links.
    const flags = (
      /^\s*page_compile=\((.*)\)$/m.exec(fs.readFileSync(path.join(root, "scripts/build.sh"), "utf8"))?.[1] ??
      ""
    )
      .replace('"$sysroot"', WASI_SYSROOT)
      .replace('"$page_libc"', runtime("page-libc"))
      .split(" ")
    const object = path.join(out, "page-libc.o")
    const compiled = spawnSync(
      process.env.CC || "clang",
      [...flags, "-Oz", "-c", runtime("page-libc.c"), "-o", object],
      { encoding: "utf8" }
    )
    const size = compiled.status === 0 ? spawnSync(llvmSize, ["-A", object], { encoding: "utf8" }) : compiled
    const bytes = Number(/^CODE\s+(\d+)/m.exec(size.stdout)?.[1] ?? Number.NaN)
    check(
      `page-c: runtime/page-libc.c's CODE at -Oz fits the ${PAGE_LIBC_CODE_BUDGET} byte budget`,
      bytes <= PAGE_LIBC_CODE_BUDGET,
      Number.isNaN(bytes)
        ? shown(size)
        : `CODE ${bytes}: shrink the addition, or raise PAGE_LIBC_CODE_BUDGET with its docs/wp7-runtime.md row`
    )
  }

  // The heap, the host's stand-ins and the one-thread pthreads, asked from C.
  // Each check answers the line that failed, so the line is what a failure shows.
  const library = page("library.ll", "library", [
    ...["--c-heap", "1"],
    ...["heap.c", "host.c", "threads.c", "stack.c"].flatMap((name) => ["--link-source", at(name)]),
  ])
  const libraryModule = moduleOf(library)
  check(
    "page-c: C that allocates, prints, asks the time and locks links with no import left",
    libraryModule !== undefined && WebAssembly.Module.imports(libraryModule).length === 0,
    shown(library.run)
  )
  if (libraryModule !== undefined) {
    const lib = instantiate(libraryModule)
    for (const [name, file, what] of [
      ["checkHeap", "heap.c", "malloc, calloc, realloc, free and aligned_alloc keep their contracts"],
      ["checkHost", "host.c", "output is taken, and a clock, a file or a variable is not there"],
      ["checkThreads", "threads.c", "pthreads and semaphores answer for one thread"],
      ["checkStack", "stack.c", "the stack is 1 MiB, below everything else in memory"],
    ]) {
      const line = answer(lib[name])
      check(`page-c: ${what}`, line === 0, `tests/page-c/${file}:${line}`)
    }
    const before = lib.memory.buffer.byteLength
    const blocks = lib.spend(1000)
    const rounds = answer(() => lib.churn(20000))
    check(
      "page-c: 20,000 rounds of malloc, printf and free leave memory and the heap as they were",
      rounds === 20000 &&
        blocks > 1000 &&
        lib.spend(1000) === blocks &&
        lib.memory.buffer.byteLength === before,
      `${rounds} rounds, ${blocks} then ${lib.spend(1000)} blocks, ${before} then ${lib.memory.buffer.byteLength} bytes`
    )
    for (const [which, what] of [
      "locking a mutex twice",
      "waiting on a condition nobody can signal",
      "waiting on an empty semaphore",
      "freeing a block twice",
      "exit",
      "freeing a block twice after it joined the one before",
      "a stack that is spent",
    ].entries()) {
      const stopped = answer(() => instantiate(libraryModule).misuse(which))
      check(`page-c: ${what} traps`, /RuntimeError/.test(String(stopped)), String(stopped))
    }
  }

  // What a page has not, refused by the name of the call the C reaches.
  const refusal = (define) =>
    page("refused.ll", `refused-${define}`, ["--link-source", at("refused.c"), "--link-define", define])
  for (const [define, what] of [
    ["NONE", "a call that nothing reaches"],
    // wasi-libc's own `close` asks for a host's directories once the page names `fopen`.
    ["PRINTS", "an fopen that nothing reaches, beside a printf that is,"],
  ]) {
    const built = refusal(define)
    const answered = answer(() => instantiate(moduleOf(built)).run())
    check(`page-c: ${what} refuses no page`, answered === 7, `run() = ${answered}\n${shown(built.run)}`)
  }
  const noDefinition = (name) =>
    `error: nothing in the page defines ${name}: the source that does belongs in the package's nish.link sources`
  for (const [define, message] of [
    ["OPENS_FILE", "error: path_open: the C opens or reads a file, which a page has none of"],
    ["READS_INPUT", "error: fd_read: the C opens or reads a file, which a page has none of"],
    ["USES_NETWORK", "error: sock_recv: the C uses the network; use `nish/host/fetch` or `nish/host/socket`"],
    ["POLLS", "error: poll_oneoff: the C calls it, and a page has nothing that answers"],
    ["ASKS_HOST", "error: page.ask: the C imports it, and only a page's Nish asks its host for anything"],
    ["UNDEFINED", noDefinition("somewhere_else")],
    ["JUMPS", noDefinition("setjmp")],
  ]) {
    const { wasm, run } = refusal(define)
    check(
      `page-c: C that reaches ${define} is refused by name, and leaves no page`,
      run.status === 2 && run.stderr.includes(message) && !fs.existsSync(wasm),
      shown(run)
    )
  }

  // A module the check cannot read is refused, not taken for one that imports nothing.
  const cut = path.join(out, "cut.wasm")
  fs.writeFileSync(cut, Buffer.from([0, 97, 115, 109, 1, 0, 0, 0, 0, 5, 1]))
  const cutRun = spawnSync(process.execPath, [runtime("page-libc/check.mjs"), cut], { encoding: "utf8" })
  check(
    "page-c: a module cut short is no module without imports",
    cutRun.status !== 0 && cutRun.stderr.includes("section 0 runs past the end of the module"),
    shown(cutRun)
  )

  // Flags a page cannot take. None of these gets as far as a link, but the last two.
  const oneSource = ["--link-source", at("report.c")]
  const hostObject = path.join(out, "host.o")
  spawnSync(process.env.CC || "clang", ["-c", at("count.c"), "-o", hostObject])
  // Asked of clang, as build.sh asks for its own.
  const archiver = spawnSync(process.env.CC || "clang", ["-print-prog-name=llvm-ar"], {
    encoding: "utf8",
  }).stdout.trim()
  const hostArchive = path.join(out, "libhost.a")
  spawnSync(archiver, ["rcs", hostArchive, hostObject])
  for (const [flags, message] of [
    [["--link-lib", "z"], "--link-lib z: a page has no system libraries to link"],
    [["--link-dir", "/opt"], "a page has none: name the library's sources with --link-source instead"],
    [["--link-framework", "Metal"], "a page has none: name the library's sources"],
    [["--link-rpath", "/opt"], "a page has none: name the library's sources"],
    [["--threads", ...oneSource], "a --threads page cannot link C: its C library has one thread"],
    [["--c-heap", "4"], "--c-heap is malloc's memory in a page that links C"],
    ...["0", "1025", "x"].map((mib) => [
      ["--c-heap", mib, ...oneSource],
      `--c-heap takes a whole number of MiB from 1 to 1024, not '${mib}'`,
    ]),
    [["--link-file", path.join(out, "missing.link")], "missing.link' is not a file"],
    [["--link-source", at("count.cpp")], "count.cpp is C++, and a page has no C++ standard library to link"],
    [
      ["--link-source", at("count.cxx")],
      "--link-source takes the absolute path of a .c, .cpp or .cc file, not",
    ],
    [["--link-file", linkFile("other.link", ["--opt", "speed"])], "has '--opt' where a --link- flag belongs"],
    [["--link-file", linkFile("short.link", ["--link-lib"])], "ends after --link-lib, which takes a value"],
    [
      ["--memory", "4", ...twoFiles],
      "a heap of 16 MiB, which do not fit its --memory 4: name a larger --memory or a smaller --c-heap",
    ],
    [
      ["--link-prebuilt", hostObject],
      "a page links wasm: build that --link-prebuilt with --target=wasm32-wasi",
    ],
    [
      ["--link-prebuilt", hostArchive],
      "a page links wasm: build that --link-prebuilt with --target=wasm32-wasi",
    ],
  ]) {
    const { run } = page("main.ll", "flags", flags)
    check(
      `page-c: ${flags
        .slice(0, 2)
        .map((flag) => path.basename(flag))
        .join(" ")} is refused: ${message}`,
      run.status === 2 && run.stderr.includes(message),
      shown(run)
    )
  }

  // Constructors: the loader calls `_initialize`, which runs them once. Where a
  // page names no `__wasm_call_ctors` the linker runs them before every call.
  const object = path.join(out, "count.o")
  const archive = path.join(out, "libcount.a")
  const compiled = spawnSync(
    process.env.CC || "clang",
    ["--target=wasm32-wasi", `--sysroot=${WASI_SYSROOT}`, "-O2", "-c", at("count.cpp"), "-o", object],
    { encoding: "utf8" }
  )
  const archived = spawnSync(archiver, ["rcs", archive, object], { encoding: "utf8" })
  for (const [what, flags] of [
    ["a C++ archive", ["--link-prebuilt", archive]],
    ["a C source", ["--link-source", at("count.c")]],
  ]) {
    const built = page("count.ll", `count-${path.extname(flags[1]).slice(1)}`, flags)
    const module = moduleOf(built)
    const page1 = module && instantiate(module)
    const first = page1 && answer(page1.run)
    const counts = page1 && [first]
    if (page1 !== undefined) {
      answer(page1._initialize)
      answer(page1._initialize)
      for (let i = 0; i < 10; i++) {
        counts.push(answer(page1.run))
      }
    }
    check(
      `page-c: the constructor of ${what} runs once, when the loader calls _initialize`,
      counts?.join(" ") === `0${" 1".repeat(10)}`,
      `counts: ${counts?.join(" ")}\n${shown(compiled)}\n${shown(archived)}\n${shown(built.run)}`
    )
  }

  // LLVM bitcode for wasm32, which wasm-ld links as it does an object.
  const bitcode = path.join(out, "count.bc")
  spawnSync(process.env.CC || "clang", ["--target=wasm32", "-c", "-emit-llvm", at("count.c"), "-o", bitcode])
  const objects = { wasm: object, archive, bitcode, host: hostObject }
  runPageCallChecks({ root, nish: NISH, out, env, build, check, shown, objects })
}
