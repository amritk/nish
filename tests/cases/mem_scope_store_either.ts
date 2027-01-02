// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: one of two arrays, chosen at run time.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

const act = (into: string[], n: number): number => {
  let s: string = "none";
  const r = readFileSync("package.json");
  if (r.isOk()) {
    s = r.value;
  }
  const own: string[] = [];
  const ys = n > 1 ? into : own;
  ys.push(s);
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
    t += q.startsWith("{") ? 1 : 0;
  }
  console.log(`${t}`);
};
