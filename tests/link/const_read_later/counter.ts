// A function body, an arrow and a field initialiser run after the module has
// loaded, so each may read a constant declared below it.
export class Counter {
  start: i32 = START
}

export const viaArrow = (): i32 => START + 1

export function viaFunction(): i32 {
  return viaArrow() + START
}

const START: i32 = 5
