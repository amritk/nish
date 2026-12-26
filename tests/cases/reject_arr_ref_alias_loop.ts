// The assignment stands after the `push`, and runs before it on the next pass.
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  let qs: P[] = [];
  const r = ps[0];
  let total = 0;
  for (let i: i32 = 0; i < 3; i++) {
    total = total + r.a;
    qs.push({ a: 2 });
    qs = ps;
  }
  return total;
};
