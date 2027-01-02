// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: a `Map` it was handed.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

const act = (m: Map<string, string>, n: number): number => {
  let s: string = "none";
  if (n > 2) {
    s = `text number ${n} long enough`;
  }
  m.set("k", s);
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
  const m = new Map<string, string>();
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += act(m, n);
  }
  t += churn(50);
  const back: string[] = [m.get("k") ?? "none"];
  for (const q of back) {
    t += q.length;
  }
  console.log(`${t}`);
};
