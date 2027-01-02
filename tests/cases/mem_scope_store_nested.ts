// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: an array inside an array.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

class Box {
  v: string;
  constructor(v: string) {
    this.v = v;
  }
}

const act = (into: Box[][], n: number): number => {
  let s: Box = new Box("none");
  if (n > 2) {
    s = new Box(`text number ${n}`);
  }
  into.push([s]);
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
  const into: Box[][] = [];
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += act(into, n);
  }
  t += churn(50);
  const back: Box[] = (into.length > 0 ? into[into.length - 1] : []);
  for (const q of back) {
    t += q.v.length;
  }
  console.log(`${t}`);
};
