// WP97 S15: an exported `async` function that waits, as a Node addon's export.
// This program is the exports' own answers, awaited from Nish in the build that
// writes the shim; `tests/suite/cli.js` holds the addon to them through
// drive.mjs. `drained` shows what an await does not do: the tasks it spawned
// are still waiting when it answers, as only the addon's entry runs them first.
import { both, crowd, drained, half, later, nested, rest, quick, received, tagged, trail } from "./later"

const show = (xs: u8[]): string => {
  const parts: string[] = []
  for (const x of xs) {
    parts.push(`${x}`)
  }
  return `[${parts.join(" ")}]`
}

export const main = async (): Promise<i32> => {
  const input: u8[] = [1, 2, 255]
  const back = await later(input)
  console.log(show(back))
  await rest(1)
  const sum = await tagged(5, 1)
  console.log(`${sum}`)
  const text = await trail("é", 1)
  console.log(text)
  const even = await half(8)
  if (even.ok) {
    console.log(`${even.value}`)
  }
  const odd = await half(7)
  if (!odd.ok) {
    console.log(odd.error)
  }
  const next = await quick(1)
  console.log(`${next}`)
  const into = await drained(20)
  console.log(show(into))
  const copy = await nested(20)
  console.log(show(copy))
  const pair = await both(1)
  console.log(`${pair}`)
  const ran = await crowd(2000)
  console.log(`${ran}`)
  const byte = await received(200, 1)
  console.log(`${byte}`)
  return 0
}
