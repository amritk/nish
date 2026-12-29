// && and || evaluate the right operand only when needed; a call that counts
// itself proves it.
class Counter {
  n: number = 0;
  // The count before this call, which counts it.
  next(): number {
    const was = this.n;
    this.n = this.n + 1;
    return was;
  }
}

const positive = (x: number): boolean => {
  return x > 0;
};

export const main = (): number => {
  const calls = new Counter();
  const a = false && calls.next() > -1;
  console.log(`${a} ${calls.n}`);
  const b = true && calls.next() > -1;
  console.log(`${b} ${calls.n}`);
  const c = true || calls.next() > -1;
  console.log(`${c} ${calls.n}`);
  const d = false || calls.next() > -1;
  console.log(`${d} ${calls.n}`);
  const hits = new Counter();
  for (let i = -3; i <= 3; i++) {
    if (positive(i) && hits.next() >= 0) {
      console.log(`positive ${i} hits ${hits.n}`);
    }
    if (!positive(i) || hits.next() < 0) {
      console.log(`non-positive ${i} hits ${hits.n}`);
    }
  }
  console.log(hits.n);
  const n = new Counter();
  const chain = (n.next() === 0 && n.next() === 1 && n.next() === 5) || n.next() === 3;
  console.log(`${chain} ${n.n}`);
  const m = new Counter();
  const mixed = (m.next() === 0 || m.next() === 100) && (m.next() === 1 || m.next() === 2);
  console.log(`${mixed} ${m.n}`);
  let k = 10;
  const steps = new Counter();
  while (k > 0 && steps.next() < 100) {
    k -= 3;
  }
  console.log(`${k} ${steps.n}`);
  const notFirst = !(k > 0) && !(steps.n > 100);
  console.log(notFirst);
  return 0;
};
