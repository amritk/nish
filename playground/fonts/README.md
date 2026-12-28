# Fonts for the playground

| File | What it is |
| --- | --- |
| `mono-subset.ttf` | JetBrains Mono Regular 2.304, cut to 375 glyphs: ASCII, Latin-1, the ellipsis (U+2026), the arrows (U+2190 to U+21FF), the box-drawing characters (U+2500 to U+257F) and the replacement character (U+FFFD). OFL-1.1: see `LICENSE-jetbrains-mono`. |

Text the playground draws itself uses this font. Today that is the phone test
page ([`playground/phone-test/`](../phone-test/README.md)).

Every glyph is 600 units wide in an em of 1000, except the zero-width marks. Of
the arrows, 77 are not in JetBrains Mono, U+219A among them; they and every
character outside the subset, such as an emoji, show as the font's empty box.

## How the subset was made

The source is `fonts/ttf/JetBrainsMono-Regular.ttf` at the tag `v2.304` of
[JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono), whose
sha256 is
`a0bf60ef0f83c5ed4d7a75d45838548b1f6873372dfac88f71804491898d138f`. The licence
is that tag's `OFL.txt`, unchanged. It declares no Reserved Font Name, so the cut
file may keep the name.

```bash
curl -fsSLO https://raw.githubusercontent.com/JetBrains/JetBrainsMono/v2.304/fonts/ttf/JetBrainsMono-Regular.ttf
curl -fsSL -o LICENSE-jetbrains-mono https://raw.githubusercontent.com/JetBrains/JetBrainsMono/v2.304/OFL.txt
python3 -m venv venv && venv/bin/pip install fonttools==4.60.1
venv/bin/python cut.py JetBrainsMono-Regular.ttf mono-subset.ttf
```

with this `cut.py`:

```python
import sys

from fontTools import subset

source, out = sys.argv[1:]
points = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2026, *range(0x2190, 0x2200), *range(0x2500, 0x2580), 0xFFFD]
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
# The notice that THIRD_PARTY_NOTICES.md repeats, on one line, as name record 10.
notice = "JetBrains Mono Regular 2.304 (https://github.com/JetBrains/JetBrainsMono). Copyright 2020 The JetBrains Mono Project Authors. Modified: cut to 375 glyphs, with the hinting and layout features removed. Used under the SIL Open Font License, Version 1.1; see playground/fonts/LICENSE-jetbrains-mono."
font["name"].setName(notice, 10, 1, 0, 0)
subset.save_font(font, out, options)
```

The same steps give the same bytes, with the sha256
`fc1f153fe4541151026f0cbbd9544cd5b1c73ad917234e81a1c0a7c0e0cb72c4`.
