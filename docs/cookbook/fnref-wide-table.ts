// A call through a set of more than eight functions (warning NL9017). Each
// member is called with the reference's own arguments, so the dispatcher
// masks the tag to the table's power-of-two size, loads the function from an
// internal constant table indexed by tag and tail-calls it through the
// pointer. Tags start at 1, so slot 0 and any gap hold the last member.
type Op = (x: i32) => i32

const op0 = (x: i32): i32 => x + 1
const op1 = (x: i32): i32 => x + 2
const op2 = (x: i32): i32 => x + 3
const op3 = (x: i32): i32 => x + 4
const op4 = (x: i32): i32 => x + 5
const op5 = (x: i32): i32 => x + 6
const op6 = (x: i32): i32 => x + 7
const op7 = (x: i32): i32 => x + 8
const op8 = (x: i32): i32 => x + 9

export const run = (i: i32, x: i32): i32 => {
  const ops: Op[] = [op0, op1, op2, op3, op4, op5, op6, op7, op8]
  return ops[i % 9](x)
}
