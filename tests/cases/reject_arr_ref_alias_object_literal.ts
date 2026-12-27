// A field an object literal writes is a second name for what is written there.
interface P {
  a: i32;
}

interface Holder {
  ps: P[];
}

export const main = (): i32 => {
  const p: P = { a: 2 };
  const ps: P[] = [{ a: 1 }];
  const h: Holder = { ps: ps };
  const r = ps[0];
  h.ps.push(p);
  return r.a;
};
