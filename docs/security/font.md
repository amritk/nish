# Security record: `nish/font` — reading a TrueType font and drawing its glyphs

The record of `nish/font/ttf` and `nish/font/raster` (WP92 S8, #2430): the
parser of a font file and the code that turns the outline of a glyph into a
bitmap. It says what a font may cost, where each cap is set, and the test that
fails without it. It was written with the code, in the pull request that added
the modules, and cites functions rather than lines.

**Result.** No font can panic either module or make one read outside the file.
A font that is malformed where it is read is refused with an error that names
the table, or its glyph is. Fuzzing found one defect while the modules were
written: a font of about a thousand bytes could make each glyph cost sixteen
million pixels (FONT-1), fixed before the modules first shipped. Nothing is
open. What no test reaches is under [Untested](#untested).

## Scope

| File | Functions |
| --- | --- |
| `std/font/ttf.ts` | `parseFont`, and the tables `Font.open` reads (`openMap`, `openGpos`, `openLookup`, `openKern`); `Font.glyphOf`, `advance`, `kern`; `Font.outline` with `record`, `simple`, `composite` and `part`; `Outline` |
| `std/font/raster.ts` | `coverGlyph`, with `Pen` and `drawContours`; `Coverage` |

Out of scope: `readBytesSync` itself ([runtime.md](runtime.md)), the atlas that
keeps the bitmaps and the layout that asks for them (`std/ui/atlas.ts`,
`std/ui/text.ts`), which read a `Font` and never the bytes of one.

## Threat model

The attacker writes the font file: a game loads one from a mod, or a program
opens one its user was sent. The attacker may also choose the text that is drawn
with it. A win is any of:

- a read outside the file, or a panic;
- time or memory the caps do not bound, for reading a font, for the kerning of
  one pair, or for one glyph;
- a parse or an outline that does not end.

A font that draws the wrong picture for a letter is not a win: a font may show
any shape for any character, and a program that must not be fooled by one does
not load it.

## Findings

| Id | Severity | Where | Finding | Disposition |
| --- | --- | --- | --- | --- |
| FONT-1 | Medium | `coverGlyph`, a font with a small `unitsPerEm` | Found by the fuzz target before the modules shipped: with 16 units to the em, a glyph drawn at 24 pixels could be 4,096 pixels on a side, so a font of about a thousand bytes took more than a second to draw a few glyphs of. | Fixed: `COVERAGE_MAX_SIDE` went from 4,096 to 2,048 and `COVERAGE_MAX_STEPS` from 16,777,216 to 1,048,576. `tests/cases/font_coverage` fails with either cap put back: "a side that is larger" asks for 2,049 pixels, and "256 edges" for more steps than there are. `tests/fuzz/regressions/ttf/large-glyphs-timeout` is a font built to do the same, not the fuzzer's own input. Its replay does not hold the fix: the target stops drawing after a number of pixels, and passes with the old caps |

## Limits

| Limit | Value | What it bounds | Test that fails without it |
| --- | --- | --- | --- |
| `FONT_MAX_BYTES` | 64 MiB | the file, and so every offset | `font_refused`, "a byte more" |
| `FONT_MAX_POINTS` | 65,536 | the points of one glyph, with its components | `font_refused`, "twice the most points" |
| `FONT_MAX_COMPONENTS` | 256 | the parts of one glyph, counted through every level | `font_refused`, "a part more" |
| `FONT_MAX_DEPTH` | 8 | composites inside composites, and so one that holds itself | `font_refused`, "one deeper" |
| `PAIR_TABLES` | 256 | the subtables searched for one pair | `font_refused`, "257 subtables of pairs" and "300 subtables" |
| `PAIR_STEPS` | 65,536 | the lookups a `GPOS` table may name | `font_refused`, "65538 names of lookups" |
| `COVERAGE_MAX_SIDE` | 2,048 pixels | each side of a bitmap | `font_coverage`, "a side that is larger" |
| `COVERAGE_MAX_STEPS` | 1,048,576 | the cells and rows the edges of one glyph cross | `font_coverage`, "256 edges" |

Work that has no limit of its own is bounded by the file: `glyphOf` halves the
map at each step, and a simple glyph reads its points once.

## Properties verified

**Neither module has a panic site.** A module of the package compiles with every
check proved unless its row in `tests/std-panics.json` says otherwise, and
neither has a row. Pinned by: `node tests/run.js std-panics`.

**Every read is checked against the length of the file.** Bytes are read through
`readU8`, `readU16` and the functions made from them, which answer -1 outside the
file, and each table is placed inside the file before it is used. Pinned by:
`tests/cases/font_refused`, which cuts each table a byte short and moves it a
byte past the end, and by the fuzz target.

**The outlines are those another reader finds.** The parser was written from the
specification, and its answers for every character of the fixture font (glyph,
advance, kerning, points) were compared with fontTools' while it was written.
Pinned by: `tests/cases/font_roboto`.

**The parser keeps the caller's array.** A program that writes to the bytes
after `parseFont` changes what later reads see, and those are checked like the
first ones: the result can be wrong, and is never a read outside the array.

## Untested

Each guard of both files was dropped, a clause at a time, and the `font_` cases run
again. These could be dropped without a test that fails. For each, the bullet says why
no font gets anything by it. A clause that was dropped is all this tried: a wrong
number or a wrong table in a line that has no guard is not covered by it.

- The clauses that say an index or a count is not negative, or is at most 65,535,
  after `readU16` or `readOffset` has read it. They hold by what those functions
  return, and are there so that the compiler can prove the read after them.
- In `Font.record`, the order of the two offsets and that both are after the start
  of `glyf`: `Font.part` refuses the same glyph because its data would pass its end.
- `FONT_MAX_POINTS` in `Font.simple`, and the same cap in `Outline.point`: either
  one holds alone, and the test fails when both are gone.
- The end of a glyph in the loop over its flags. The check after the loop refuses
  the same glyph, so this one saves time only.
- In `raster.ts`, the ways out of a contour once the step budget is spent, which
  save time only; the second guard of `Coverage.at`; and in `Coverage.span` the guards
  on `row`, `column` and `width`, which its caller and the bounds of its loop hold
  already, and are there for the compiler like those of the first bullet.

## Tests

- `node tests/run.js font_`: `font_refused` holds one malformed font for each
  refusal, `font_tables` the edges of each table that is searched, `font_made` and
  `font_coverage` a font made by `tests/cases/font_made/make.ts`, and `font_roboto` a subset
  of Roboto.
- The fuzz target `ttf` (`tests/fuzz/targets/ttf.ts`): the whole input is one
  font, whose metrics, kerning and glyphs are read and drawn. Its seeds are fonts
  with each form of map, of offsets and of kerning.
