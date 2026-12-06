// NL2858 carries a `fix` in --json: an empty `else` is deleted, an empty `if`
// block with an `else` becomes the test the other way round, and an empty
// `if` with no `else` is deleted when its condition has no call and reads
// only this body's locals; one that reads a parameter or calls is offered for
// review. An empty `else` with a comment before it is offered for review too,
// since the deletion would take the comment, and an empty `if` that is the
// unbraced branch of an outer `if` with an `else` is turned round inside
// braces, so that `else` stays the outer one's. A block that holds a comment
// is empty on purpose and is not reported.
const probe = (): boolean => true

const clamp = (n: i32): i32 => {
  let r = n
  if (n > 10) {
    r = 10
  } else {
  }
  if (n <= 0) {
  } else {
    r = r + 1
  }
  if (r === 5) {
  }
  if (n === 5) {
  }
  if (probe()) {
  }
  if (n === 7) {
    // seven is left as it is
  }
  if (n > 20) {
    r = 20
  } // twenty is the cap
  else {
  }
  if (n > 1) if (n === 4) {} else r = 8
  else r = 0
  return r
}

export const main = (): void => {
  console.log(`${clamp(3)}`)
}
