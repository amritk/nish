#!/usr/bin/env node
// Runs the built page in Node: ten seconds of the scene, and where it all ended.
//
//   node examples/box3d-page/run.mjs             print where the boxes are, as build/native/scene does
//   node examples/box3d-page/run.mjs --time [n]  time a step instead, over n rounds (9)
import { readFileSync } from "node:fs"
import os from "node:os"

const STEPS = 600

/** What is timed: the steps in which the boxes still move, over and over. A stack at rest costs next to nothing. */
const TIMED_STEPS = 100
const TIMED_PLAYS = 100

const fail = (message) => {
  process.stderr.write(`box3d-page: ${message}\n`)
  process.exit(1)
}

const [flag, value = "9", ...rest] = process.argv.slice(2)
const rounds = Number(value)
if (rest.length > 0 || (flag !== undefined && flag !== "--time") || !Number.isInteger(rounds) || rounds < 5) {
  fail("usage: run.mjs [--time [rounds, 5 or more]]")
}

const at = (name) => new URL(`build/${name}`, import.meta.url)
const { load } = await import(at("page.mjs").href).catch(() => fail("there is no page: run build.mjs first"))
const page = await load(readFileSync(at("page.wasm")))

/** Drops the boxes again. */
const drop = () => {
  if (!page.drop()) {
    fail("the scene did not fit in a world")
  }
}

/** The middle of some numbers, and how far the lowest and highest are apart, as a share of it. */
const summary = (numbers) => {
  const sorted = numbers.toSorted((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  return { median, spread: (sorted.at(-1) - sorted[0]) / median }
}

if (flag === "--time") {
  // The same page is timed as two sides that take turns. They differ only by
  // chance, so the gap between them is what this machine cannot tell apart.
  const sides = [[], []]
  const time = () => {
    let spent = 0
    for (let turn = 0; turn < TIMED_PLAYS; turn++) {
      drop()
      // Making the world is not in it.
      const from = performance.now()
      for (let step = 0; step < TIMED_STEPS; step++) {
        page.step()
      }
      spent += performance.now() - from
    }
    return (spent * 1000) / (TIMED_PLAYS * TIMED_STEPS)
  }
  // Once unmeasured, for the engine to finish compiling the module.
  time()
  for (let round = 0; round < rounds; round++) {
    for (const side of round % 2 === 0 ? sides : sides.toReversed()) {
      side.push(time())
    }
  }
  const [a, b] = sides.map(summary)
  const shown = ({ median, spread }) => `${median.toFixed(2)} us a step, spread ${(spread * 100).toFixed(1)}%`
  console.log(
    `${os.cpus()[0].model}, Node ${process.version}, ${rounds} rounds of ${TIMED_PLAYS} times ${TIMED_STEPS} steps`
  )
  console.log(`A: ${shown(a)}`)
  console.log(`B: ${shown(b)}`)
  console.log(`A against B: ${((Math.abs(a.median - b.median) / a.median) * 100).toFixed(1)}%`)
} else {
  drop()
  for (let step = 0; step < STEPS; step++) {
    page.step()
  }
  const { movedAt, places, touched, touchedAt } = page.views().storage
  const bits = new Int32Array(places.buffer, places.byteOffset, places.length)
  for (let box = 0; box * 3 < places.length; box++) {
    const [from, to] = [box * 3, box * 3 + 3]
    // The bits are there to compare: two runs are the same only when every one is.
    console.log(
      `box ${box}: ${places.subarray(from, to).join(" ")} bits ${bits.subarray(from, to).join(" ")}`
    )
  }
  console.log(`first touch: step ${touchedAt[0]}, ${touched[0]} and ${touched[1]}`)
  console.log(`last moved: step ${movedAt[0]}`)
}
