# The playground page: share links, Run and Stop, stdin and the serve mode

The record for WP98 S3, the page at `playground/index.html` that edits a
program, builds it with the compiler in a worker, runs it in a second worker
and writes its output to a terminal. It says what was checked, how, what was
found, and which test pins each answer. The `file:line` anchors are at the S3
branch's own files, on top of `main` `afdb9bd3`, except those into
`playground/build.mjs`, which are at S4's, and those into `main.mjs` and
`worker/run.mjs`, which are at the change that fixed PG-4.

## Scope

| File | What |
| --- | --- |
| `playground/page/share.mjs` | `encodeShare` and `decodeShare`: the share link's deflate-raw and base64url, its hash cap, its inflate cap and its UTF-8 decode |
| `playground/page/main.mjs` | `load`, which fills the editor from a share link; the terminal's link provider; the refusal note; the terminal writes of diagnostics and program output; the stdin `handOver`; the count of output shown, which the run worker waits on; Run, Stop and `finish` |
| `playground/worker/run.mjs` | The run worker: the program's stdin over a `SharedArrayBuffer` and `Atomics.wait`, its stdout and stderr as messages, and its wait for the terminal once too much output is still to be shown |
| `playground/worker/build.mjs` | The build worker, which runs `playground/pipeline.mjs` on the editor's source |
| `playground/worker/check.mjs` | The check worker, which runs the compile step alone on the text being typed, and `createLiveCheck`, the page's side of it. The public page does not start it yet (WP116 S10) |
| `playground/build.mjs` | `--serve`, the local server the checks and a contributor use |
| `web/wasi.mjs` | The `stdin` reader `WasiHost` takes, and `#stdinRead`, which fills a read of fd 0 from it |

The pipeline itself (`playground/pipeline.mjs`) is S2's. The deployed site's
headers are `playground/_headers`, which `--serve` answers with too; how
Cloudflare builds and deploys the site is SC-36 in
[supply-chain.md](supply-chain.md).

## Threat model

The attacker writes a share link (`#code=…`) and gets someone to open it. They
control the hash: its length, its base64url text, the deflate stream inside
and the bytes that stream inflates to. If the person presses Run they also
control the program, and so everything it writes to stdout and stderr and
every diagnostic the compiler prints about it. The attacker wants to:

- run code in the page, or run the program, without the person pressing Run;
- hang or exhaust the tab while the link is read, or while the program runs;
- keep a program running after the person presses Stop;
- hang or exhaust the tab through the check that runs while a program is
  typed, which takes no press of Run once a page uses it;
- reach a file outside the served directory through `--serve`.

The program runs inside a worker as a WASI module; what the module can reach
is the run worker's imports, which `web/wasi.mjs` and `worker/run.mjs` give it.

## Method

- Read `load` and every path from `decodeShare` to the editor, and listed what
  starts a worker: the page's two `new Worker` calls (`main.mjs:193`,
  `main.mjs:346`) are reached from Run's handler.
- Wrote each case below, then removed its guard and ran the case against the
  change, once each:
  - `load` calling Run after `setSource` (the `runonload` mutant);
  - the hash cap test in `decodeShare` (`len`);
  - the inflate cap test and its `reader.cancel()` (`cap`);
  - `fatal: true` in the UTF-8 decode (`fatal`);
  - each of `encodeShare`'s two caps (`encSrc`, `encHash`);
  - `runner?.terminate()` in `finish` (`noterm`);
  - the `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy`
    headers in `--serve`, which it now reads from `dist/_headers` (`nocoop`);
  - the serve mode's containment test, as `startsWith(base)` without the
    separator (`pfx`) and as `true` (`any`);
  - the run worker's wait for the terminal (`nowait`), the page's waking it
    (`nowake`), every message after the first of a long write (`piece`),
    and stderr's colour round the whole write, not each piece (`recolour`).
  Each mutant failed the check named for it under Properties. The Chromium
  mutants ran the whole browser list, and each failed only its own checks,
  except that `nocoop` also fails the stdin check, which needs a
  `SharedArrayBuffer`; the share and serve mutants ran their own probe.
- Did the same for the check worker and its page side, one mutant at a time
  over `tests/playground/check.mjs`: the text cap never tested (`no-cap`) and
  tested against `main.ts` alone (`cap-main-only`), a slow check never ended
  (`no-end`), an answer sent before newer texts are read (`no-yield`), an
  answer about an older text shown (`answer-any`), and an edit that leaves the
  pause before it running (`no-clear-pause`). Each failed the checks named
  for it.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| PG-1 | Low | `playground/page/main.mjs:277`, `main.mjs:356` | The program's stdout and stderr, and the compiler's diagnostics about it, are written to xterm.js unescaped, so a program can print escape sequences: move the cursor, recolour or clear the terminal, or print text shaped like a `main.ts:L:C` line, which the link provider makes clickable; a click moves the editor's cursor. Reaching it takes the person pressing Run on the attacker's program, which is what a playground is for. A query sequence xterm.js answers (a cursor position report) comes back through `terminal.onData`, which `main.mjs:153` reads as typing; it drops each whole escape sequence (`ESC [` … final byte, `ESC O` and one character, or `ESC` and one character) before it echoes or queues anything, so such a reply does not reach the program's stdin. No check sends one. The page loads no xterm.js addon but `FitAddon` and sets no title handler. | Open, untested: a terminal that shows a program's output shows its escapes. No check pins which sequences xterm.js answers or ignores. |
| PG-2 | Low | `playground/page/share.mjs:59`, `share.mjs:64` | Share wrote a link for any source, so a source past 256 KiB, or one whose link passed the 128 Ki-character hash cap, gave a link that `decodeShare` then refused. | Fixed: `encodeShare` returns `null` past either cap and Share says the program is too large. Test: `${name}: Share writes no link for a source past either cap`, which fails under `encSrc` and under `encHash`. |
| PG-3 | Low | `playground/page/main.mjs:137` | `handOver` gives the run worker at most `STDIN_BYTES` (64 KiB) of typed input per read and keeps the rest queued, so a paste larger than the shared buffer reaches the program in parts. The bound is read from the code only. | Open, untested: no check pastes more than 64 KiB. |
| PG-4 | Low | `playground/worker/run.mjs:63`, `playground/page/main.mjs:356` | The run worker posted a message for every write and nothing held it back, so a program that prints in an endless loop posted faster than xterm.js reads. The page fell behind until Stop no longer answered, and the tab's memory grew until the browser ended it (#3811). Reaching it takes the person pressing Run on the attacker's program. | Fixed: the worker counts the output it has posted in the shared `control[2]`, the page takes it off once the terminal has read it, and past 256 Ki the worker sleeps until it does. Before, the renderer held 6,975 MB after 33 s and the page had stopped answering; after, it stays under 650 MB for two minutes and Stop answers at once. Test: `${name}: Chromium: a program that prints in an endless loop leaves the page answering, and Stop takes effect within a second`, which fails under `nowait`. A page that is not cross-origin isolated has no shared memory to wait on and is not held back; the deployed site and `--serve` are both isolated. The bound is on output waiting to be shown, not on what xterm.js keeps: it holds every combining mark printed to one cell, so a program that prints those without end and without a newline should still grow the tab (read from its code, untested). |

## Properties

| Property | Holds by | Test that fails without it |
| --- | --- | --- |
| Opening a share link starts no worker and writes nothing to the terminal: the source goes to the editor and Run waits for the person | `load` (`main.mjs:439`) calls `decodeShare` and `setSource` and nothing else | `${name}: Chromium: a share link runs nothing: no worker starts and the terminal stays empty` (`runonload`) |
| A malformed link is refused in the status line, the first example is shown, and nothing runs | `load`'s `shared?.error` branch (`main.mjs:449`) | `${name}: Chromium: a malformed share link is refused in the status line and runs nothing` (`runonload`) |
| A hash longer than 128 Ki characters is refused before it is decoded or inflated | `decodeShare`'s length test (`share.mjs:78`) | `${name}: a share link longer than the hash cap is refused before it is inflated` (`len`) |
| A link that inflates past 256 KiB is refused, and the inflate stops there | the running size test and `reader.cancel()` (`share.mjs:95`) | `${name}: a small share link that inflates past 256 KiB is refused` (`cap`) |
| Bytes that are not UTF-8 are refused, not replaced | `TextDecoder` with `fatal: true` (`share.mjs:105`) | `${name}: a share link whose bytes are not UTF-8 is refused` (`fatal`) |
| Stop ends a program that never returns within a second, and its worker closes | `finish` terminates the run worker (`main.mjs:375`) | `${name}: Chromium: Stop answers within a second for a program that never returns, and its worker closes` (`noterm`) |
| A program's output waiting to be shown is bounded, so one that prints without end leaves the page answering and Stop working | `printer` sleeps while `control[2]` is at `OUTPUT_LIMIT` or more (`worker/run.mjs:63`), and the page takes off what the terminal has read (`main.mjs:356`) | `${name}: Chromium: a program that prints in an endless loop leaves the page answering, and Stop takes effect within a second` (`nowait`) |
| A write longer than may wait to be shown reaches the terminal whole | `printer` sends every piece of it (`worker/run.mjs:59`), the page wakes it as the terminal reads (`main.mjs:356`), and stderr's colour goes round the whole write, not each piece | `${name}: Chromium: a write longer than may wait to be shown reaches the terminal whole, an escape sequence across a cut included` (`piece`, `nowake`, `recolour`) |
| The page is cross-origin isolated under `--serve`, so stdin's `SharedArrayBuffer` exists | the COOP and COEP headers of `playground/_headers`, which `serve` (`build.mjs:351`) gives every answer | `${name}: Chromium: the server sends COOP and COEP, so the page is cross-origin isolated` (`nocoop`); `${name}: the serve mode sends the headers dist/_headers gives a path` |
| The deployed site is isolated the same way on every path, a missing one included, and no file is kept past a deploy without asking | the `/*` rule of `playground/_headers`, which Cloudflare reads from `dist/` | `${name}: dist/_headers gives every path COOP same-origin and COEP require-corp`; `${name}: dist/_headers gives every path one Cache-Control, which revalidates` |
| `--serve` answers a file under its directory and 404s a path that leaves it, a sibling directory whose name starts with the same text included | `file.startsWith(base + sep)` (`build.mjs:347`) | `${name}: the serve mode answers a file under its directory and 404s a path that leaves it` (`pfx`, `any`) |
| A text longer than 256 Ki characters, over all its files, is not checked | the length test in `answer` (`worker/check.mjs`) | `${name}: the live check: a program over 256 Ki characters, counted over its files, is not checked` (`no-cap`, `cap-main-only`) |
| Typing starts nothing until it has stopped for 300 ms | `schedule` (`worker/check.mjs`) | `${name}: the live check: nothing starts before the first edit's 300 ms are over, and typing on starts them again` (`no-clear-pause`) |
| A text that keeps the compiler busy does not keep a worker busy: past 2 s the page ends it, and the next text gets a new one | the `limit` timer in `listen`, which calls `end` (`worker/check.mjs`) | `${name}: the live check: a check that computes for 2 s is ended with its worker, and the next starts a new one` and `${name}: the live check: a worker that never yields is ended, and a new one answers the newest text` (`no-end`) |
| Texts sent faster than they are checked do not pile up: only the newest waits, and only its diagnostics are sent and shown | `drain`'s one `waiting` text, and `answered`'s id test (`worker/check.mjs`) | `${name}: the live check: ten texts sent quickly get the last one's answer only` (`no-yield`); `${name}: the live check: an answer about an older text is not shown` (`answer-any`) |

`${name}` is `playground`. The share link's round trip is pinned by
`${name}: a share link carries a source with non-ASCII text back exactly` and
`${name}: Chromium: a share link opened in a fresh page restores the source
exactly`. The base64url pattern test in `decodeShare` (`share.mjs:38`) is not
cited as a guard: `atob` refuses the same text without it.

## Tests

- `${name}: Chromium: a share link runs nothing: no worker starts and the terminal stays empty`
- `${name}: Chromium: a malformed share link is refused in the status line and runs nothing`
- `${name}: Chromium: Stop answers within a second for a program that never returns, and its worker closes`
- `${name}: Chromium: a program that prints in an endless loop leaves the page answering, and Stop takes effect within a second`
- `${name}: Chromium: a write longer than may wait to be shown reaches the terminal whole, an escape sequence across a cut included`
- `${name}: Chromium: the server sends COOP and COEP, so the page is cross-origin isolated`
- `${name}: Chromium: a share link opened in a fresh page restores the source exactly`
- `${name}: a share link carries a source with non-ASCII text back exactly`
- `${name}: a share link longer than the hash cap is refused before it is inflated`
- `${name}: a small share link that inflates past 256 KiB is refused`
- `${name}: a share link whose bytes are not UTF-8 is refused`
- `${name}: Share writes no link for a source past either cap`
- `${name}: the serve mode answers a file under its directory and 404s a path that leaves it`
- `${name}: the live check: a program over 256 Ki characters, counted over its files, is not checked`
- `${name}: the live check: nothing starts before the first edit's 300 ms are over, and typing on starts them again`
- `${name}: the live check: a check that computes for 2 s is ended with its worker, and the next starts a new one`
- `${name}: the live check: a worker that never yields is ended, and a new one answers the newest text`
- `${name}: the live check: ten texts sent quickly get the last one's answer only`
- `${name}: the live check: an answer about an older text is not shown`

The Chromium checks are reported as `${name}: Chromium: ${wanted}`, each
`wanted` a string of `browserChecks` in the `playground` section of
`tests/run.js`.
