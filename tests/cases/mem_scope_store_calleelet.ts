// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: an array, by the function it calls, from a `let` there.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

const pass = (v: string, w: string, c: boolean): string => (c ? v : w);

const act = (into: string[], n: number): number => {
  let s: string = "none";
  if (n > 2) {
    s = `text number ${n} long enough`;
  }
  const e: string = "none";
  let u = pass(s, e, n > 1);
  if (n > 100) {
    u = e;
  }
  into.push(u);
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
    t += act(into, n);
  }
  t += churn(50);
  const back: string[] = into;
  for (const q of back) {
    t += q.length;
  }
  console.log(`${t}`);
};
