// One half of the NL3028 one-symbol case; `nl3_residual/util.ts` is the other.
class Node {
  first: f64 = 1.5;
  value: i32 = 2;
}

export const fromFlat = (): i32 => toI32(new Node().first);
