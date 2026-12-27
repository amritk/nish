#!/usr/bin/env node
// The suite for scripts/flat-lists.mjs: what is flattened, what is left as a
// list, and that nothing but bullets and indentation changes.
//
//   node scripts/flat-lists.test.mjs

import assert from "node:assert/strict"
import { test } from "node:test"
import { flattenLongLists, longLists, MAX_ITEM_WORDS } from "./flat-lists.mjs"

const long = Array.from({ length: MAX_ITEM_WORDS + 1 }, (_, i) => `w${i}`).join(" ")
const atLimit = Array.from({ length: MAX_ITEM_WORDS }, (_, i) => `w${i}`).join(" ")

test("a list whose items all fit stays a list", () => {
  const text = `Intro:\n\n- one\n- ${atLimit}\n\nAfter.`
  assert.equal(flattenLongLists(text, "p"), text)
  assert.deepEqual(longLists(text), [])
})

test("one long item turns the whole list into paragraphs", () => {
  const text = `Intro:\n- one\n- ${long}\n  wrapped\n- three\n\nAfter.`
  assert.deepEqual(longLists(text), [2])
  assert.equal(flattenLongLists(text, "p"), `Intro:\n\none\n\n${long}\nwrapped\n\nthree\n\nAfter.`)
})

test("a short list inside a long item stays a list, and a long one does not", () => {
  const text = `- ${long}\n\n  - a\n  - b\n\n- ${long}\n\n  - ${long}\n  - d\n`
  assert.equal(flattenLongLists(text, "p"), `${long}\n\n- a\n- b\n\n${long}\n\n${long}\n\nd\n`)
})

test("a fence and a table in an item lose the item's indent and keep their own", () => {
  const text = `- ${long}\n\n  \`\`\`ts\n  if (a) {\n    - b\n\n  }\n  \`\`\`\n\n  | a |\n  | --- |\n- two`
  assert.equal(
    flattenLongLists(text, "p"),
    `${long}\n\n\`\`\`ts\nif (a) {\n  - b\n\n}\n\`\`\`\n\n| a |\n| --- |\n\ntwo`
  )
})

test("a list in a fence is code", () => {
  const text = `\`\`\`md\n- ${long}\n\`\`\``
  assert.deepEqual(longLists(text), [])
  assert.equal(flattenLongLists(text, "p"), text)
})

test("a long numbered list is refused, naming the page", () => {
  assert.throws(() => flattenLongLists(`1. ${long}\n2. two`, "page.md"), /^Error: page\.md: a numbered list/)
})
