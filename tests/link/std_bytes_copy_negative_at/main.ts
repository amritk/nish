// `nish/bytes`'s `copyBytes` with a constant negative destination offset: the call
// breaks the contract's `at < 0` clause at compile time, so it is refused
// with NL2828, naming that clause (docs/LANGUAGE.md, "Contracts a call must
// meet"). This fails if the clause is dropped (std/bytes.ts): the two window
// clauses alone let this call through. `std_bytes_copy_outside` is a source
// window past its end.
import { copyBytes } from "nish/bytes"

export const main = (): i32 => {
  const src: u8[] = [toU8(1), toU8(2), toU8(3), toU8(4)]
  const dst: u8[] = [toU8(0), toU8(0), toU8(0), toU8(0)]
  copyBytes(dst, 0, src, 1, 3)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  copyBytes(dst, -1, src, 0, 1)
  console.log(`${dst[0]} ${dst[1]} ${dst[2]} ${dst[3]}`)
  return 0
}
