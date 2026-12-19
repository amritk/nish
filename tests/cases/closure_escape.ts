// WP93 S4: an object a closure captures escapes with the closure. `hold`
// stores a closure over `p` in `h.g`, so `p` may not live in `hold`'s stack
// frame: `smash` reuses that stack before `h.g()` reads `p.v`.
type Get = () => i32;

class P {
  v: i32 = 4;
}

class Holder {
  g: Get;
  constructor(g: Get) {
    this.g = g;
  }
}

const zero = (): i32 => 0;

const hold = (h: Holder, n: i32): void => {
  const p = new P();
  p.v = n;
  h.g = (): i32 => p.v;
};

const smash = (n: i32): i32 => {
  const q = new P();
  q.v = n;
  const r = new P();
  r.v = n;
  return q.v === r.v ? 1 : 0;
};

export const main = (): i32 => {
  const h = new Holder(zero);
  hold(h, 7);
  smash(100);
  console.log(`${h.g()}`);
  return 0;
};
