// WP97 S3: strings and byte arrays through `<name>Async` addon exports. This
// program is the exports' own answers; `tests/suite/cli.js` holds the addon to
// them through drive.mjs. The shim named in `args` is written beside it.
import {
  check,
  count,
  describe,
  doubled,
  echo,
  fill,
  halves,
  head,
  pick,
  reject,
  reverse,
  same,
  shout,
  twice,
  wide,
  words,
} from "./bytes"

const show = (xs: u8[]): string => {
  const parts: string[] = []
  for (const x of xs) {
    parts.push(`${x}`)
  }
  return `[${parts.join(" ")}]`
}

export const main = (): i32 => {
  const three: u8[] = [1, 2, 255]
  const none: u8[] = []
  console.log(show(reverse(three)))
  console.log(show(reverse(none)))
  console.log(show(same(three)))
  console.log(shout("héllo"))
  console.log(shout(""))
  console.log(`${echo("").length}`)
  console.log(describe("w", three, 7))
  for (const x of halves([1.0, 3.0])) {
    console.log(`${x}`)
  }
  for (const x of doubled([1, 300])) {
    console.log(`${x}`)
  }
  for (const x of words([0, 70000])) {
    console.log(`${x}`)
  }
  const good = head(three, 2)
  if (good.ok) {
    console.log(show(good.value))
  }
  const bad = head(none, 1)
  if (!bad.ok) {
    console.log(bad.error)
  }
  const empty = check("")
  if (!empty.ok) {
    console.log(empty.error)
  }
  const short = count(none, 2)
  if (!short.ok) {
    console.log(`${short.error}`)
  }
  const few = reject(three, 4)
  if (!few.ok) {
    console.log(show(few.error))
  }
  const big = wide(3)
  if (big.ok) {
    console.log(`${big.value}`)
  }
  const half = wide(-3)
  if (!half.ok) {
    console.log(`${half.error}`)
  }
  console.log(pick(three, "t", Ok(5)))
  fill(three, 9)
  console.log(show(three))
  console.log(`${twice(5)}`)
  return 0
}
