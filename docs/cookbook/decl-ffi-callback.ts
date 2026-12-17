// biome-ignore-all lint/plugin: a C callback is a top-level `function` declaration; an arrow there is refused (NL2877)
declare function visitEach(n: i32, visit: (i: i32) => i32): i32

function odd(i: i32): i32 {
  return i & 1
}

export const main = (): i32 => visitEach(3, odd)
