// One half of the NL3028 one-symbol case; `../nl3_residual_util.ts` is the other.
class Node {
  value: i32 = 1;
}

export const fromNested = (): i32 => new Node().value;
