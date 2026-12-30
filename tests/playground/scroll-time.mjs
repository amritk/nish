#!/usr/bin/env node
// Times the frames of a drag and the glide after it on the phone test page, with the
// processor slowed 6 times. Not part of the suite: a time is no gate.
//
//   WASI_SYSROOT=/usr node playground/build.mjs --out <dist>     (once a side)
//   node tests/playground/scroll-time.mjs <dist> [<dist>...]
//
// Each round runs every side in turn, so a slow minute is shared. Name one side
// twice to see how far the same build is from itself.

import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { WEBGPU_FLAGS } from "../gfx/chromium.js"
import { serve } from "./check.mjs"
import { pageKit } from "./phone-test.mjs"

const ROUNDS = 5
const SLOWED = 6
const DRAG_STEPS = 40
// How much of the glide is timed. Its slow end has little to paint.
const GLIDED = 400

const builder = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../playground/build.mjs")
const { chromium } = createRequire(builder)("playwright")

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const part = (values, share) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * share))]
}

/** Runs in the page before its scripts: adds up what each frame's callbacks take. */
const timeFrames = () => {
  const request = globalThis.requestAnimationFrame.bind(globalThis)
  const timed = { on: false, frames: [] }
  let frame = null
  globalThis.timed = timed
  globalThis.requestAnimationFrame = (callback) =>
    request((now) => {
      if (frame?.now !== now) {
        frame = { now, work: 0 }
        if (timed.on) {
          timed.frames.push(frame)
        }
      }
      const start = performance.now()
      callback(now)
      frame.work += performance.now() - start
    })
}

const measure = async (browser, url) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  // Its texture stands in for the canvas, which loses the device in a container.
  await page.addInitScript(pageKit)
  await page.addInitScript(timeFrames)
  await page.goto(`${url}phone-test/`)
  await page.waitForFunction(() => document.documentElement.dataset.ready === "true")
  await page.focus("#box")
  await page.keyboard.insertText("some words to choose from in a row and more\n".repeat(180))
  const cdp = await context.newCDPSession(page)
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOWED })
  const touch = (type, ...points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points })
  // From the end of the text, where the insert left it, towards its start.
  const swipe = async () => {
    await touch("touchStart", { x: 200, y: 160 })
    for (let step = 1; step <= DRAG_STEPS; step++) {
      await touch("touchMove", { x: 200, y: 160 + step * 6 })
      await wait(12)
    }
    await touch("touchEnd")
    await wait(GLIDED)
  }
  await swipe()
  // A finger on text that still glides is another gesture than the one timed here.
  await page.waitForFunction(
    () => {
      const now = globalThis.phoneTest.module.scrolled()
      const still = globalThis.timed.last === now
      globalThis.timed.last = now
      return still
    },
    null,
    { polling: 200 }
  )
  const from = await page.evaluate(() => {
    globalThis.timed.on = true
    return globalThis.phoneTest.module.scrolled()
  })
  await swipe()
  const { frames, to } = await page.evaluate(() => {
    globalThis.timed.on = false
    return { frames: globalThis.timed.frames, to: globalThis.phoneTest.module.scrolled() }
  })
  await context.close()
  if (from - to < DRAG_STEPS) {
    throw new Error(`the text went from ${from} to ${to}: this timed no scroll`)
  }
  const work = frames.map((frame) => frame.work)
  const between = frames.slice(1).map((frame, i) => frame.now - frames[i].now)
  return [part(work, 0.5), part(work, 0.95), part(between, 0.95)]
}

const dists = process.argv.slice(2)
if (dists.length === 0) {
  process.stderr.write("usage: scroll-time.mjs <dist> [<dist>...]\n")
  process.exit(2)
}
const sides = dists.map((dist) => ({ dist, rounds: [], server: serve(builder, path.resolve(dist)) }))
let browser = null
try {
  browser = await chromium.launch({ args: WEBGPU_FLAGS })
  for (let round = 0; round < ROUNDS; round++) {
    for (const side of sides) {
      side.rounds.push(await measure(browser, await side.server.url))
    }
  }
} finally {
  await browser?.close().catch(() => {})
  for (const { server } of sides) {
    server.stop()
  }
}
process.stdout.write(`${os.cpus()[0].model}, slowed ${SLOWED} times, ${ROUNDS} rounds: median (least to most), in ms\n\n`)
process.stdout.write("| side | work in half the frames | work in all but a twentieth | between all but a twentieth |\n")
process.stdout.write("| --- | --- | --- | --- |\n")
for (const { dist, rounds } of sides) {
  const cells = rounds[0].map((_, i) => {
    const values = rounds.map((round) => round[i])
    return `${part(values, 0.5).toFixed(1)} (${Math.min(...values).toFixed(1)} to ${Math.max(...values).toFixed(1)})`
  })
  process.stdout.write(`| ${[path.basename(dist), ...cells].join(" | ")} |\n`)
}
