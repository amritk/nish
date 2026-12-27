// A `let` gives an array a second name as a `const` does, and `pop` frees the slot.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  let qs = ps;
  const r = ps[0];
  qs.pop();
  return r.a;
};
