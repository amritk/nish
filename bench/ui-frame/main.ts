// The CPU time of one frame of WP92's reference scene, for the 240 Hz budget: the change,
// its layout, and the encoding of the whole frame into the instances the GPU draws.
//
// The program has no window. What the runner does next, one write of the instances to a
// GPU buffer and the draw calls, is not in the time.
//
//   <exe> <font>                 each kind of frame, timed
//   <exe> <font> <frames>        every kind, that many times, and what the scene then holds
//
// A timed line is `<name> <ns a frame> <ns of the longest frame> <boxes laid out> <most draw
// calls of a frame> <quads> <nodes>`.
import { parseFont } from "nish/font/ttf"
import { wrappingAdd } from "nish:unsafe"
import { Rt } from "nish/signals"
import { Change, hud, Scene, scroll, swap } from "./scene"

const WARM: i32 = 100
const FRAMES: i32 = 400

// The draw calls of the frame just encoded, or `most` where that is more.
const mostDraws = (scene: Scene, most: i32): i32 => {
  const draws = scene.draws()
  return draws > most ? draws : most
}

const time = (scene: Scene, name: string, change: Change): void => {
  for (let k: i32 = 0; k < WARM; k++) {
    scene.frame(change, k)
  }
  const nodes = scene.rt.flags.length
  let sum: i64 = 0
  let longest: i64 = 0
  let draws: i32 = 0
  for (let k: i32 = 0; k < FRAMES; k++) {
    const took = scene.frame(change, k)
    sum = wrappingAdd(sum, took)
    longest = took > longest ? took : longest
    draws = mostDraws(scene, draws)
  }
  if (scene.rt.flags.length !== nodes) {
    panic("ui-frame: a frame made a signal node")
  }
  const each = sum / toI64(FRAMES)
  const boxes = scene.ui.dirty.laidOut.length
  console.log(`${name} ${each} ${longest} ${boxes} ${draws} ${scene.quads()} ${nodes}`)
}

const hold = (scene: Scene, frames: i32): void => {
  let most: i32 = 0
  for (let k: i32 = 0; k < frames; k++) {
    scene.frame(hud, k)
    most = mostDraws(scene, most)
    scene.frame(swap, k)
    most = mostDraws(scene, most)
    scene.frame(scroll, k)
    most = mostDraws(scene, most)
  }
  console.log(
    `draws ${most} quads ${scene.quads()} nodes ${scene.rt.flags.length} boxes ${scene.ui.nodes.length}`
  )
}

export const main = (): i32 => {
  const args = process.argv
  const read = readBytesSync(args.length > 1 ? args[1] : "")
  if (read.isErr()) {
    console.log("ui-frame: give the path of a font")
    return 1
  }
  const font = parseFont(read.value)
  if (font.isErr()) {
    console.log(font.error)
    return 1
  }
  const rt = new Rt()
  const scene = new Scene(rt, font.value)
  // The pointer is over the list, where the wheel goes.
  scene.input.move(2300.0, 700.0)
  if (args.length > 2) {
    hold(scene, parseInt(args[2]))
  } else {
    time(scene, "hud", hud)
    time(scene, "theme", swap)
    time(scene, "scroll", scroll)
  }
  if (!scene.isSound()) {
    panic("ui-frame: a setter or a frame was refused")
  }
  if (!rt.close()) {
    panic("ui-frame: the runtime did not close")
  }
  return 0
}
