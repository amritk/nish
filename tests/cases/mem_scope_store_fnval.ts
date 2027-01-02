// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: an array, by a function it was handed.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

const keep = (xs: string[], v: string): void => {
  xs.push(v);
};

const act = (into: string[], f: (xs: string[], v: string) => void, n: number): number => {
  let s: string = "none";
  if (n > 2) {
    s = `text number ${n} long enough`;
  }
  f(into, s);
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
  const into: string[] = [];
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += act(into, keep, n);
  }
  t += churn(50);
  const back: string[] = into;
  for (const q of back) {
    t += q.length;
  }
  console.log(`${t}`);
};
