// The bytes one more write of a moving mesh adds to a frame's garbage, printed
// for the page-gfx-mesh.mjs at argv[2]: frames of 1 write and of 61, over a
// device that keeps nothing. checks/meshes.js runs it with node's heap flags.
//
//   node --expose-gc --single-threaded --no-turbo-escape \
//        --min-semi-space-size=64 --max-semi-space-size=64 \
//        tests/gfx/meshes-garbage.mjs <page-gfx-mesh.mjs's URL>
import { PerformanceObserver } from "node:perf_hooks"
import { getHeapStatistics } from "node:v8"

const WARM = 5000
const FRAMES = 1000
const FEW = 1
const MANY = 61
const FLOATS = 1024

const { createGfxMeshes } = await import(process.argv[2])

const none = () => undefined
const meshes = createGfxMeshes({
  device: { createBuffer: () => ({ destroy: none }), queue: { writeBuffer: none } },
  memory: { buffer: new ArrayBuffer(FLOATS * 4) },
  layout: {},
})
const made = meshes.make(FLOATS, 3, 1)

/** `count` frames of `writes` writes each, and how many of them the page took. */
const turn = (writes, count) => {
  let taken = 0
  for (let i = 0; i < count; i++) {
    for (let w = 0; w < writes; w++) {
      taken += meshes.vertices(0, w, 0, 0, FLOATS - MANY)
    }
  }
  return taken
}

let collected = 0
new PerformanceObserver((list) => {
  collected += list.getEntries().length
}).observe({ entryTypes: ["gc"] })
const rest = () => new Promise((done) => setTimeout(done, 20))

turn(FEW, WARM)
turn(MANY, WARM)

/** The bytes a frame of `writes` writes allocates. */
const bytesOf = async (writes) => {
  await rest()
  globalThis.gc()
  await rest()
  collected = 0
  const before = getHeapStatistics().used_heap_size
  const taken = turn(writes, FRAMES)
  const bytes = getHeapStatistics().used_heap_size - before
  await rest()
  if (collected > 0) {
    throw new Error("the heap was collected inside the count")
  }
  if (made !== 1 || taken !== writes * FRAMES) {
    throw new Error(`the page took ${taken} of ${writes * FRAMES} writes`)
  }
  return bytes / FRAMES
}
const least = await bytesOf(FEW)
const most = await bytesOf(MANY)
console.log((most - least) / (MANY - FEW))
