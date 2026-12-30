---
name: WP116 — a Nish code editor, best on a phone
overview: nish/ui gains a code editor (colours, wrapping, find, completion, live errors) whose phone editing is designed first, with the keyboard, handles, magnifier, menu, key row and gestures drawn and tested for touch. It then replaces CodeMirror in the playground in one change.
priority: -80
issue: 4287
stages:
  - id: editor-s1-phone-test
    title: WP116 S1 — a bare phone prototype the owner tries
    goal: A test page on the playground's site shows whether typing, selecting and scrolling in text we draw ourselves feels right on a real iPhone and a real Android phone, before anything is built on it.
    verification: node tests/run.js playground && node tests/run.js ci-scope && node tests/run.js third-party-licence && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4288
    todos:
      - id: editor-s1-page
        content: Add playground/phone-test/ with a page and a Nish program that draws 200 lines in a monospace font; done when playground/build.mjs writes dist/phone-test/ and Chromium shows the text — see WP116 S1
        status: pending
      - id: editor-s1-mirror
        content: Write playground/phone-test/mirror.mjs, the hidden textarea that takes the phone keyboard's edits; done when every recorded sequence in the check gives the expected text and cursor — see WP116 S1
        status: pending
      - id: editor-s1-touch
        content: Add tap, drag to scroll, long press, two handles and a sideways cursor drag to the prototype; done when a check drives each with real touch events in Chromium — see WP116 S1
        status: pending
      - id: editor-s1-report
        content: Add the checklist and its Copy report button to the page; done when a check reads back a report that names the browser and each answer and holds no typed text — see WP116 S1
        status: pending
      - id: editor-s1-owner
        content: Ask the owner for the first phone test on the stage's issue and record the result there and on WP92 S13; done when both phones pass or the owner has decided what happens instead — see WP116 S1
        status: pending
  - id: editor-s2-text
    title: WP116 S2 — the text, its undo and its cursors
    goal: A plain std module holds a program's text, edits it anywhere at a constant cost, undoes it, and moves a cursor by whole visible characters.
    verification: node tests/run.js ui_editor_text && node tests/run.js selfhost && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4289
    todos:
      - id: editor-s2-buffer
        content: Add std/ui/editor/buffer.ts with the gap buffer and its line index; done when 10,000 random edits match a plain-string model and allocate nothing after setup — see WP116 S2
        status: pending
      - id: editor-s2-undo
        content: Add undo and redo that group a typing run; done when undoing every edit of the random run gives back the first text and cursor — see WP116 S2
        status: pending
      - id: editor-s2-moves
        content: Add std/ui/editor/moves.ts with moves by visible character, word, line and page; done when the emoji, flag, accent and CRLF cases each move in one step — see WP116 S2
        status: pending
      - id: editor-s2-commands
        content: Add the editing commands (indent, unindent, comment, bracket pairs, new line that keeps the indent, move and duplicate line); done when each has a case and is one undo step — see WP116 S2
        status: pending
  - id: editor-s3-tokens
    title: WP116 S3 — colours, brackets and names from the text
    goal: The editor knows each word's kind, each bracket's partner, the names in the file and the next larger thing to select, and redoes only the lines an edit changed.
    verification: node tests/run.js ui_editor_tokens && node tests/run.js selfhost && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4290
    todos:
      - id: editor-s3-lexer
        content: Add std/ui/editor/tokens.ts, a lexer that starts at any line from a one-word state; done when its tokens equal src/syntax/lexer.ts's over the corpus, comments aside — see WP116 S3
        status: pending
      - id: editor-s3-incremental
        content: Re-lex only from the edited line until the state matches again; done when a random edit run equals a full lex after each edit and a counter shows the lines it read — see WP116 S3
        status: pending
      - id: editor-s3-expand
        content: Add expand and shrink selection from word to expression to line to block; done when each step on the fixture selects the range the case names — see WP116 S3
        status: pending
      - id: editor-s3-names
        content: Add completion from keywords and the file's names, nearest first; done when typing cou offers counter in the fixture and nothing is offered in a string or comment — see WP116 S3
        status: pending
  - id: editor-s4-widget
    title: WP116 S4 — the editor on a computer
    goal: codeEditor() is a nish/ui widget with coloured, wrapped text, line numbers, error marks, find and completion, driven by keyboard and mouse, natively and in a browser.
    verification: node tests/run.js ui_editor && node tests/run.js gfx && node tests/run.js selfhost && node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4291
    todos:
      - id: editor-s4-view
        content: Add std/ui/editor.ts and std/ui/editor/view.ts with wrapped, coloured, visible-only lines and the line numbers; done when a 50,000-line file lays out and draws only the lines in view — see WP116 S4
        status: pending
      - id: editor-s4-input
        content: Wire keyboard, mouse, clipboard and composition through WP92's focus, events and text input; done when the scenario cases assert text and selection for each — see WP116 S4
        status: pending
      - id: editor-s4-marks
        content: Add setMarks, jumpTo and the message a mark shows; done when a case places, moves by an edit and clears a mark — see WP116 S4
        status: pending
      - id: editor-s4-panels
        content: Add the find and replace bar and the completion list; done when a case finds, replaces all as one undo step and accepts a completion by key — see WP116 S4
        status: pending
      - id: editor-s4-bench
        content: Add examples/ui/editor.ts and bench/ui-editor and record both sizes and times in docs/BENCHMARKS.md; done when a key in a 2,000-line file allocates nothing and its CPU time is in the table — see WP116 S4
        status: pending
  - id: editor-s5-keyboard
    title: WP116 S5 — the phone keyboard
    goal: Typing with an iPhone or Android keyboard edits our text exactly, the cursor always stays above the keyboard, and a row of code keys sits on top of it.
    verification: node tests/run.js gfx && node tests/run.js ui_editor && node tests/run.js page-sizes && node tests/run.js ci-scope && node examples/gfx/demos/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4292
    todos:
      - id: editor-s5-mirror
        content: Move the tested mirror into runtime/page-gfx-keyboard.mjs that page-gfx.mjs loads on demand; done when S1's recorded sequences pass against the widget and a page without an editor loads no new byte — see WP116 S5
        status: pending
      - id: editor-s5-inset
        content: Report the keyboard's height and keep the cursor in view above it; done when a check with a stand-in visualViewport shows the cursor line inside the visible part at each step — see WP116 S5
        status: pending
      - id: editor-s5-keyrow
        content: Add std/ui/editor/key-row.ts with symbols, Tab, undo, arrows and name suggestions; done when a tap on each key edits the text with the keyboard still open — see WP116 S5
        status: pending
      - id: editor-s5-glyphs
        content: Draw a character the font lacks with the browser's own fonts into the atlas; done when a browser check finds ink for an emoji and a Chinese character, and a 257th glyph drops the oldest — see WP116 S5
        status: pending
      - id: editor-s5-record
        content: Add the keyboard's rows to docs/security/gfx.md with a failing-first check for each bound; done when node scripts/security-scope.mjs names every new file — see WP116 S5
        status: pending
  - id: editor-s6-touch
    title: WP116 S6 — touch, handles and the magnifier
    goal: Placing the cursor, selecting, copying, scrolling and resizing by finger work as a phone's own text field does, plus the gestures only a code editor can offer.
    verification: node tests/run.js ui_editor && node tests/run.js gfx && node tests/run.js selfhost && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4293
    todos:
      - id: editor-s6-gestures
        content: Add std/ui/editor/touch.ts, one state machine that turns finger events into one gesture; done when recorded finger tracks each give the gesture the table names — see WP116 S6
        status: pending
      - id: editor-s6-handles
        content: Draw the selection handles and the magnifier; done when a case drags a handle past the other and past the edge and the selection follows — see WP116 S6
        status: pending
      - id: editor-s6-menu
        content: Add the menu with Cut, Copy, Paste, Select all, Expand and Find; done when a browser check copies and pastes through it inside the tap — see WP116 S6
        status: pending
      - id: editor-s6-pinch
        content: Add pinch to resize the text and the sideways drag that moves the cursor; done when the line under the fingers stays put through a pinch — see WP116 S6
        status: pending
  - id: editor-s7-access
    title: WP116 S7 — the editor with a screen reader
    goal: VoiceOver, TalkBack and a desktop screen reader read the line, the selection and the errors, and every action has a way that needs no gesture.
    verification: node tests/run.js ui_editor && node tests/run.js gfx && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4294
    todos:
      - id: editor-s7-tree
        content: Add std/ui/editor/access.ts that gives WP92 S16's tree the text, selection and marks; done when a check reads them from Chromium's accessibility tree — see WP116 S7
        status: pending
      - id: editor-s7-actions
        content: Give each touch gesture a button or key; done when a case does each row of the gesture table by keyboard alone — see WP116 S7
        status: pending
      - id: editor-s7-motion
        content: Follow the reader's contrast, reduced-motion and text-size settings; done when a browser check emulates each and the drawn frame changes — see WP116 S7
        status: pending
  - id: editor-s8-check
    title: WP116 S8 — errors without pressing Run
    goal: A worker checks the program shortly after typing stops, with the compiler alone and without the 30 MB toolchain.
    verification: node tests/run.js playground && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4295
    todos:
      - id: editor-s8-pipeline
        content: Add createChecker to playground/pipeline.mjs, which runs only the compile step; done when its diagnostics equal a full build's for every playground example and a broken copy of each — see WP116 S8
        status: pending
      - id: editor-s8-worker
        content: Add playground/worker/check.mjs that answers the newest text only; done when a check that sends ten texts quickly gets the last one's answer and no YoWASP file is asked for — see WP116 S8
        status: pending
      - id: editor-s8-time
        content: Measure a check in wasm for the examples and a 2,000-line file and set the pause from it; done when docs/wp98-playground.md holds the table and its noise band — see WP116 S8
        status: pending
  - id: editor-s9-page
    title: WP116 S9 — the new playground on the test address
    goal: The whole new playground, with our editor and its phone layout, runs at the test address while the public page is unchanged.
    verification: node tests/run.js playground && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4296
    todos:
      - id: editor-s9-program
        content: Add playground/editor/main.ts, the page's Nish program, and its bridge playground/page/editor.mjs; done when the bridge gives every call the current page makes on CodeMirror — see WP116 S9
        status: pending
      - id: editor-s9-layout
        content: Build the phone layout with full-screen code and an output panel that slides up; done when a check at phone size runs a program, drags the panel and dismisses it — see WP116 S9
        status: pending
      - id: editor-s9-plain
        content: Fall back to a plain text box when the browser has no WebGPU; done when a check with WebGPU off edits, runs and jumps to an error line — see WP116 S9
        status: pending
      - id: editor-s9-gate
        content: Add the speed and size check against the numbers in Acceptance; done when it fails on CodeMirror's page and passes on ours — see WP116 S9
        status: pending
  - id: editor-s10-replace
    title: WP116 S10 — ours replaces CodeMirror
    goal: After the owner's second phone test, playground.nishlang.com opens our editor and no CodeMirror code is left.
    verification: node tests/run.js playground && node tests/run.js third-party-licence && node tests/run.js ci-scope && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4297
    todos:
      - id: editor-s10-owner
        content: Ask the owner for the second phone test on the stage's issue and wait; done when the owner has answered that both phones pass — see WP116 S10
        status: pending
      - id: editor-s10-swap
        content: Make the new page the public one and delete CodeMirror and the test address; done when git grep -il codemirror finds only the changelog, plans and dated notes — see WP116 S10
        status: pending
      - id: editor-s10-docs
        content: Update the playground's guide page, design note, security record, README and notices; done when each describes the new editor and the guide shows the gestures — see WP116 S10
        status: pending
---

## Context

[The playground](https://playground.nishlang.com) edits a program with CodeMirror 6. Measured on 2026-12-27 in desktop Chromium, on a 2,000-line file (about 11 ms is the test's own floor):

| Editor | Download, gzip | A key, median | A key at 6x slower CPU, median |
| --- | --- | --- | --- |
| CodeMirror as the playground ships it | 169 KB | about 28 ms | about 61 ms |
| CodeMirror without its slow parser | 103 KB | 11 to 12 ms | 37 to 43 ms |
| Monaco, colours only | 727 KB | about 11 ms | 38 to 43 ms |

None of them is good on a phone. Monaco does not support phones, and Zed has no official editor for the browser. CodeMirror gives a phone the browser's own text handling and nothing for code: no key row, no larger selection, no names above the keyboard.

`nish/ui` ([WP92](https://github.com/amritk/nish/issues/2417)) already lays out and draws text. Its todo example is 50 KB of gzipped wasm, 21 KB of page script and an 8 KB font. Its open stages add focus, scrolling, text input, GPU drawing and accessibility, which an editor needs and this plan does not repeat.

This plan adds the editor on top of those, designs it for a finger first, and swaps it into the playground.

## Approach

```mermaid
flowchart LR
  S1[S1 phone prototype] --> S8[S8 live check]
  S1 --> S5[S5 keyboard]
  S2[S2 text] --> S3[S3 tokens]
  S3 --> S4[S4 widget]
  S1 --> S4
  W1[WP92 S13, S14] --> S4
  S4 --> S5
  W2[WP115 S4] --> S5
  S5 --> S6[S6 touch]
  S6 --> S7[S7 screen readers]
  W3[WP92 S16] --> S7
  S7 --> S9[S9 new page]
  S8 --> S9
  S9 --> S10[S10 replace]
```

S1, S2 and S3 need no open stage of another plan. S2 and S3 are plain modules with no drawing and no phone in them, so they go ahead while the owner tests S1. Nothing that draws the editor or takes a phone's input starts until S1 has passed.

1. **The phone keyboard talks to a real, hidden text box.** A keyboard on iPhone or Android only edits a real field. So a transparent `<textarea>` holds a copy of the lines round the cursor, and each change to it becomes one edit of our text. Holding real text there is what makes swipe typing, dictation, autocorrect and the space bar's own cursor drag work. `EditContext` would be cleaner, but Safari and Firefox do not have it, so it is not used.
2. **We draw the cursor, handles, magnifier and menu.** The hidden box is never what the user touches. One state machine decides what a finger means, so scrolling, selecting and moving the cursor cannot fight each other.
3. **Long lines wrap.** Nothing scrolls sideways, which leaves the sideways drag free to move the cursor.
4. **Drawn by the GPU painter.** WP92 S8's CPU painter took 10 ms in wasm for a full 1440 by 900 picture on a computer, too slow to scroll smoothly at a phone's resolution. The prototype uses it anyway, because it exists today, and shows a small text area to keep it quick.
5. **The editor is a `std/` module, the playground is its first user.** `nish/ui/editor` knows Nish's words and nothing of the playground.
6. **The editor's lexer is its own.** `std/` cannot import `src/`, and the compiler's lexer reads a whole file and drops comments. A test holds the two equal over the corpus, so they cannot drift.

### Rules for every stage

- After setup, a key, a scroll frame and a gesture allocate nothing. A test counts arena bytes, as `drawArenaBytes` does for the game demos.
- Text from the page, the clipboard or the keyboard is untrusted. It is checked as UTF-8 and held to a cap, and a bad value is refused with a `Result` or dropped whole.
- Every `std/` module here builds under `--deny-panics`.
- New `std/ui/` files regenerate `docs/reference/`, `scalar.config.json` and the goldens in the same PR.
- A browser check drives touch through Chromium's `Input.dispatchTouchEvent`, not made-up DOM events. Chromium has no phone keyboard, so a check of typing replays an event sequence recorded on a phone or written from the platform's documentation, and says which.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `docs/wp48-layout-survey.txt`, `docs/reference/**` and `tests/self/goldens/**`, `tests/differential/goldens/**` (regenerated, never edited), `scripts/page-sizes.mjs` (one ceiling a line), `docs/wp111-realtime-3d-pages.md` (section 4: a row a new storage name), `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `tests/std-panics.json`, `bench/instructions-exempt.txt`, `scripts/old-idioms.txt`, `docs/BENCHMARKS.md`, `docs/guide/using-nish/standard-library.md`, `docs/guide/index.md`, `tests/suite/ci.js`, `tests/suite/wasm.js`, `tests/suite/bench.js` (a new name in a list), `scripts/ci-scope.mjs` (only the names a stage has pre-approved). A count that follows a list is worked out again after a conflict and never picked from one side.

**Other plans.** WP92's open stages own `std/ui/app.ts`, `std/ui/node.ts` and the painters. This plan adds files beside them and does not edit them except where a stage's Owns says so. WP115 S4 and the open stages of WP112 to WP114 also edit `runtime/page-gfx.mjs`; whichever lands second merges `main` and keeps both.

## WP116 S1 — a bare phone prototype the owner tries

**Owns:** `playground/phone-test/**` (new), `playground/fonts/**` (new), `playground/build.mjs`, `knip.json`, `playground/licenses/**`, `playground/README.md`, `tests/playground/**` (new), `tests/suite/docs.js`, `THIRD_PARTY_NOTICES.md`

**Pre-approved:** `scripts/ci-scope.mjs` — the new files' names only. `knip.json` — one entry for `playground/phone-test/`. Any other change to them is asked about.

Nothing blocks this stage. It uses what `nish/ui` has today: the CPU painter, `std/ui/text.ts` and `std/gfx/touch.ts`.

- **The page** is `https://playground.nishlang.com/phone-test/`. Nothing links to it, and it carries `<meta name="robots" content="noindex">`. The site deploys from `main` only, with no preview addresses, so this is how the owner reaches it from a phone. `playground/build.mjs` compiles `playground/phone-test/main.ts` with `build/nish --target wasm32` and `scripts/build.sh --profile wasm-host`, as `examples/gfx/demos/build.mjs` builds a page, and bundles the page script.
- **The font** is a subset of Cousine 1.21 (Apache-2.0): ASCII, Latin-1, 7 arrows and 40 box-drawing characters, made the way `tests/fonts/README.md` describes, with its licence file and a row in `THIRD_PARTY_NOTICES.md`. It is `playground/fonts/mono-subset.ttf`, with a README beside it that records the exact commands. S4's example and S9's page read it from there. It stays under `playground/` because `.github/workflows/playground.yml` already watches that folder.
- **The mirror,** `playground/phone-test/mirror.mjs`, is a module of its own with no drawing in it, because S5 moves it into the runtime.
  - The `<textarea>` is transparent, sits at the cursor's line and has a font size of at least 16 px, or iPhone zooms the page. It sets `autocapitalize`, `autocorrect` and `autocomplete` to off and `spellcheck` to false.
  - It holds whole lines round the cursor, at most 2 KB, so Backspace at a line's start and the keyboard's own space bar drag have text to work on.
  - An `input` event becomes one edit: the part that differs between the box's old and new text. Android sends key code 229 for most keys, so no decision reads `keydown`, except for the keys of a hardware keyboard.
  - While `isComposing`, the box's text is never written. It is refreshed after the composition ends.
  - A `selectionchange` moves our cursor. Focus is taken inside the tap, or iPhone shows no keyboard.
- **The keyboard's edge** comes from `visualViewport`. iOS 26 can leave `visualViewport.offsetTop` wrong after the keyboard closes, so the page also resets on `blur`.
- **Touch.** Tap places the cursor. A vertical drag scrolls and coasts. A long press selects a word and shows two handles. A sideways drag moves the cursor.
- **The checklist** is on the page itself, under the text, with a pass, poor or fail choice a line and a **Copy report** button. The report holds the answers, the browser's name and version, the screen size and counts of events by kind. It holds no typed text and nothing is sent anywhere.

| # | The owner does | It passes when |
| --- | --- | --- |
| 1 | Types `const total = count + 1` with the normal keyboard | Every character is there, once, in order |
| 2 | Swipe-types three words, and takes a suggestion above the keyboard | The words land where the cursor was |
| 3 | Dictates a short sentence | It appears once |
| 4 | Holds Backspace over two lines | It keeps deleting and speeds up as elsewhere |
| 5 | Holds the space bar and slides | Our cursor follows |
| 6 | Pastes a few lines from another app | They arrive whole |
| 7 | Taps, drags to scroll, long-presses and drags a handle | Each does the one thing it should, at once |
| 8 | Opens and closes the keyboard, and turns the phone | The cursor is never under the keyboard and nothing stays shifted |
| 9 | Types an emoji and an accented letter, then deletes them | Each goes in one press |

**The owner's first test.** The PR says `Refs`, not `Fixes`, for the stage's issue, because merging it does not finish the stage. Once Cloudflare has deployed it, the run opens the page's address to see that it answers, then posts the link and what to do on the issue with the `needs-decision` label. It asks for one iPhone on iOS 26 or later and one Android phone with Gboard.

- **What the owner is testing** is printed on the page: the commit it was built from. The run checks it before it posts the link, and before every later try. Cloudflare deploys only when a push touches `playground/`, so a fix that lies in `std/` or `runtime/` also adds its line to the list of changes in `playground/phone-test/README.md`, which deploys it. If the page still shows an older commit an hour after the merge, the issue asks the owner to press the deploy hook.
- **Pass:** no line failed on either phone. The result is recorded on this issue and on [WP92 S13](https://github.com/amritk/nish/issues/2435), whose browser text box it informs, and the issue closes.
- **A line failed or the owner calls it not good enough:** fix what has a clear cause and ask for one more try. If it still fails, write up what failed and on which phone, and build nothing that depends on it (S4 onwards) until the owner decides.
- **"Poor" with no fail** is a pass. S5 and S6 list each poor line and fix it.

**Tests.** `tests/playground/phone-test.mjs`, run by the `playground` section in Chromium with the flags `tests/gfx/chromium.js` uses for WebGPU. It replays event sequences for lines 1 to 6 and 9 against `mirror.mjs`, drives line 7 with real touch events, and drives line 8 with a stand-in `visualViewport`. The sequences are data files, and the owner's report adds what the phones really sent.

## WP116 S2 — the text, its undo and its cursors

**Owns:** `std/ui/editor/buffer.ts` (new), `std/ui/editor/moves.ts` (new), `std/ui/editor/commands.ts` (new), `tests/cases/ui_editor_text*/**` (new), `bench/std-ui-editor-text.*` (new)

Nothing blocks this stage. It draws nothing and reads no event.

- **`buffer.ts`.** A gap buffer of UTF-8 bytes in a `u8[]`, and the start of each line in a second gap buffer, so an edit near the last one moves few bytes. `makeBuffer(text)`, `replace(from, to, text)`, `lineCount`, `lineOf(offset)`, `lineInto(line, out)`, and `text()` for the whole. The cap is 1 MiB and 50,000 lines; `replace` past it answers an error and changes nothing. Invalid UTF-8 is refused whole.
- **Undo.** A ring that keeps the bytes each edit removed and added, 256 KiB in all, dropping the oldest. A run of typing is one step. It ends at a pause of 500 ms, a cursor move, a line break or a different kind of edit. A `replace` from a command is one step however many places it changes.
- **`moves.ts`.** Moves by visible character, word, line, page and file, and the column kept through short lines. A visible character is a base with its combining marks, a ZWJ sequence, a base with a variation selector or skin tone, a pair of regional indicators, or CRLF. The table is small and local: it covers these, not all of Unicode's rules, and the doc comment says so.
- **`commands.ts`.** Indent, unindent, toggle `//`, a new line that keeps the indent and steps in after `{`, bracket and quote pairs with type-over, move line, duplicate line, delete line. Each is a function from buffer and selection to one undo step.
- One cursor and one selection. Several at once are out of scope.
- **Tests.** Cases `ui_editor_text`, `ui_editor_text_undo`, `ui_editor_text_moves` and `ui_editor_text_commands`, with a seeded run of 10,000 edits checked against a plain-string model after each, and an arena count of 0 bytes after setup. The bench times one edit at the start, middle and end of 50,000 lines.

## WP116 S3 — colours, brackets and names from the text

**Blocked by** WP116 S2.

**Owns:** `std/ui/editor/tokens.ts` (new), `std/ui/editor/expand.ts` (new), `std/ui/editor/complete.ts` (new), `tests/cases/ui_editor_tokens*/**` (new), `tests/self/editor-lexer-diff.ts` (new), `tests/suite/selfhost.js`, `bench/std-ui-editor-tokens.*` (new)

- **`tokens.ts`.** `lexLine(bytes, start, end, state, out)` writes each token's start and kind and answers the state the next line starts in. The state is one `u32`: inside a block comment, a template string and how deep its `${` nesting is, up to 7 levels. Deeper nesting is coloured as plain text and never read wrongly past its line's end. Kinds: keyword, type, name, function name, number, string, template, regular expression, comment, punctuation, unknown.
- **Only what changed.** The buffer's lines each keep their start state. After an edit, lexing goes on from the edited line until a line's state is what it was. Opening a block comment at the top of a long file touches every line, so the work is cut at 2,000 lines a frame, starting with those in view.
- **Held to the compiler.** `tests/self/editor-lexer-diff.ts` runs `src/syntax/lexer.ts` and `lexLine` over every `.ts` file of `tests/cases/`, `std/` and `src/` and fails on the first token whose start, end or kind differs. The compiler drops comments, so ours are skipped in the comparison. It is a check in the `selfhost` section.
- **`expand.ts`.** Word, then the expression round it, the contents of the brackets, the brackets, the whole lines, the block, the file. It works from tokens and bracket partners, so it also works in a program that does not parse. Shrink goes back the way it came.
- **`complete.ts`.** Keywords, built-in type names and every name in the file. Matches start with what was typed, or match its capitals (`gC` finds `getCount`). They are ordered by distance from the cursor. Nothing is offered inside a comment, a string or a number. No types: offering an object's fields is out of scope.
- **Tests.** Cases for each kind, for each state carried over a line end, for expand and for completion. Random edits compared with a full lex after each, with a count of lines read.

## WP116 S4 — the editor on a computer

**Blocked by** WP116 S1's first phone test having passed, WP116 S3, WP92 S13 ([text input and the clipboard](https://github.com/amritk/nish/issues/2435)) and WP92 S14 ([the GPU painter](https://github.com/amritk/nish/issues/2436)). Those two bring focus (S9), the theme (S11) and scrolling (S12) with them.

**Owns:** `std/ui/editor.ts` (new), `std/ui/editor/view.ts` (new), `std/ui/editor/find.ts` (new), `std/ui/editor/theme.ts` (new), `std/ui/text.ts`, `examples/ui/editor.ts` (new), `tests/cases/ui_editor_view*/**` (new), `tests/cases/ui_editor_find*/**` (new), `tests/gfx/checks/editor.js` (new), `tests/gfx/editor*` (new), `tests/suite/gfx.js`, `bench/ui-editor/**` (new), `docs/guide/using-nish/ui-editor.md` (new), `docs/guide/using-nish/ui.md`

- **The widget.** The shape, to be settled against WP92 S13's when it has landed:

  ```ts
  const editor = codeEditor(app.ui, { font, size: 14, tabWidth: 2 })
  editor.setText(source)          // Result: refuses invalid UTF-8 or a text past the cap
  editor.setMarks(marks)          // from, to, severity, message
  editor.jumpTo(12, 5)
  editor.onChange(changed)
  ```

- **Lines.** Only the lines in view are laid out and drawn. Lines wrap at the last place a token ends that fits, with the wrapped part indented under its line. The heights of lines not yet seen are taken as one row, and the text in view never jumps when they are measured.
- **Colours** come from the theme, light and dark, following WP92 S11's. Each kind has a contrast of at least 4.5 to 1 with its background, and a case computes it.
- **A character the font lacks** shows the font's empty box and takes one or two columns. S5 draws it properly in a browser.
- **Line numbers,** with a dot for an error, a warning or a note. A pointer over a mark, or the cursor on it, shows its message under the line. A mark moves with the text round it.
- **Keyboard and mouse.** Every command of S2 and S3 has the key VS Code gives it, with Cmd on a Mac. Double and triple click select a word and a line. Tab indents; Escape and then Tab leaves the editor, so the keyboard is never trapped.
- **Find and replace,** plain text and match case, with all matches marked and counted. Replace all is one undo step.
- **Speed.** `bench/ui-editor` measures a key, a scroll frame and an open for 200, 2,000 and 50,000 lines, natively and in Chromium, and the gzipped size of `examples/ui/editor.ts`. The results go in `docs/BENCHMARKS.md`.
- **Tests.** Scenario cases drive keys and the mouse and assert text, selection and which nodes were marked dirty. `tests/gfx/checks/editor.js` compares a frame of the fixture with a reference, light and dark, and finds a draw that allocates.

## WP116 S5 — the phone keyboard

**Blocked by** WP116 S1's first phone test having passed, WP116 S4, and WP115 S4 ([the safe areas at a phone's edges](https://github.com/amritk/nish/issues/4214)).

**Owns:** `runtime/page-gfx-keyboard.mjs` (new), `runtime/page-gfx-keyboard.d.ts` (new), `runtime/page-parts.mjs`, `runtime/page-gfx.mjs`, `runtime/page-gfx-input.*`, `std/gfx/input.ts`, `std/gfx/keyboard.ts` (new), `std/ui/atlas.ts`, `std/ui/text.ts`, `std/ui/editor.ts`, `std/ui/editor/key-row.ts` (new), `tests/cases/ui_editor_keys*/**` (new), `tests/gfx/checks/{editor,parts,page-files,input}.js`, `tests/gfx/keyboard*` (new), `tests/suite/gfx.js`, `tests/playground/phone-test*`, `playground/phone-test/**`, `examples/gfx/demos/build.mjs`, `demos/**` (regenerated), `docs/site/break/**` (regenerated), `docs/security/gfx.md`, `docs/guide/using-nish/ui-editor.md`

**Pre-approved:** `scripts/ci-scope.mjs` — the new files' names only. Any other change to it is asked about.

- **The mirror moves in.** S1's `mirror.mjs` becomes `runtime/page-gfx-keyboard.mjs`, a part that `page-gfx.mjs` loads the way it loads `page-gfx-mesh.mjs`, only when a program asks for it. The `page-gfx` prefix keeps it inside what `scripts/security-scope.mjs` already reads. It replaces the box WP92 S13 made for an editor and leaves `textInput` as it is. The test page then imports it, so there is one copy.
- **Every "poor" line** of the owner's report has a fix here or in S6, named in the PR.
- **The keyboard's height** reaches Nish as `gfxKeyboardInset()` beside WP115 S4's safe areas. The editor's own bottom edge is the larger of the two. After each edit, cursor move, keyboard change and turn of the phone, the cursor's row is in view with a row to spare.
- **The key row** sits on the keyboard and scrolls sideways. When S3's completion has something to offer, up to three names come first. Then Tab, undo, redo, left, right, `{ } ( ) [ ] ; : = => < > / | & ! ? . ,`, the three quote marks, and a key that expands the selection. An opening bracket adds its pair. A held arrow repeats. The row never takes focus, so the keyboard stays open. It hides with a hardware keyboard, which is known by a `keydown` that is not 229 and no change in the viewport.
- **Keys are at least 44 points** wide and high, as Apple's guidance asks, and a press shows at once.
- **Emoji and other scripts.** A character the font lacks is drawn by the browser into a small 2D canvas, and its coverage is copied into the glyph atlas, so an emoji or Chinese text in a string shows, in one colour. The copy is held to the glyph's cell and to 256 such glyphs, the oldest dropped first. Natively it stays the empty box, which the guide says.
- **Security.** What the box and the viewport give is outside input. Each gets a row in `docs/security/gfx.md`: a cap of 64 KiB on one edit, UTF-8 checked, the cursor clamped to the text, the inset clamped to the window, the drawn glyph held to its cell. Each row names the check that fails without it.
- **Tests.** Every sequence of S1's, against the real widget. The key row's taps with real touch events, asserting that the box kept focus. The inset with a stand-in `visualViewport`, the iOS 26 leftover offset included.

## WP116 S6 — touch, handles and the magnifier

**Blocked by** WP116 S5.

**Owns:** `std/ui/editor.ts`, `std/ui/editor/view.ts`, `std/ui/editor/touch.ts` (new), `std/ui/editor/menu.ts` (new), `tests/cases/ui_editor_touch*/**` (new), `tests/gfx/checks/editor.js`, `tests/gfx/editor*`, `runtime/page-gfx-keyboard.mjs`, `docs/security/gfx.md`, `docs/guide/using-nish/ui-editor.md`

One state machine in `touch.ts` reads the finger events of `std/gfx/touch.ts`, each with the time it happened (WP115 S3), and answers one gesture. Nothing else reads a finger.

| Finger | Does |
| --- | --- |
| Tap | Places the cursor at the nearest edge of a character and opens the keyboard |
| Tap on the cursor | Shows the menu |
| Double tap, triple tap | Selects the word, the line |
| Drag up or down | Scrolls, then coasts; a touch stops it |
| Drag sideways, starting on a blank between words, an indent or past a line's end | Moves the cursor a character at a time; faster fingers go further |
| Long press, then drag | Selects a word, then goes on by words, with the magnifier |
| Drag a handle or the cursor | Moves that end, with the magnifier; near an edge it scrolls |
| Tap on the selection | Expands it: word, expression, line, block |
| Two-finger tap, three-finger tap | Undo, redo |
| Pinch | Resizes the text from 10 to 28 points; the line between the fingers stays put |

- **The magnifier** shows the text at 1.5 times, above the finger, and below it at the top of the screen. It draws the same lines a second time, clipped, and copies no pixels.
- **Handles** have a drawn size of 12 points and a touch area of 44. Dragging one past the other swaps them.
- **The menu** holds Cut, Copy, Paste, Select all, Expand and Find. Copy and Paste run inside the tap, which Safari asks for. Where the browser refuses to read the clipboard, Paste says so and points at the keyboard's own Paste, which goes through the hidden box.
- **A light tick** through WP115 S5's `deviceVibrate` when a selection starts or a handle crosses a word, on phones that have it. iPhone's browser has none.
- **Smooth.** A finger's movement is on screen in the next frame. The scroll's coasting is WP92 S12's, not a second one.
- **Tests.** Recorded finger tracks as data, each with the gesture it must give, and slow, crooked and two-finger ones that must not give another. Real touch events in Chromium for the menu, the handles and the pinch.

## WP116 S7 — the editor with a screen reader

**Blocked by** WP116 S6 and WP92 S16 ([accessibility](https://github.com/amritk/nish/issues/2438)).

**Owns:** `std/ui/editor.ts`, `std/ui/editor/access.ts` (new), `std/ui/editor/key-row.ts`, `std/ui/editor/theme.ts`, `runtime/page-gfx-keyboard.mjs`, `tests/cases/ui_editor_access*/**` (new), `tests/gfx/checks/editor.js`, `tests/gfx/editor*`, `docs/guide/using-nish/ui-editor.md`

- **The hidden box is the field a screen reader finds,** labelled as a multi-line editor. When a screen reader moves by line, the box's lines follow, so it reads on past the 2 KB copy. WP92 S16's mirror gives the line numbers, the marks and the panels.
- **An error** is spoken once when it appears after a pause in typing, and again on request. A mark's line says so in its description.
- **Every row of S6's table** can be done without the gesture: a key, a key-row button or a menu entry. The guide lists them.
- **Settings.** `prefers-reduced-motion` stops the coasting and the magnifier's movement. `prefers-contrast: more` picks stronger colours. The first text size follows the browser's own.
- **Tests** read Chromium's accessibility tree for the text, the selection and an error, and do each action by keyboard alone. VoiceOver and TalkBack themselves are on the owner's second checklist.

## WP116 S8 — errors without pressing Run

**Blocked by** WP116 S1, which edits `playground/build.mjs` before it.

**Owns:** `playground/worker/check.mjs` (new), `playground/pipeline.mjs`, `playground/build.mjs`, `tests/playground/check*` (new), `tests/suite/docs.js`, `docs/wp98-playground.md`, `docs/security/playground.md`

**Pre-approved:** `scripts/ci-scope.mjs` — the new files' names only. Any other change to it is asked about.

- **`createChecker`** in `playground/pipeline.mjs` loads `nish.wasm` and does only the compile step of `createBuilder`, with the same flags, and throws the IR away. `createBuilder` uses it for its own compile step, so there is one path.
- **The worker** keeps the compiled module and starts a fresh instance for each check. A message is `{ id, files, flags }`, as the build worker takes, and the answer carries the same `id`. The page sends the `--allow-panics` choice in `flags`, so live marks and Run agree. While a check runs, only the newest waiting text is kept. A check over 2 s is ended with its worker, and the next starts a new one.
- **When.** After typing stops for 300 ms, or twice the last check's time if that is longer. The first check, and so the download of `nish.wasm`, waits for the first edit. With the browser's data saver on, checks start only after the first Run.
- **An error at the cursor's own word** is held back until the cursor leaves it or the pause is over 1 s, so half a word is not underlined.
- **The time is not known yet.** Natively, a whole compile of a `nish/ui` example took 0.37 to 0.47 s and small programs far less. If a check of a playground example takes over 500 ms in wasm, the pause grows with it and the finding goes in the note; no compiler change is part of this plan.
- The public page does not use the worker until S10, so this stage changes nothing a visitor sees.
- **Tests.** The same diagnostics as a full build, for every example and a broken copy of each. Ten texts sent quickly get the last one's answer. A program that makes the compiler exit leaves the worker able to check the next. No request for a YoWASP file.

## WP116 S9 — the new playground on the test address

**Blocked by** WP116 S7 and WP116 S8.

**Owns:** `playground/editor/**` (new), `playground/phone-test/**`, `knip.json`, `playground/page/editor.mjs` (new), `playground/page/phone.mjs` (new), `playground/page/plain.mjs` (new), `playground/page/next.mjs` (new), `playground/build.mjs`, `playground/README.md`, `playground/licenses/**`, `tests/playground/**`, `tests/suite/docs.js`

**Pre-approved:** `scripts/ci-scope.mjs` — the new files' names only. `knip.json` — one entry for `playground/editor/`. Any other change to them is asked about.

- **The test address holds the whole new playground** in place of the prototype. The public page keeps CodeMirror and is byte-for-byte unchanged apart from the asset version. There is no link and no flag that shows the new one to visitors.
- **The bridge,** `playground/page/editor.mjs`, gives what `playground/page/main.mjs` asks of CodeMirror today: set and get the source, jump to a line and column, set marks, focus, and Ctrl or Cmd with Enter to run. It sends the page's flags with each live check, and checks again when the allow-panics box changes. Share links, examples, `main.ts:12:5` links in the terminal, `body[data-state]` and `data-ready` work as they do now.
- **On a computer** there are two panes, as today, with a divider that can be dragged.
- **On a phone** (narrower than 760 px, or a coarse pointer with little height):
  - The code fills the screen under one slim bar: examples, Share and a menu with the rest.
  - **Run** is a round button above the keyboard, or above the bottom edge when the keyboard is closed. It becomes Stop while a program runs.
  - Run closes the keyboard and slides the output up to half the screen. Its bar drags it to full, half or away. A program that reads input gets the keyboard and full height.
  - An error in the output jumps to its line and slides the panel away.
- **No WebGPU.** `gfxSupport()` is asked first. Without it the page shows a plain text box in the same place, with no colours, no key row and no live marks. It still runs, shares, and jumps to an error's line. A line above it says why, with the advice `gfxSupport()` gives. This covers iPhones before iOS 26, Firefox on Android and some older phones.
- **If the module fails** after it has started, the page takes the last text it was given and moves to the plain box, so no text is lost.
- **The gate,** `tests/playground/editor-speed.mjs`, measures the download, a key at normal and at 6 times slower CPU, and arena bytes a key, as `docs/BENCHMARKS.md` describes. The limits are those of Acceptance 5 and 6. In CI only the size and the arena bytes fail the run; the times are printed, and the PR quotes a run of ten on a quiet machine.
- **Tests** run the page's existing checks against both pages, and new ones for the phone layout and the plain box.

## WP116 S10 — ours replaces CodeMirror

**Blocked by** WP116 S9, and the owner's second phone test.

**Owns:** `playground/**`, `tests/playground/**`, `tests/suite/docs.js`, `knip.json`, `THIRD_PARTY_NOTICES.md`, `docs/guide/using-nish/playground.md`, `docs/wp98-playground.md`, `docs/security/playground.md`

**Pre-approved:** `playground/package.json`, `playground/package-lock.json` — remove CodeMirror's packages and what only they needed. `knip.json` — remove CodeMirror's entries and the test address's. `scripts/ci-scope.mjs` — the new files' names only. Any other change to these files is asked about.

**The owner's second test comes first.** As soon as S9 is deployed, the run posts the test address and the checklist on this stage's issue with the `needs-decision` label, and waits. The checklist is S1's nine lines and these:

| # | The owner does | It passes when |
| --- | --- | --- |
| 10 | Writes FizzBuzz from nothing and runs it | It never felt slower than writing it in Notes |
| 11 | Uses the key row, takes a suggested name, expands a selection by tapping it | Each saves typing |
| 12 | Drags a handle with the magnifier, cuts, pastes, undoes with two fingers | It feels like the phone's own |
| 13 | Pinches the text larger, scrolls a 2,000-line file fast | Smooth, and the place is kept |
| 14 | Makes a mistake and waits | The error appears where it is, and not while typing |
| 15 | Runs, drags the output, taps an error | It goes to the line |
| 16 | Turns on VoiceOver or TalkBack and reads three lines and an error | It reads them |

- **A pass** is the owner's word on the issue. Then this stage is built and merged.
- **Anything failed:** fix it in a PR on this stage's issue, deploy the test address as S1 describes and ask again. The fix may touch any file S4 to S9 own, and no other stage is running by then. CodeMirror stays until the owner is content.

Then, in one PR:

- `playground/index.html`, `playground.css` and `page/main.mjs` become S9's. `playground/phone-test/` and `dist/phone-test/` go away, and the address answers with the site's 404 page.
- The `@codemirror/*` and `codemirror` packages leave `playground/package.json` and the lockfile, with their entries in `knip.json`, `THIRD_PARTY_NOTICES.md` and `playground/licenses/`. xterm.js stays.
- The guide page shows the gestures, the key row, live errors and what a browser without WebGPU gets. The design note gets a section on the change, with the numbers. The security record's scope takes the new files.
- After the deploy, the run opens the public page once in a phone-sized Chromium, runs an example and records it on the issue.

If the live page breaks for visitors, the change is one revert.

## Decisions

**Approved:** by the owner, 2026-12-27, against main @ 00e0e7d4

- **We build our own editor.** Asked 2026-12-27: keep CodeMirror, move to Monaco, or build on `nish/ui`.
- **On a phone it feels native and adds code tools:** cursor, handles, magnifier and copy and paste as a phone's own field has, plus the key row, names from the file, growing selection, pinch to resize and dragging the space between words to move the cursor. Asked 2026-12-27: how far past a normal text field to go.
- **The owner tests on real phones twice:** on the bare prototype before the big work, and before it replaces CodeMirror. The run waits at both. Asked 2026-12-27: who tries it on real phones.
- **CodeMirror gets no clean-up first.** Asked 2026-12-27: whether to make it faster and restyle it meanwhile.
- **Live errors and name completion at launch,** and no type lookups. Asked 2026-12-27: how much the editor should know about the code.
- **On a phone the code fills the screen and the output slides up.** Asked 2026-12-27: what replaces the split screen.
- **It replaces CodeMirror in one go,** with no period behind a link. Asked 2026-12-27: how it reaches visitors. The test address is only for the owner's two tests.
- **If the phones fail the prototype, the run stops and asks.** Asked 2026-12-27: what happens if typing is not good enough.
- **These changes may merge without asking:** removing CodeMirror's packages from the playground's `package.json` and lockfile, and adding new files' names to `scripts/ci-scope.mjs`. Anything else in those files waits. Asked 2026-12-27.
- **`knip.json` may also change without asking,** only to add the new editor files (S1, S9) and to remove CodeMirror's entries and the test address's (S10). Any other change to it waits. Asked 2026-12-27.
- **It goes ahead of everything else in the queue.** Asked 2026-12-27.
- **A browser without WebGPU gets a plain text box** that still writes, runs and shares programs. Asked 2026-12-27: that, a WebGL 2 fallback for `nish/ui` only as one more stage, or a message. The owner chose the text box now and WebGL as a possible follow-up. `nish/gfx` stays WebGPU only ([#3795](https://github.com/amritk/nish/issues/3795)).
- **Assumed:** S2 and S3 go ahead while the first phone test waits, because they hold no phone code and a desktop editor needs them too.
- **The font** is a subset of Cousine 1.21, which is under Apache-2.0. The plan assumed JetBrains Mono, whose licence (OFL-1.1) `.claude/licensing.md` does not allow. The owner chose to replace the font on 2026-12-29 ([#4417](https://github.com/amritk/nish/issues/4417)).
- **Assumed:** English only for the editor's own words, one file, one cursor.
- **If WP92's stages are not done:** S4 waits for them. This plan does not build its own scrolling, focus or painter.
- **If our editor misses a limit in Acceptance 5 or 6:** S9 stays open and the owner is told the numbers. CodeMirror stays.

**Run:** merges on its own · report as a file · deadline 24h, not counting the owner's two tests or WP92's and WP115's stages
**Before the run:** nothing for S1, S2, S3 and S8. For the rest, WP92 S9 and S11 to S14, S16, and WP115 S4 are merged. The owner has an iPhone on iOS 26 or later and an Android phone with Chrome.

## Acceptance

1. `https://playground.nishlang.com` opens the `nish/ui` editor, and `git grep -il codemirror` finds only the changelog, plans and dated notes.
2. The owner has passed all 16 checklist lines on one iPhone and one Android phone.
3. Every row of S6's gesture table works in Chromium with real touch events, and each has a way without the gesture.
4. An error appears without pressing Run, and no toolchain file is downloaded for it.
5. The editor (wasm, page script and font) is at most 103 KB gzipped, which is what CodeMirror would be without its slow parser.
6. In a 2,000-line file, a key takes at most 16 ms at the median on a CPU slowed 6 times, not counting the test's own floor of about 11 ms, and allocates no arena bytes.
7. With WebGPU off, the page still edits, runs and shares a program.
8. `examples/ui/editor.ts` runs natively and in a browser from the same source.

## Out of scope

- More than one file, tabs or a file tree.
- Several cursors, code folding, a minimap, Vim keys and collaborative editing.
- Types on hover, completing an object's fields, rename and go to definition. They need the language server in the page.
- Formatting on save.
- Right-to-left text and scripts that need shaping, as in WP92.
- Native phone apps. A phone here is a phone's browser.
- Replacing xterm.js.
- Drawing the editor without WebGPU. A WebGL 2 fallback for `nish/ui`, whose painter is one shader over one instance buffer, is a possible follow-up. The estimate is one stage after WP92 S14, about 5 KB more on those browsers only, and a GLSL copy of the shader to keep in step.
- Cleaning up CodeMirror before it is replaced.

## Tests

Mirror `tests/cases/ui_app_events/` for a case, `tests/gfx/checks/ui.js` and `tests/gfx/checks/touch-time.js` for a browser check, and the `playground` section of `tests/suite/docs.js` for the page. Every new accept or refuse branch has a case that fails without it.

## Verification

Each stage's `verification` line, then CI's `ci-gate` on the pushed head. A stage that adds or changes `std/` also runs `node tests/self/goldens.js --update`, `node scripts/gen-reference.mjs` and `node examples/break-web/build.mjs --check`.
