// `includes` hands out no element, so an array of strings built in a pass and
// only searched is released with the pass: the arena is as high after 1000
// calls as after one. `run` answers a string, so that returning from it does not
// release what its loop kept.
const pairOf = (a: string, b: string): string[] => {
  const pair: string[] = []
  pair.push(`${a}-${b}`)
  pair.push(`${b}-${a}`)
  return pair
}

const run = (calls: i32): string => {
  let hits = 0
  for (let i = 0; i < calls; i++) {
    if (pairOf(`${i}`, "x").includes("x-0")) {
      hits = hits + 1
    }
  }
  return `${hits}`
}

/** How far `run(calls)` moved the arena, its one-digit answer included. */
const grows = (calls: i32): i64 => {
  const before = Arena.used()
  run(calls)
  return Arena.used() - before
}

export const main = (): void => {
  console.log(`${run(3)} ${grows(1) === grows(1000) ? "flat" : "grows"}`)
}
