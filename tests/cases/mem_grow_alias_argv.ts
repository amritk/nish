// The array comes back from a helper that answers `process.argv`, which it
// reaches without being handed anything: grown in a function with an array of
// its own, in a loop, and through a helper that is handed a number.
const args = (): string[] => process.argv;

const argsAfter = (n: i32): string[] => {
  if (n > 0) {
    return args();
  }
  return [];
};

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: i32[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(-7);
  }
  return z.length;
};

const show = (label: string, before: i32): void => {
  refill();
  const xs = process.argv;
  console.log(`${label} ${xs[xs.length - 1]} ${xs.length - before}`);
};

const growArgs = (word: string): i32 => {
  const t = [1, 2, 3];
  const y = args();
  for (let k = 0; k < 20; k++) {
    y.push(word);
  }
  return t[0];
};

const growAfter = (word: string): i32 => {
  const t = [1, 2, 3];
  const y = argsAfter(t[0]);
  for (let k = 0; k < 40; k++) {
    y.push(word);
  }
  return t[0];
};

const growInLoop = (word: string): i32 => {
  let sum = 0;
  for (let n = 0; n < 2; n++) {
    const t = [n, 1];
    const y = args();
    for (let k = 0; k < 80; k++) {
      y.push(word);
    }
    sum += t.length;
  }
  return sum;
};

// The array it grows is not its caller's own either, whoever that is.
const growBelow = (word: string): i32 => {
  const t = [1, 2, 3];
  growInLoop(word);
  return t[0];
};

export const main = (): i32 => {
  const n = process.argv.length;
  growArgs("a");
  show("args", n);
  growAfter("b");
  show("after", n);
  growInLoop("c");
  show("loop", n);
  growBelow("d");
  show("below", n);
  return 0;
};
