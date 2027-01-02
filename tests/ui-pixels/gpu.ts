// Draws every picture of the package `ui-shots` twice, with the CPU painter and with the GPU
// painter into a texture, and prints both for tests/gfx/checks/ui-gpu.js to compare:
// a line `picture <name> <width> <height>` and its rows, then `gpu <name> <width>
// <height> <draw calls>` and its rows, six hex digits to a pixel. A list that the GPU
// painter hands back has -1 draw calls and no rows, and one named `held-…`, which has to
// be handed back, no `picture`. Then `ready <frame> <true or false>`, whether the GPU
// painter takes each kind of frame. Exits with 77 where there is no adapter.
import { GPU_FORMAT_RGBA8, GPU_FORMAT_RGBA8_SRGB, GpuError, openOffscreenGpu } from 'nish/gpu/context'
import { createRenderTexture } from 'nish/gpu/frame'
import { UiPass } from 'nish/gpu/ui-pass'
import { wrappingMul } from 'nish:unsafe'
import { GpuPainter } from 'nish/ui/paint-gpu'
import { fixture } from '../cases/ui_text_lines/spell'
import { print, printRows, Shot, Stage, takeShots } from 'ui-shots'
import { takeHardShots } from 'ui-shots/hard'

const WHITE: i32 = 0xffffff
const TRIES: i32 = 8

const draw = (gpu: GpuPainter, shot: Shot): boolean => {
  const { list, screen } = shot
  if (!gpu.resize(shot.wide, shot.high)) {
    return false
  }
  return screen !== null ? gpu.repaint(screen.paint) : list !== null && gpu.draw(list, WHITE)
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
    using target = createRenderTexture(gpu, shot.wide, shot.high, GPU_FORMAT_RGBA8).orReturn()
    let isDrawn = draw(painter, shot)
    // A large picture is uploaded over several frames, and the painter hands those back.
    for (let i: i32 = 0; i < TRIES && !isDrawn; i++) {
      pass.upload(gpu)
      isDrawn = draw(painter, shot)
    }
    const calls: i32 = isDrawn ? pass.submit(gpu, target) : -1
    console.log(`gpu ${shot.name} ${shot.wide} ${shot.high} ${calls}`)
    const size: i32 = wrappingMul(wrappingMul(shot.wide, shot.high), 4)
    if (calls >= 0 && size >= 0) {
      const pixels = new Array<u8>(size)
      target.read(pixels).orReturn()
      printRows(pixels, shot.wide)
    }
  }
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
