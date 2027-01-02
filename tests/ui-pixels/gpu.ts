// Draws every picture of the package `ui-shots` twice, with the CPU painter and with the GPU
// painter into a texture, and prints both for tests/gfx/checks/ui-gpu.js to compare:
// a line `picture <name> <width> <height>` and its rows, then `gpu <name> <width>
// <height> <draw calls>` and its rows, six hex digits to a pixel. A list that the GPU
// painter hands back has -1 draw calls and no rows, and one named `held-…`, which has to
// be handed back, no `picture`. Then `ready <frame> <true or false>`, whether the GPU
// painter takes each kind of frame. The pictures `turn-…` and `record-…` are from two
// painters in turn, and after an upload that is out of range. `cycle <draw calls> <colour>`
// is the middle of a frame with a clip that is inside itself. Exits with 77 where there is no adapter.
import { GPU_FORMAT_RGBA8, GPU_FORMAT_RGBA8_SRGB, GpuContext, GpuError, openOffscreenGpu } from 'nish/gpu/context'
import { createRenderTexture } from 'nish/gpu/frame'
import { UiPass } from 'nish/gpu/ui-pass'
import { wrappingMul } from 'nish:unsafe'
import { Paint } from 'nish/ui/paint'
import { GpuPainter } from 'nish/ui/paint-gpu'
import { fixture } from '../cases/ui_text_lines/spell'
import {
  UI_GPU,
  UI_GPU_BYTES,
  UI_GPU_CLIPS,
  UI_GPU_SHOW,
  UI_GPU_UPLOAD_COUNT,
  UI_GPU_UPLOADS,
} from 'nish/ui/ui-shader'
import { print, printRows, Shot, Stage, takeShots } from 'ui-shots'
import { heldScreen, takeHardShots } from 'ui-shots/hard'

const WHITE: i32 = 0xffffff
const TRIES: i32 = 8

const draw = (gpu: GpuPainter, shot: Shot): boolean => {
  const { list, screen } = shot
  if (!gpu.resize(shot.wide, shot.high)) {
    return false
  }
  return screen !== null ? gpu.repaint(screen.paint) : list !== null && gpu.draw(list, WHITE)
}

const drawn = (gpu: GpuContext, pass: UiPass, painter: GpuPainter, shot: Shot): boolean => {
  let isDrawn = draw(painter, shot)
  // A large picture is uploaded over several frames, and the painter hands those back.
  for (let i: i32 = 0; i < TRIES && !isDrawn; i++) {
    pass.upload(gpu)
    isDrawn = draw(painter, shot)
  }
  return isDrawn
}

// Draws a shot with the GPU painter, and prints it as `name`.
const show = (gpu: GpuContext, pass: UiPass, painter: GpuPainter, shot: Shot, name: string): Result<i32, GpuError> => {
  using target = createRenderTexture(gpu, shot.wide, shot.high, GPU_FORMAT_RGBA8).orReturn()
  const isDrawn = drawn(gpu, pass, painter, shot)
  const calls: i32 = isDrawn ? pass.submit(gpu, target) : -1
  console.log(`gpu ${name} ${shot.wide} ${shot.high} ${calls}`)
  const size: i32 = wrappingMul(wrappingMul(shot.wide, shot.high), 4)
  if (calls >= 0 && size >= 0) {
    const pixels = new Array<u8>(size)
    target.read(pixels).orReturn()
    printRows(pixels, shot.wide)
  }
  return Ok(calls)
}

// One painter draws, then another over what it left on the device, then the first again.
const takeTurns = (gpu: GpuContext, pass: UiPass, shots: Shot[]): Result<i32, GpuError> => {
  const one = new GpuPainter()
  const two = new GpuPainter()
  for (let turn: i32 = 0; turn < 3; turn++) {
    const isSecond = turn === 1
    const wanted = isSecond ? 'shared-over' : 'shared-first'
    for (const shot of shots) {
      if (shot.name === wanted) {
        const name = `turn-${turn}`
        print(name, shot.draw(false), shot.wide, shot.high)
        show(gpu, pass, isSecond ? two : one, shot, name).orReturn()
      }
    }
  }
  return Ok(0)
}

const named = (shots: Shot[], name: string): Shot | null => {
  for (const shot of shots) {
    if (shot.name === name) {
      return shot
    }
  }
  return null
}

// A record of an upload with one number below 0 writes nothing over what is at 0 there.
const spoil = (gpu: GpuContext, pass: UiPass, painter: GpuPainter, shots: Shot[]): Result<i32, GpuError> => {
  // The texture, x, y and where the bytes start, by their place in a record.
  const places: i32[] = [0, 1, 2, 5]
  for (const place of places) {
    const shot = named(shots, place === 0 ? 'font-lines' : 'shared-first')
    if (shot === null) {
      continue
    }
    const name = `record-${place}`
    print(name, shot.draw(false), shot.wide, shot.high)
    painter.forget()
    using first = createRenderTexture(gpu, shot.wide, shot.high, GPU_FORMAT_RGBA8).orReturn()
    if (!drawn(gpu, pass, painter, shot) || pass.submit(gpu, first) < 0) {
      continue
    }
    // As much as one record takes, so that what it covers is well past the tolerance: 250
    // rows of the pictures, or 1000 of the glyphs, which are a byte each.
    for (let i: i32 = 0; i < 1024000; i++) {
      UI_GPU_BYTES[i] = 85
    }
    UI_GPU_UPLOADS[0] = 1
    // The glyphs of a font start beside the built-in ones.
    UI_GPU_UPLOADS[1] = place === 0 ? 1024 : 0
    UI_GPU_UPLOADS[2] = 0
    UI_GPU_UPLOADS[3] = 1024
    UI_GPU_UPLOADS[4] = place === 0 ? 1000 : 250
    UI_GPU_UPLOADS[5] = 0
    if (place >= 0 && place < 6) {
      UI_GPU_UPLOADS[place] = -1
    }
    UI_GPU[UI_GPU_UPLOAD_COUNT] = 1
    UI_GPU[UI_GPU_SHOW] = 1
    using target = createRenderTexture(gpu, shot.wide, shot.high, GPU_FORMAT_RGBA8).orReturn()
    console.log(`gpu ${name} ${shot.wide} ${shot.high} ${pass.submit(gpu, target)}`)
    const size: i32 = wrappingMul(wrappingMul(shot.wide, shot.high), 4)
    if (size >= 0) {
      const pixels = new Array<u8>(size)
      target.read(pixels).orReturn()
      printRows(pixels, shot.wide)
    }
  }
  painter.forget()
  return Ok(0)
}

// The second clip names itself as the one it is inside, which no painter writes.
const circle = (gpu: GpuContext, pass: UiPass, painter: GpuPainter, shot: Shot | null): Result<i32, GpuError> => {
  painter.forget()
  using target = createRenderTexture(gpu, 64, 48, GPU_FORMAT_RGBA8).orReturn()
  if (shot === null || !draw(painter, shot)) {
    return Ok(0)
  }
  UI_GPU_CLIPS[24] = 2
  const calls: i32 = pass.submit(gpu, target)
  const pixels = new Array<u8>(12288)
  target.read(pixels).orReturn()
  const middle: i32 = 6272
  if (pixels.length > middle + 2) {
    console.log(`cycle ${calls} ${pixels[middle]} ${pixels[middle + 1]} ${pixels[middle + 2]}`)
  }
  painter.forget()
  return Ok(0)
}

const damageOf = (paint: Paint): string => {
  const sides = `${paint.damageLeft(0)} ${paint.damageTop(0)} ${paint.damageRight(0)} ${paint.damageBottom(0)}`
  return `${paint.damageCount} ${sides}`
}

// Whether a frame handed back leaves the CPU painter no more to draw than it had, and is
// not one to try again once nothing is left to upload.
const handBack = (gpu: GpuContext, pass: UiPass, painter: GpuPainter): void => {
  const shot = heldScreen()
  const { screen } = shot
  if (screen === null) {
    return
  }
  shot.update()
  shot.draw(false)
  shot.update()
  const damage = damageOf(screen.paint)
  let isDrawn = false
  for (let i: i32 = 0; i < TRIES; i++) {
    isDrawn = draw(painter, shot) || isDrawn
    pass.upload(gpu)
  }
  console.log(`held ${isDrawn} waits ${painter.isWaiting} damage ${damage} then ${damageOf(screen.paint)}`)
}

const run = (): Result<i32, GpuError> => {
  using gpu = openOffscreenGpu(64, 64).orReturn()
  if (gpu.lost()) {
    return Ok(77)
  }
  const painter = new GpuPainter()
  const pass = new UiPass()
  let last: Stage | null = null
  const font = fixture()
  const shots = takeShots(font)
  for (const shot of takeHardShots(font)) {
    shots.push(shot)
  }
  for (const shot of shots) {
    pass.open(gpu, GPU_FORMAT_RGBA8, true)
    shot.update()
    if (!shot.name.startsWith('held-')) {
      print(shot.name, shot.draw(false), shot.wide, shot.high)
    }
    // A frame of the same UI keeps what its last one left, as an app's does.
    const { screen } = shot
    const isSame = screen !== null && last !== null && screen.ui === last.ui
    if (!isSame) {
      painter.forget()
    }
    last = screen
    show(gpu, pass, painter, shot, shot.name).orReturn()
  }
  takeTurns(gpu, pass, shots).orReturn()
  spoil(gpu, pass, painter, shots).orReturn()
  circle(gpu, pass, painter, named(shots, 'nested-clips')).orReturn()
  painter.forget()
  handBack(gpu, pass, painter)
  pass.open(gpu, GPU_FORMAT_RGBA8, false)
  console.log(`ready not-plain ${painter.isReady()}`)
  pass.open(gpu, GPU_FORMAT_RGBA8_SRGB, true)
  console.log(`ready srgb ${painter.isReady()}`)
  pass.open(gpu, GPU_FORMAT_RGBA8, true)
  console.log(`ready plain ${painter.isReady()}`)
  using other = openOffscreenGpu(64, 64).orReturn()
  const second = new UiPass()
  second.open(other, GPU_FORMAT_RGBA8, true)
  console.log(`ready second-device ${painter.isReady()}`)
  return Ok(0)
}

export const main = (): i32 => {
  const r = run()
  if (r.isErr()) {
    console.log(`gpu error ${r.error.kind}: ${r.error.message}`)
    return 1
  }
  return r.value
}
