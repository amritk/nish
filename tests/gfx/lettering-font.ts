// The lettering of tests/gfx/lettering.ts and tests/gfx/lettering-memory.ts, in the
// font that tests/fonts/roboto-subset-base64.ts holds as a string.
//
// It decodes the string itself. A program does that with `base64StdPadDecode`, as
// tests/link/gfx_lettering does, but a program here may read only the std/ modules in
// the gfx row of tests/section-reads.json, and nish/crypto/base64url is not one.
import { parseFont } from "nish/font/ttf"
import { GfxLettering } from "nish/gfx/lettering"
import { Face } from "nish/ui/text"
import { ROBOTO_SUBSET } from "../fonts/roboto-subset-base64"

// The code of `=`, which fills up the last four characters.
const PAD: i32 = 61

/** What a character of base64 stands for, by its code: 0 to 63. */
const valueOf = (code: i32): i32 => {
  if (code >= 65 && code <= 90) {
    return code - 65
  }
  if (code >= 97 && code <= 122) {
    return code - 71
  }
  if (code >= 48 && code <= 57) {
    return code + 4
  }
  return code === 43 ? 62 : 63
}

/** The bytes of `text`, which is base64 with its padding. */
const decode = (text: string): u8[] => {
  const bytes: u8[] = []
  let bits: i32 = 0
  for (let i: i32 = 0; i < text.length; i++) {
    const code = text.charCodeAt(i)
    bits = ((bits & 0xff) << 6) | valueOf(code)
    // Four characters make three bytes, each ready at one of the last three.
    const place = i & 3
    if (place > 0 && code !== PAD) {
      bytes.push(toU8((bits >> (6 - 2 * place)) & 255))
    }
  }
  return bytes
}

/** The lettering, or `null` when the font does not read. */
export const makeLettering = (): GfxLettering | null => {
  const font = parseFont(decode(ROBOTO_SUBSET))
  return font.isOk() ? new GfxLettering(new Face(font.value)) : null
}
