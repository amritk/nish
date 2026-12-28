#!/usr/bin/env node
// Runs the built page in Node: ten seconds of the scene, and where it all ended.
//
//   node examples/jolt-page/run.mjs             print where the ball and the boxes are
//   node examples/jolt-page/run.mjs --time [n]  time a step instead, over n rounds (9)
import { readFileSync } from "node:fs"
import os from "node:os"

const STEPS = 600

/** What is timed: the steps in which the ball still moves, over and over. A world at rest costs next to nothing. */
const TIMED_STEPS = 300
const TIMED_PLAYS = 20

const fail = (message) => {
  process.stderr.write(`jolt-page: ${message}\n`)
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

/** Drops everything again and runs `steps` of the scene, telling `each` how far it is after every step. */
const play = (steps, each) => {
  if (!page.start()) {
    fail("the scene did not fit in a world")
  }
  for (let step = 1; step <= steps; step++) {
    if (!page.step()) {
      fail(`Jolt could not take step ${step}`)
    }
    each(step)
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
      // The clock starts at the first step, so making the world is not in it.
      let from = 0
      play(TIMED_STEPS, (step) => {
        if (step === 1) {
          from = performance.now()
        }
      })
      spent += performance.now() - from
    }
    return (spent * 1000) / (TIMED_PLAYS * (TIMED_STEPS - 1))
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
  let rested = 0
  play(STEPS, (step) => {
    if (page.rolling()) {
      rested = 0
    } else if (rested === 0) {
      rested = step
    }
  })
  const places = page.views().storage.places
  for (let body = 0; body * 3 < places.length; body++) {
    // Printed in full: two runs are the same only when every digit is.
    console.log(
      `${body === 0 ? "ball" : `box ${body}`}: ${places.subarray(body * 3, body * 3 + 3).join(" ")}`
    )
  }
  console.log(
    rested === 0 ? `the ball still moves after ${STEPS} steps` : `the ball came to rest at step ${rested}`
  )
}
