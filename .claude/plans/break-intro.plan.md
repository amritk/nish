---
name: Break intro — carve the wall
overview: Replace the intro of nish break, where the help text falls apart, with one where balls carve the title wall out of a screen full of bricks. The game in the docs homepage terminal plays the same intro. No frame draws a menu or help text.
stages:
  - id: s1-carve-the-wall
    title: Carve the wall
    goal: nish break and the docs homepage game open with the Carve the wall intro, and nothing hands the intro a help text any more.
    verification: npm run build && npm run check && npm run lint && npm run lint:dead && node docs/check-links.mjs && node tests/run.js break && node tests/run.js module-storage && node tests/run.js persist && node tests/run.js performance && WASI_SYSROOT=/usr node tests/run.js wasi && node examples/break-web/build.mjs --check && node tests/self/goldens.js && node tests/nish-cmp.js --no-sidecars
    todos:
      - id: s1-intro
        content: Rewrite src/break/intro.ts as the timeline in the plan, keeping its exports less INTRO_LINES and the help parameter — see The intro, step by step
        status: pending
      - id: s1-hosts
        content: Drop the help parameter from src/break/director.ts, src/break/break.ts and examples/break-web/game.ts, and correct the comments on the help in src/break/director.ts and src/break/menu.ts — see Taking the help out
        status: pending
      - id: s1-web-build
        content: Delete examples/break-web/help.ts and its parts of examples/break-web/build.mjs and break.mjs, keeping the docs terminal's own nish --help answer — see Taking the help out
        status: pending
      - id: s1-tests
        content: Rewrite tests/link/break_intro/main.ts and update the other tests that hand over a help or pin an intro frame — see Tests
        status: pending
      - id: s1-measure
        content: Time the slowest drawn frame of the old and the new intro at 960x540 and put both in the PR body — see Frame time
        status: pending
      - id: s1-pointers
        content: Correct the two sentences that name help.ts, in CLAUDE.md and .github/workflows/release-pr.yml — see Taking the help out
        status: pending
      - id: s1-regenerate
        content: Regenerate docs/site/break and tests/self/goldens/checked last, and read the diff — see Carve the wall
        status: pending
---

# Break intro — carve the wall

## Context

`nish break` opens with an intro ([src/break/intro.ts](../../src/break/intro.ts)) that draws the CLI's help text and lets it fall apart into the title wall. The owner wants it gone and something cooler in its place, in the terminal game and in the copy of the game on the docs homepage. The drawn help never matched what the player's own terminal shows, and it cannot: nobody knows that terminal's font, colours or size. So the new intro starts from black and draws no menu and no help.

Both games run the same `src/break/` code: the terminal through [src/break/break.ts](../../src/break/break.ts), the homepage through [examples/break-web/game.ts](../../examples/break-web/game.ts) compiled to `docs/site/break/game.wasm`. One change to the intro reaches both, once the site's copy is rebuilt.

The owner picked "Carve the wall" from three moving mock-ups. The numbers below come from that mock-up.

## Approach

The work is one chain: the intro's signature changes, so the director, both hosts, every test that builds a director and the built site change with it. Split up, no part would compile alone, so it is one stage and one PR.

The intro keeps its place and its contract. `newBreakIntro(seed)`, `stepBreakIntro(intro, input)` and `drawBreakIntro(intro, fb, alpha)` stay pure and deterministic: 120 steps a second, a world of 320×180 units, everything that moves drawn at `lerp(previous, current, alpha)`, chance from the seeded `introRandom`. It still ends on the scene the menu opens with, and the menu's logo then drops in as it does today.

## Carve the wall

**Owns:** `src/break/**`, `examples/break-web/**`, `docs/site/break/**`, `tests/link/break_*/**`, `tests/module-storage/**`, `tests/break-web/**`, `tests/run.js`, `tests/nish-cmp.js`, `tests/self/goldens/checked/**`, `CLAUDE.md`, `.github/workflows/release-pr.yml`

### The intro, step by step

Times are seconds from the start. Sizes and speeds are world units.

| When | What happens |
| --- | --- |
| 0.00 | The screen is black (`0x05040c`). Bricks light in a wave from the bottom centre and fill the screen: 22 rows of 16, in the title wall's own cells and size. The top six rows are the title wall in `wallColour`; the sixteen below carry the rainbow on. A brick at (x, y) starts at `hypot(x - 160, (y - 178) * 1.2) / 520`, takes 0.16 s, pops in with `outBack` and fades from white to its colour. |
| 0.62 | One ball breaks in at (160, 186) with velocity (70, −260), and the screen shakes by 5. |
| 0.95, 1.30, 1.65 | The balls split to 3, then 7, then 16. A new ball starts where a random ball is, in a random direction. |
| 0.60 to 2.20 | Ball speed rises from 230 to 480. |
| 0.90 to 2.60 | The title's background gradient fades in behind the wall. |
| 2.15 | A shockwave ring leaves (150, 178) at 560 units a second and breaks every lower brick it reaches. It fades over 0.5 s. |
| 2.70 | The balls stop bouncing off the floor. They fall, and from 2.80 to 3.30 those still on screen shrink to nothing with their trails and glows. |
| 3.45 | The intro ends, 414 steps in, on the title's first frame. |

- **Balls** bounce off the sides (x 2 and 318), the floor (y 178, only when moving down, since the first ball enters from below it) and the title wall (the ball's centre turns back at y 57, a ball's radius below the wall's edge at 54), and off each lower brick they break, on the axis of least overlap. A ball whose vertical speed is under 30% of its speed is pushed by 20%, so none runs level for long. Each is a white disc of radius 2.6 with a gold glow and a 22-point trail from pink to gold.
- **A broken brick** flashes white for 0.18 s with a glow, and throws 4 small chips that fall (gravity 420, and shrink away within 0.6 s) and 5 sparks (0.6 s, gravity 120). It adds 0.6 to the shake, never past 5; the shake dies away as `exp(-9t)` and is set to 0 from 3.30.
- **The title wall never loses a brick.** Only the sixteen rows below it break.
- **The end is exact.** The last brick breaks by about 2.6, so its chips and sparks are gone by 3.2 and the balls by 3.3. At the last step the shake is 0 and no ball, chip, spark, flash or ring is left, whatever the seed did, so the last frame is the title's first but for the menu's own ball.
- **Sounds** are the game's own: `SOUND_LAUNCH` when the first ball enters, a brick-break pitch (`SOUND_BREAK` up to `SOUND_BREAK + 5`) that climbs with the breaking and is asked for at most once in 6 steps, `SOUND_EXPLODE` with the shockwave, `SOUND_CLEAR` at the end.
- **Low effects** (`intro.effects` 0) leaves out the glows, trails, sparks and shake. The bricks, balls, chips and ring stay, and the timing is the same.
- **No full-screen flash.** The brightest thing on screen is a ball, a breaking brick or the ring.
- **Keys** work as today: a press of q, Q or Esc quits, a press of any other key skips to the title, releases do nothing. On the homepage Escape still goes to the title, through `escapeToTitle`.
- **Bounds.** Pools have a fixed size and are made once in `newBreakIntro`; a full pool drops the new chip or spark. Every new index is one `src/analysis/bounds.ts` proves, with no `--allow-panics` and no new NL9007. Chips and the ring are drawn with what [src/break/gfx.ts](../../src/break/gfx.ts) has, or with a small helper beside it: chips are axis-aligned, and the ring is an annulus of blended pixels clipped to the framebuffer.

### Taking the help out

- `BreakDirector`'s constructor becomes `(seed, settings, terminal)`; `src/break/break.ts` stops building a coloured help.
- `examples/break-web/game.ts` loses `BREAK_HELP`, `HELP_IN_WORDS`, `BREAK_HELP_IN` and `startHelp`. `examples/break-web/help.ts` is deleted, with the parts of `build.mjs` that write and check it. `linkLoader` in `break.mjs` loses its `help` parameter, which is positional, so every caller drops the placeholder it passes there.
- The docs terminal's answer to `nish --help` stays: `shellHelp` in `build.mjs` and `shell.mjs` are a different feature.
- Two sentences name `help.ts` and would be stale: the generated-files row in [CLAUDE.md](../../CLAUDE.md) and a comment in [release-pr.yml](../../.github/workflows/release-pr.yml). Only the mention goes. No command, step or rule changes in either file.

### Frame time

The new intro draws up to 352 bricks, 16 glowing balls and hundreds of chips and sparks. The stage times the slowest `drawBreakIntro` frame of the old and the new intro in a native build at 960×540, high effects, over a whole run, on one machine, and puts both in the PR body. The target is under 12 ms, which leaves room to send the frame at 60 a second. If it is over, cut the glow radius or the number of glows before anything else, and say what was cut.

## Decisions

- **What replaces the intro?** "Carve the wall", chosen by the owner over "Black hole", "Through the gap" and no intro.
- **Does the intro show the CLI's menu or help?** No, in no frame. Owner: "you got no idea what someone's terminal will look like so we can't do the menu thing".
- **Which docs animation changes?** The game's intro in the homepage terminal. The rest of the homepage animation stays.
- **Assumed:** no sentence about the new intro goes in the guide, because `nish break` is undocumented on purpose ([orientation.md](../orientation.md)).
- **Assumed:** the intro runs 3.45 s, as the mock-up did, and exact values may be tuned by up to 20% while building if a frame looks wrong, as long as the acceptance criteria hold.
- **Assumed:** a mention of `help.ts` left in a changelog or another plan is not edited; those plans only list it among files to regenerate, and `build.mjs` still does that.
- **Coverage:** the repo has no coverage command. Its bar is a test that fails without the change, as earlier runs recorded.
- **Approved:** by the owner, 2026-12-24.
- **Run:** merges on its own · report as a file · deadline 8h
- **Merge needs a yes:** the PR edits `CLAUDE.md`, which cannot be approved in advance, so the run asks once more before it merges.

## Acceptance

1. `nish break` in a terminal that draws pixels opens on a black screen that fills with bricks. No frame of the intro shows help text, a menu or a command line.
2. Balls break in, multiply and carve away every brick below the title wall. All 96 title bricks are standing at the end.
3. Left alone, the intro ends by itself after 414 steps (3.45 s), or within 20% of that, and its last frame differs from the title's first only where the title's ball is.
4. Any key press skips to the title. q, Q or Esc quits the terminal game. On the homepage, Escape goes to the title.
5. The same seed gives the same frames, and a different seed gives different ball paths.
6. Running `nish break` in the docs homepage terminal plays the same intro: a frame of `docs/site/break/game.wasm` hashes the same as the native build's.
7. `nish --help` typed in the docs homepage terminal prints what it printed before, and the homepage's own hero animation is unchanged.
8. The intro runs at 1×1, at an empty framebuffer and at 960×540, with low and high effects, without a panic.
9. Screenshots at 0.4, 0.9, 1.5, 2.3 and 3.4 s read as one clean, colourful scene: bricks are aligned on the title wall's grid, chips and trails are crisp, no lower brick, ball or resting chip covers the title wall (the ring, glows and sparks may pass over it), no frame is empty after 0.2 s, and the hand-over to the title has no jump.
10. No file in the repo names `examples/break-web/help.ts` except changelogs, plan files and the CI backtest's record.

## Out of scope

- The menu, the levels and the game's own effects.
- The homepage's hero animation and the docs terminal's shell.
- The CLI's `--help` text.
- A setting to turn the intro off.

## Tests

- [tests/link/break_intro/main.ts](../../tests/link/break_intro/main.ts): the checks on cutting the help and its far columns go. The key checks stay. New checks: the first frame is black, all 352 bricks are lit by 0.7 s, the ball count at each split, the title wall's 96 bricks never break, no lower brick is left at the end, the order of the sounds, the exact end for several seeds, two runs of one seed hash the same and two seeds do not, the last frame against the title's first, tiny and empty framebuffers, low effects.
- [tests/link/break_core/main.ts](../../tests/link/break_core/main.ts), [tests/link/break_core_wasm/main.ts](../../tests/link/break_core_wasm/main.ts) and `tests/module-storage/persist/director.ts` build a director without a help. In `break_core_wasm/expected.out` only the intro's hash moves; the menu, level and paddle hashes staying is the proof that nothing else did.
- [tests/break-web/check.mjs](../../tests/break-web/check.mjs) loses its checks on a handed-over help (about lines 1415 to 1464), the check that the intro's hash differs without one (about 1396 to 1412, now false: the frame loop near 1150 already asserts the two are equal), the `help.ts` half of the checks at 493 to 501 (the `shell.HELP` half stays), the `standIn` at 1102, and the `null` placeholder passed to `linkLoader` near 1002. The pinned `BREAK_WEB_CHECKS` (156) in `tests/run.js` drops by exactly the number of checks removed.
- `tests/nish-cmp.js` gets a `DECLARED` entry only if [selfhost.md](../selfhost.md#the-goldens) asks for one.
- Each new check is run once with its part of the change reverted.

## Verification

Run the stage's `verification` line, which builds the compiler first. Then run `build/nish break`, and take the five screenshots from the built site in the preinstalled Chromium.
