// A field store into an element whose right side visibly pushes to its array:
// the push may move the element, or a pop may put another in its slot, before
// the store. NL2848; docs/security/codegen.md, CG-14.
interface P {
  x: i32;
  y: i32;
}

const grow = (ps: P[]): i32 => {
  ps.push({ x: 0, y: 0 });
  return 7;
};

export const test = (): i32 => {
  const ps: P[] = [{ x: 1, y: 1 }];
  ps[0].x = grow(ps);
  return ps[0].x;
};
