// The checks that a wasm32 build runs too, and the one that it cannot: a page reads no
// file, so `tests/fonts/roboto-subset-base64.ts` holds the font as a string, and here
// it is held to the file. Both are named here, so a change to either runs this program.
import { base64StdPadDecode } from "nish/crypto/base64url"
import { ROBOTO_SUBSET } from "../../fonts/roboto-subset-base64"
import { checkLettering } from "./checks"

const isSame = (a: u8[], b: u8[]): boolean => {
  let same: i32 = 0
  for (let i: i32 = 0; i < a.length && i < b.length; i++) {
    same += a[i] === b[i] ? 1 : 0
  }
  return same === a.length && same === b.length
}

export const main = (): i32 => {
  const file = readBytesSync("tests/fonts/roboto-subset.ttf")
  const held = base64StdPadDecode(ROBOTO_SUBSET)
  const isTheFile = file.isOk() && held !== null && isSame(held, file.value)
  console.log(`${isTheFile ? "PASS" : "FAIL"} the font as a string is the font file`)
  const code = checkLettering()
  return isTheFile ? code : 1
}
