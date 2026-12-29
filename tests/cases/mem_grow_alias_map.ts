// The array comes back from a `Map`, read where it is grown or by a helper. The
// map still holds it after the call, so neither function that grows it opens a
// scope, which the `.arena` golden pins.
const held = (lists: Map<i32, i32[]>, key: i32): i32[] => {
  const found = lists.get(key);
  if (found !== undefined) {
    return found;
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

const show = (label: string, xs: i32[]): void => {
  refill();
  console.log(`${label} ${xs[0]} ${xs[1]} ${xs[xs.length - 1]} ${xs.length}`);
};

const growGot = (lists: Map<i32, i32[]>): i32 => {
  const t = [1, 2, 3];
  const y = lists.get(t[0]);
  if (y !== undefined) {
    for (let k = 0; k < 40; k++) {
      y.push(k);
    }
  }
  return t[0];
};

const growHeld = (lists: Map<i32, i32[]>): i32 => {
  const t = [1, 2, 3];
  const y = held(lists, t[1]);
  for (let k = 0; k < 40; k++) {
    y.push(k);
  }
  return t[0];
};

export const main = (): i32 => {
  const lists = new Map<i32, i32[]>();
  lists.set(1, [9, 1]);
  lists.set(2, [9, 1]);
  growGot(lists);
  show("got", held(lists, 1));
  growHeld(lists);
  show("held", held(lists, 2));
  return 0;
};
