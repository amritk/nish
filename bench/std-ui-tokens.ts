// The design token reader (std/ui/tokens.ts) and the Theme it fills
// (std/ui/theme.ts) under an instruction count: a file of 8 groups of 9 tokens
// each, a third of them references, some into the group before, and the tokens a
// theme has a field for. A round reads the file, makes the theme and looks one
// token up in it. It prints a sum over the themes. bench/std-ui-tokens.json is the
// file it builds, which the count of std/ui/import-tokens.ts reads.
import { darkTheme, themeToken } from "nish/ui/theme"
import { readTokens, themeOfTokens } from "nish/ui/tokens"

/** Groups of the file. */
const GROUPS: i32 = 8

/** The group `g`: a scale of three colours, three spaces, and names for them in the group before. */
const group = (g: i32): string => {
  const before: i32 = g > 0 && g < GROUPS ? g - 1 : 0
  const from = `g${before}`
  return `"g${g}": {
    "$type": "color",
    "base": { "$value": "#1d4ed8", "$description": "the colour of group ${g}" },
    "soft": { "$value": { "colorSpace": "srgb", "components": [0.5, 0.25, 0.${g}], "alpha": 0.5 } },
    "tint": { "$value": { "colorSpace": "hsl", "components": [1${g}0, 50, 40] } },
    "gap": { "$type": "dimension", "$value": { "value": ${g}, "unit": "px" } },
    "wide": { "$type": "dimension", "$value": "1.5rem" },
    "lift": { "$type": "shadow", "$value": { "color": "{g${g}.soft}", "offsetX": "0px",
      "offsetY": "{g${g}.gap}", "blur": "8px", "spread": "0px" } },
    "link": { "$value": "{${from}.base}" },
    "point": { "$type": "color", "$value": { "$ref": "#/${from}/tint/$value" } },
    "text": { "$type": "typography", "$value": { "fontFamily": ["Inter", "sans-serif"],
      "fontSize": "{g${g}.wide}", "fontWeight": "bold", "letterSpacing": "0px", "lineHeight": 1.5 } }
  }`
}

/** The whole file. */
const tokenFile = (): string => {
  const parts: string[] = []
  for (let g: i32 = 0; g < GROUPS; g++) {
    parts.push(group(g))
  }
  parts.push(
    `"color": { "$type": "color", "primary": { "$value": "{g7.link}" }, "focus": { "$value": "{g3.tint}" } }`
  )
  parts.push(`"radius": { "md": { "$type": "dimension", "$value": "10px" } }`)
  return `{${parts.join(",\n")}}`
}

const round = (file: string): i32 => {
  const tokens = readTokens(file)
  if (tokens.isErr()) {
    panic(tokens.error.message)
  }
  const theme = themeOfTokens(tokens.value)
  if (theme.isErr()) {
    panic(theme.error.message)
  }
  const last = themeToken(theme.value, "g7.point")
  return (theme.value.primary & 65535) + theme.value.radiusMd + (last === null ? 0 : last.color & 255)
}

export const main = (): i32 => {
  const n: i32 = 400 // bench:n
  const file = tokenFile()
  let sum: i32 = darkTheme().primary & 65535
  for (let k: i32 = 0; k < n; k++) {
    sum = (sum * 3 + round(file)) & 16777215
  }
  console.log(`${sum}`)
  return 0
}
