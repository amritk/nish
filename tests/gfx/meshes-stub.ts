// A stand-in for the page's module that tests/gfx/meshes-refuse.ts,
// depth-refuse.ts and shadow-refuse.ts run nish/gfx/mesh over: it keeps no
// mesh, counts ids as a host does, refuses when the program asks it to, and
// keeps what each write held. A run starts with a host that takes everything.

/** The meshes asked for and given, what a refusal is set to, and the ids' offset. */
const STUB = new Float64Array(4)

/**
 * What the vertex writes held, as `meshStubWrites` answers it, [3] the
 * element after the last one the newest mesh took, and [4] the highest the
 * arena stood at one of them.
 */
const VERTEX_WRITES = new Float64Array(5)

/** `VERTEX_WRITES`, of the index writes. */
const INDEX_WRITES = new Float64Array(4)

/** 1 for each mesh made to change, which takes a write from any of its floats. */
const MOVING = new Int32Array(1100)

/** Forgets the writes so far. */
const forget = (): void => {
  for (let i = 0; i < VERTEX_WRITES.length; i++) {
    VERTEX_WRITES[i] = 0.0
  }
  for (let i = 0; i < INDEX_WRITES.length; i++) {
    INDEX_WRITES[i] = 0.0
  }
}

/** Forgets every mesh and write, and takes everything again. */
export const meshStubReset = (): void => {
  for (let i = 0; i < STUB.length; i++) {
    STUB[i] = 0.0
  }
  for (let i = 0; i < MOVING.length; i++) {
    MOVING[i] = 0
  }
  forget()
}

/**
 * Sets what the host refuses from here on, and forgets the writes so far.
 *
 * @param refused 0 for nothing, 1 for a new mesh, 2 for a mesh's second
 * write of vertices, 3 for its second write of indices, 4 for a new mesh
 * whose answer is the id after its own
 */
export const meshStubRefuse = (refused: i32): void => {
  STUB[2] = toF64(refused)
  forget()
}

/**
 * The meshes asked for so far, refused by the stub or not.
 *
 * @returns the count
 */
export const meshStubAsked = (): f64 => STUB[0]

/**
 * What the writes since `meshStubRefuse` held: how many crossed, the most
 * elements one held, and the elements that hold their own place in the mesh,
 * modulo `meshStubPlace`.
 *
 * @param indices whether to answer for the index writes
 * @returns the three numbers
 */
export const meshStubWrites = (indices: boolean): string =>
  indices
    ? `${INDEX_WRITES[0]} ${INDEX_WRITES[1]} ${INDEX_WRITES[2]}`
    : `${VERTEX_WRITES[0]} ${VERTEX_WRITES[1]} ${VERTEX_WRITES[2]}`

/**
 * The most floats a vertex write has held since `meshStubRefuse`, taken or
 * not: 0 when none crossed.
 *
 * @returns the count
 */
export const meshStubMost = (): f64 => VERTEX_WRITES[1]

/**
 * The vertex writes that crossed since `meshStubRefuse`, taken or not.
 *
 * @returns the count
 */
export const meshStubCalls = (): f64 => VERTEX_WRITES[0]

/**
 * The highest the arena stood at a vertex write since `meshStubRefuse`: what
 * it stood at before the write, when nothing was allocated to make it.
 *
 * @returns `Arena.mark`, or 0 when none crossed
 */
export const meshStubMark = (): f64 => VERTEX_WRITES[4]

/**
 * Where the vertex writes taken since `meshStubRefuse` ended.
 *
 * @returns the float after the last one written, 0 when none was
 */
export const meshStubEnd = (): f64 => VERTEX_WRITES[3]

/**
 * The value of the element at `place` of a mesh the program checks the
 * windows of: a prime apart, so no window repeats another.
 *
 * @param place the element
 * @returns 0 to 996
 */
export const meshStubPlace = (place: i32): i32 => place % 997

/**
 * Counts in `kept` a write of `n` elements from `to`, `held` of them in their
 * place, and answers whether it is taken. As a host does, it refuses a window
 * past 65,536 elements, and one out of turn unless `anywhere`.
 */
const write = (kept: Float64Array, to: u32, n: u32, held: i32, refused: f64, anywhere: boolean): i32 => {
  if (kept.length < 4) {
    return 0
  }
  kept[0] = kept[0] + 1.0
  if (toF64(n) > kept[1]) {
    kept[1] = toF64(n)
  }
  kept[2] = kept[2] + toF64(held)
  if ((STUB[2] === refused && kept[0] === 2.0) || toF64(n) > 65536.0) {
    return 0
  }
  if (!anywhere && toF64(to) !== kept[3]) {
    return 0
  }
  const end = toF64(to) + toF64(n)
  if (end > kept[3]) {
    kept[3] = end
  }
  return 1
}

/**
 * `nishPageGfxMeshNew`, which makes nothing.
 *
 * @param floats its floats
 * @param indices its indices
 * @param flags 0 for a mesh that stays as it is, 1 for one that changes
 * @returns the mesh's id and 1, or 0 when it is refused
 */
export const nishPageGfxMeshNew = (floats: u32, indices: u32, flags: u32): i32 => {
  STUB[0] = STUB[0] + 1.0
  if (STUB[2] === 1.0 || floats === 0 || indices === 0 || flags > 1) {
    return 0
  }
  const id: i32 = toI32(STUB[1])
  if (id >= 0 && id < MOVING.length) {
    MOVING[id] = toI32(flags)
  }
  STUB[1] = STUB[1] + 1.0
  VERTEX_WRITES[3] = 0.0
  INDEX_WRITES[3] = 0.0
  return toI32(STUB[1] + (STUB[2] === 4.0 ? 1.0 : 0.0))
}

/**
 * `nishPageGfxMeshVertices`, which writes nothing.
 *
 * @param mesh the mesh's id
 * @param to the first of its floats written
 * @param data the floats the call lends
 * @param at the first of them
 * @param n how many are written
 * @returns 1, or 0 when it is refused
 */
export const nishPageGfxMeshVertices = (mesh: i32, to: u32, data: f32[], at: u32, n: u32): i32 => {
  let held: i32 = 0
  for (let i: i32 = 0; i < data.length; i++) {
    if (toF64(data[i]) === (toF64(to) + toF64(i)) % 997.0) {
      held++
    }
  }
  const mark: f64 = toF64(Arena.mark())
  if (mark > VERTEX_WRITES[4]) {
    VERTEX_WRITES[4] = mark
  }
  const moving = mesh >= 0 && mesh < MOVING.length && MOVING[mesh] === 1
  return at === 0 && toF64(mesh) < STUB[1] ? write(VERTEX_WRITES, to, n, held, 2.0, moving) : toI32(0)
}

/**
 * `nishPageGfxMeshIndices`, which writes nothing.
 *
 * @param mesh the mesh's id
 * @param to the first of its indices written
 * @param data the indices the call lends
 * @param at the first of them
 * @param n how many are written
 * @returns 1, or 0 when it is refused
 */
export const nishPageGfxMeshIndices = (mesh: i32, to: u32, data: i32[], at: u32, n: u32): i32 => {
  let held: i32 = 0
  for (let i: i32 = 0; i < data.length; i++) {
    if (toF64(data[i]) === (toF64(to) + toF64(i)) % 997.0) {
      held++
    }
  }
  return at === 0 && toF64(mesh) < STUB[1] ? write(INDEX_WRITES, to, n, held, 3.0, false) : toI32(0)
}
