// The array comes back from a helper that reads it out of root storage, so
// nothing the helper is handed says whose it is: with no argument at all, with
// an index, and from inside a loop.
class World {
  buf: i32[];
  constructor() {
    this.buf = [9, 1];
  }
}

const worlds = new Array<World | null>(3);

const bufOf = (i: i32): i32[] => {
  const w = worlds[i];
  if (w !== null) {
    return w.buf;
  }
  return [];
};

const firstBuf = (): i32[] => bufOf(0);

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: i32[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(-7);
  }
  return z.length;
};

const show = (label: string, xs: i32[]): void => {
  refill();
  console.log(`${label} ${xs[0]} ${xs[1]} ${xs[xs.length - 1]} ${xs.length}`);
};

const growFirst = (): i32 => {
  const t = [1, 2, 3];
  const y = firstBuf();
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growAt = (i: i32): i32 => {
  const t = [1, 2, 3];
  const y = bufOf(i);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growInLoop = (i: i32): i32 => {
  let sum = 0;
  for (let n = 0; n < 2; n++) {
    const t = [n, i];
    const y = bufOf(t[1]);
    for (let k = 0; k < 20; k++) {
      y.push(k);
    }
    sum += t.length;
  }
  return sum;
};

export const main = (): i32 => {
  for (let i = 0; i < 3; i++) {
    worlds[i] = new World();
  }
  growFirst();
  show("first", bufOf(0));
  growAt(1);
  show("at", bufOf(1));
  growInLoop(2);
  show("loop", bufOf(2));
  return 0;
};
