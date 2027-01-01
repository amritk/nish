# Fonts for the playground

| File | What it is |
| --- | --- |
| `mono-subset.ttf` | Cousine Regular 1.21, cut to 248 glyphs: ASCII, Latin-1, the ellipsis (U+2026), 7 arrows and 40 box-drawing characters. Apache-2.0: see `LICENSE-cousine`. |

Text the playground draws itself uses this font. Today that is the phone test
page ([`playground/phone-test/`](../phone-test/README.md)).

Every glyph is 1229 units wide in an em of 2048, which is 0.6 of the font size.
The arrows are `←↑→↓↔↕↨`. The box-drawing characters are the single and double
lines, `─│┌┐└┘├┤┬┴┼` and `═║` with their corners and joins: Cousine has no heavy,
dashed or rounded ones. Those, the other arrows, U+FFFD and every character
outside the subset, such as an emoji, show as the font's empty box.

## How the subset was made

The source is `apache/cousine/Cousine-Regular.ttf` at the commit `b8df781` of
[google/fonts](https://github.com/google/fonts/tree/b8df7813875fe214d7980c4ba03094077b859f8e/apache/cousine),
whose sha256 is
`69e1ea59eb770014204e5174f805750f9a793db4a2531e6516b30b7460d470b3`. The licence
is that folder's `LICENSE.txt`, unchanged, and the font's own licence record says
"Licensed under the Apache License, Version 2.0".

**Do not take a newer Cousine.** From version 1.240 it is under OFL-1.1, which
[`.claude/licensing.md`](../../.claude/licensing.md) does not allow.

```bash
at=https://raw.githubusercontent.com/google/fonts/b8df7813875fe214d7980c4ba03094077b859f8e/apache/cousine
curl -fsSLO "$at/Cousine-Regular.ttf"
curl -fsSL -o LICENSE-cousine "$at/LICENSE.txt"
python3 -m venv venv && venv/bin/pip install fonttools==4.60.1
venv/bin/python cut.py Cousine-Regular.ttf mono-subset.ttf
```

with this `cut.py`:

```python
import sys

from fontTools import subset

source, out = sys.argv[1:]
box = range(0x2500, 0x2580)
points = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2026, *range(0x2190, 0x2200), *box, 0xFFFD]
options = subset.Options(
    hinting=False,
    layout_features=["kern"],
    notdef_outline=True,
    name_IDs=[0, 1, 2, 3, 4, 5, 6, 7, 13, 14],
    recalc_timestamp=False,
)
options.drop_tables += ["GDEF", "GSUB", "GPOS", "LTSH", "VDMX", "hdmx", "gasp", "DSIG"]
font = subset.load_font(source, options)
cut = subset.Subsetter(options)
cut.populate(unicodes=points)
cut.subset(font)
# A box-drawing line that leaves the line of text goes 400 units further, so that
# it meets the next one in the page's rows, which are 2816 units high.
top, bottom, more = font["hhea"].ascent, font["hhea"].descent, 400
cmap = font.getBestCmap()
for name in {cmap[point] for point in box if point in cmap}:
    glyph = font["glyf"][name]
    glyph.coordinates[:] = [
        (x, y + more if y == top else y - more if y == bottom else y) for x, y in glyph.coordinates
    ]
    glyph.recalcBounds(font["glyf"])
# The notice that THIRD_PARTY_NOTICES.md repeats, on one line, as name record 10.
notice = "Cousine Regular 1.21 (https://github.com/google/fonts/tree/b8df781/apache/cousine). Digitized data copyright (c) 2010-2012 Google Corporation. Modified: cut to 248 glyphs, with the hinting and layout features removed and the box-drawing lines made longer. Used under the Apache License, Version 2.0; see playground/fonts/LICENSE-cousine."
font["name"].setName(notice, 10, 1, 0, 0)
subset.save_font(font, out, options)
```

The same steps give the same bytes, with the sha256
`b29186d38b403f1d628018851585f8e895981201740fce7ec83bf25e558197a7`.
