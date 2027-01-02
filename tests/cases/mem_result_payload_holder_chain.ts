// A payload that moves from holder to holder inside one function. Each local is
// asked about once however long the chain is, and the answer is the last place
// the payload can reach. `k` has a field a string fits in, so what frees the
// payload here is the walk over the holders, not the types of the parameters.
//
// `chain` lets the payload go when its caller ends, and `chainOut`, which returns
// the string at the end, does not. Two arrays filled from each other are kept
// whatever becomes of them: `ring` only reads a length, and `ringOut` and
// `ringSave` are the twins for which letting go would be wrong. `swap`, `swapOut`
// and `swapSave` are the same with a variable for one of the two arrays.

class Kept {
  s: string = "";
}

const chain = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.s.length;
  }
  const a: string[] = [];
  const b: string[] = [];
  const c: string[] = [];
  const d: string[] = [];
  const e: string[] = [];
  const f: string[] = [];
  a.push(r.value);
  b.push(a[0]);
  c.push(b[0]);
  d.push(c[0]);
  e.push(d[0]);
  f.push(e[0]);
  return f[0].length > 0 ? f.length : k.s.length;
};

const chainOut = (r: Result<string, i32>, k: Kept): string => {
  if (r.isErr()) {
    return k.s;
  }
  const a: string[] = [];
  const b: string[] = [];
  const c: string[] = [];
  const d: string[] = [];
  const e: string[] = [];
  const f: string[] = [];
  a.push(r.value);
  b.push(a[0]);
  c.push(b[0]);
  d.push(c[0]);
  e.push(d[0]);
  f.push(e[0]);
  return f[0];
};

const ring = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.s.length;
  }
  const a: string[] = [];
  const b: string[] = [];
  a.push(r.value);
  b.push(a[0]);
  a.push(b[0]);
  return a[1].length > 0 ? a.length : b.length;
};

// The payload leaves through the array the walk reaches second, after it has
// come round to the first.
const ringOut = (r: Result<string, i32>, k: Kept): string => {
  if (r.isErr()) {
    return k.s;
  }
  const a: string[] = [];
  const b: string[] = [];
  a.push(r.value);
  b.push(a[0]);
  a.push(b[0]);
  return b[0];
};

const ringSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  const b: string[] = [];
  a.push(r.value);
  b.push(a[0]);
  a.push(b[0]);
  k.s = b[0];
  return a.length;
};

const swap = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.s.length;
  }
  const a: string[] = [];
  let s = r.value;
  a.push(s);
  s = a[0];
  return s.length + a.length;
};

const swapOut = (r: Result<string, i32>, k: Kept): string => {
  if (r.isErr()) {
    return k.s;
  }
  const a: string[] = [];
  let s = r.value;
  a.push(s);
  s = a[0];
  return a[0];
};

const swapSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  let s = r.value;
  a.push(s);
  s = a[0];
  k.s = s;
  return a.length;
};

// One wrapper a call, so the golden `.arena` shows what each of them does to the
// memory its file was read into.
const byChain = (k: Kept): i32 => chain(readFileSync("package.json"), k);
const byChainOut = (k: Kept): string => chainOut(readFileSync("package.json"), k);
const byRing = (k: Kept): i32 => ring(readFileSync("package.json"), k);
const byRingOut = (k: Kept): string => ringOut(readFileSync("package.json"), k);
const byRingSave = (k: Kept): i32 => ringSave(readFileSync("package.json"), k);
const bySwap = (k: Kept): i32 => swap(readFileSync("package.json"), k);
const bySwapOut = (k: Kept): string => swapOut(readFileSync("package.json"), k);
const bySwapSave = (k: Kept): i32 => swapSave(readFileSync("package.json"), k);

// Writes over whatever the arena has taken back.
const churn = (n: i32): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < n; i++) {
    junk.push(`XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX ${i}`);
  }
  return junk.length;
};

const once = (show: boolean): i32 => {
  const k = new Kept();
  const saved = new Kept();
  const swapped = new Kept();
  let out = "";
  let round = "";
  let turned = "";
  let n = 0;
  for (let i = 0; i < 2; i++) {
    n += byChain(k);
    n += byRing(k);
    out = byChainOut(k);
    round = byRingOut(k);
    n += byRingSave(saved);
    n += bySwap(k);
    turned = bySwapOut(k);
    n += bySwapSave(swapped);
  }
  const want = readFileSync("package.json").unwrapOr("none");
  n += churn(400);
  if (show) {
    console.log(`chain ${out === want}`);
    console.log(`ring ${round === want}`);
    console.log(`ring, stored ${saved.s === want}`);
    console.log(`swap ${turned === want}`);
    console.log(`swap, stored ${swapped.s === want}`);
  }
  return n;
};

export const main = (): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    n += once(i === 2);
  }
  console.log(`${n}`);
  return 0;
};
