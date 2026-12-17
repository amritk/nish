// WP93 S2: a call through a set of more than eight functions is lowered to
// a table of their pointers, indexed by the tag under a mask, and one
// indirect call: `ops` holds twelve and returns a value, `logs` holds nine
// and returns nothing. `names` holds nine that return a string, whose arms
// keep each answer past the call's arena mark: an arm that does more than
// pass its arguments on keeps the `switch`. `pick` reads its member out of `ops`, so its call is
// the one tests/run.js forges a tag into (a tag past the table must still
// reach a member under the mask).
type Op = (x: i32) => i32
type Log = (x: i32) => void
type Name = (x: i32) => string

const op0 = (x: i32): i32 => x ^ 37
const op1 = (x: i32): i32 => x ^ 74
const op2 = (x: i32): i32 => x ^ 111
const op3 = (x: i32): i32 => x ^ 148
const op4 = (x: i32): i32 => x ^ 185
const op5 = (x: i32): i32 => x ^ 222
const op6 = (x: i32): i32 => x ^ 259
const op7 = (x: i32): i32 => x ^ 296
const op8 = (x: i32): i32 => x ^ 333
const op9 = (x: i32): i32 => x ^ 370
const op10 = (x: i32): i32 => x ^ 407
const op11 = (x: i32): i32 => x ^ 444

const log0 = (x: i32): void => {
  console.log(`log0 ${x}`)
}
const log1 = (x: i32): void => {
  console.log(`log1 ${x}`)
}
const log2 = (x: i32): void => {
  console.log(`log2 ${x}`)
}
const log3 = (x: i32): void => {
  console.log(`log3 ${x}`)
}
const log4 = (x: i32): void => {
  console.log(`log4 ${x}`)
}
const log5 = (x: i32): void => {
  console.log(`log5 ${x}`)
}
const log6 = (x: i32): void => {
  console.log(`log6 ${x}`)
}
const log7 = (x: i32): void => {
  console.log(`log7 ${x}`)
}
const log8 = (x: i32): void => {
  console.log(`log8 ${x}`)
}

const name0 = (x: i32): string => `n0:${x}`
const name1 = (x: i32): string => `n1:${x}`
const name2 = (x: i32): string => `n2:${x}`
const name3 = (x: i32): string => `n3:${x}`
const name4 = (x: i32): string => `n4:${x}`
const name5 = (x: i32): string => `n5:${x}`
const name6 = (x: i32): string => `n6:${x}`
const name7 = (x: i32): string => `n7:${x}`
const name8 = (x: i32): string => `n8:${x}`

export const main = (): void => {
  const ops: Op[] = [op0, op1, op2, op3, op4, op5, op6, op7, op8, op9, op10, op11]
  let total = 0
  for (let r = 0; r < 3; r++) {
    for (const op of ops) {
      total = total ^ (op(r) << r)
    }
  }
  const pick: Op = ops[7]
  console.log(`${total} ${pick(10)}`)
  const logs: Log[] = [log0, log1, log2, log3, log4, log5, log6, log7, log8]
  for (let i = 0; i < logs.length; i++) {
    logs[i](i)
  }
  const names: Name[] = [name0, name1, name2, name3, name4, name5, name6, name7, name8]
  for (let i = 0; i < names.length; i++) {
    console.log(names[i](i))
  }
}
