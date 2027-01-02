// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: an array two fields down a parameter.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

class Box {
  v: string;
  constructor(v: string) {
    this.v = v;
  }
}
class Slot {
  f: Box[];
  constructor() {
    this.f = [];
  }
}
class Out {
  i: Slot;
  constructor() {
    this.i = new Slot();
  }
}

const act = (o: Out, n: number): number => {
  let s: Box = new Box("none");
  if (n > 2) {
    s = new Box(`text number ${n}`);
  }
  const t = o.i.f;
  t.push(s);
  return n;
};

const churn = (n: number): number => {
  let t = 0;
  for (let i = 0; i < n; i++) {
    t += `other bytes ${i} over the freed ones`.length;
  }
  return t;
};

export const main = (): void => {
  const o = new Out();
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += act(o, n);
  }
  t += churn(50);
  const back: Box[] = o.i.f;
  for (const q of back) {
    t += q.v.length;
  }
  console.log(`${t}`);
};
