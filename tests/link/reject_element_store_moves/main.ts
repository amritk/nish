// A field store into an element whose right side visibly pushes to the
// element's array: the push may move the element, or a pop put another in
// its slot, before the store. NL2848; docs/security/codegen.md, CG-14.
interface P {
  x: i32;
  y: i32;
}

const grow = (ps: P[]): i32 => {
  const p: P = { x: 0, y: 0 };
  ps.push(p);
  return 7;
};

export const main = (): number => {
  const ps: P[] = [{ x: 1, y: 1 }];
  ps[0].x = grow(ps);
  return ps[0].x;
};
