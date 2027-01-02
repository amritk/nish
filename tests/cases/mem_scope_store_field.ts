// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: a field of a parameter.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

class Slot {
  f: string[];
  constructor(f: string[]) {
    this.f = f;
  }
}

const act = (o: Slot, n: number): number => {
  let s: string[] = [];
  if (n > 2) {
    s = [`text ${n}`];
  }
  s.push(`more ${n}`);
  o.f = s;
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
  const o = new Slot(["none"]);
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += act(o, n);
  }
  t += churn(50);
  const back: string[][] = [o.f];
  for (const q of back) {
    t += q.join("-").length;
  }
  console.log(`${t}`);
};
