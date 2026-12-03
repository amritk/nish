// An element read as an argument, then an argument after it that pushes to the
// same array: the read is an address into the array's block, and the push may
// move the block before the call receives it. NL2291; docs/security/codegen.md,
// CG-14.
interface P {
  x: i32;
  y: i32;
}

const grow = (ps: P[]): i32 => {
  ps.push({ x: 0, y: 0 });
  return 7;
};

const sum = (p: P, k: i32): i32 => p.x + k;

export const test = (): i32 => {
  const ps: P[] = [{ x: 1, y: 1 }];
  return sum(ps[0], grow(ps));
};
