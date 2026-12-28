// Ported to Nish from Blood's benchmark suite
// (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
// Used under the MIT License; see bench/blood/LICENSE.
// Upstream file: benches/clbg-kernels/binary-trees/main.blood, at commit 0e90979.
// The program is the Computer Language Benchmarks Game's binary-trees,
// https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
// Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
// Revised BSD licence; see bench/LICENSE-benchmarksgame.md.
//
// Many short-lived complete binary trees, each built, counted and dropped,
// and one long-lived tree kept across the run. Every node is allocated,
// leaves included. A node is a class with two nullable links, and each short
// tree is built inside `treeCheck`, whose automatic arena scope frees it whole
// where Blood frees it node by node.

class TreeNode {
  left: TreeNode | null
  right: TreeNode | null
  constructor(left: TreeNode | null, right: TreeNode | null) {
    this.left = left
    this.right = right
  }
}

const MIN_DEPTH: i32 = 4

const bottomUpTree = (depth: i32): TreeNode => {
  if (depth === 0) {
    return new TreeNode(null, null)
  }
  const left = bottomUpTree(depth - 1)
  const right = bottomUpTree(depth - 1)
  return new TreeNode(left, right)
}

/** The node count: a leaf counts 1. */
const itemCheck = (t: TreeNode): i64 => {
  const left = t.left
  const right = t.right
  if (left === null || right === null) {
    return 1
  }
  return 1 + itemCheck(left) + itemCheck(right)
}

/** Build, count, drop. */
const treeCheck = (depth: i32): i64 => itemCheck(bottomUpTree(depth))

export const main = (): i32 => {
  const args = process.argv
  const n: i32 = args.length > 1 ? parseInt(args[1]) : 16
  const maxDepth: i32 = MIN_DEPTH + 2 > n ? MIN_DEPTH + 2 : n
  const stretchDepth = maxDepth + 1
  console.log(`stretch tree of depth ${stretchDepth}\t check: ${treeCheck(stretchDepth)}`)
  const longLived = bottomUpTree(maxDepth)
  for (let depth = MIN_DEPTH; depth <= maxDepth; depth += 2) {
    const iterations: i32 = 1 << (maxDepth - depth + MIN_DEPTH)
    let check: i64 = 0
    for (let i: i32 = 0; i < iterations; i++) {
      check += treeCheck(depth)
    }
    console.log(`${iterations}\t trees of depth ${depth}\t check: ${check}`)
  }
  console.log(`long lived tree of depth ${maxDepth}\t check: ${itemCheck(longLived)}`)
  return 0
}
