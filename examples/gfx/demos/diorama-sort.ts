// The diorama's draw order (WP89 S18): the cut-out cards are drawn back to
// front, so the nearer card paints over the farther one where they overlap
// and no depth buffer is needed. Each frame sorts the cards' ids by their
// depth along the camera's view, in place over arrays allocated once, with
// an insertion sort: between two frames the camera barely moves, so the
// order is already nearly sorted and the sort is close to one pass.
//
// diorama-scene.ts sorts with it each frame; tests/gfx/nish/diorama-sort.ts
// sorts a shuffled set with it and checks the order.
// smoke: skip the module has no main; diorama.ts links it, and tests/gfx.js runs that

/**
 * Sorts the first `n` ids of `order` so that their depths in `keys` fall,
 * farthest first. `keys` is read by id, not by position: `keys[order[i]]`
 * is the depth of the card drawn `i`th. Ids of equal depth keep their order,
 * so a tie does not flicker from frame to frame. An id outside `keys` sorts
 * as depth 0. It allocates nothing.
 *
 * @param order the ids, drawn first to last, sorted in place
 * @param keys each id's depth along the view
 * @param n how many ids of `order` to sort; past its length it sorts them all
 */
export const dioramaSort = (order: Int32Array, keys: Float64Array, n: i32): void => {
  for (let i: i32 = 1; i < n && i < toI32(order.length); i++) {
    const id: i32 = order[i]
    const depth: f64 = dioramaKey(keys, id)
    // Slide the nearer ids ahead of it up one place, then drop it in the gap.
    let k: i32 = i
    while (k > 0 && k < toI32(order.length)) {
      const prev: i32 = order[k - 1]
      if (dioramaKey(keys, prev) >= depth) {
        break
      }
      order[k] = prev
      k = k - 1
    }
    if (k >= 0 && k < toI32(order.length)) {
      order[k] = id
    }
  }
}

/**
 * The depth of card `id`, or 0 for an id outside `keys`.
 *
 * @param keys each id's depth along the view
 * @param id the card
 * @returns its depth
 */
export const dioramaKey = (keys: Float64Array, id: i32): f64 =>
  id >= 0 && id < toI32(keys.length) ? keys[id] : 0.0
