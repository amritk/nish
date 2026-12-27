// A loop variable taken apart names what the element holds.
interface P {
  a: i32;
}

interface Holder {
  ps: P[];
}

export const main = (): i32 => {
  const first: P[] = [{ a: 1 }];
  const g: Holder = { ps: first };
  const hs: Holder[] = [g];
  let n = 0;
  for (const { ps } of hs) {
    const r = g.ps[0];
    ps.push({ a: 2 });
    n = n + r.a;
  }
  return n;
};
