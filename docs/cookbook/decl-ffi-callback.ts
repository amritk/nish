declare function cb_each(n: i32, visit: (i: i32) => i32): i32

function odd(i: i32): i32 {
  return i & 1
}

export const main = (): i32 => cb_each(3, odd)
