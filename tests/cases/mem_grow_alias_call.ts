// An array a function grows through what a helper answered stays the caller's.
// Every helper here may answer the array it was handed, so the growth belongs to
// the caller's array, and the function's own `t` gives it no scope to release
// that growth with.
const same = (xs: i32[]): i32[] => xs;

const viaLocal = (xs: i32[]): i32[] => {
  const ys = xs;
  return ys;
};

const viaSecond = (xs: i32[]): i32[] => same(viaLocal(xs));

const either = (xs: i32[], spare: i32[], first: boolean): i32[] => (first ? xs : spare);

const orFresh = (xs: i32[] | null): i32[] => xs ?? [5];

const generic = <T>(value: T): T => value;

const maybe = (xs: i32[]): i32[] | null => (xs.length > 0 ? xs : null);

const deep = (xs: i32[], n: i32): i32[] => (n > 0 ? deep(xs, n - 1) : xs);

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

const growSame = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = same(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growLocal = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = viaLocal(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growSecond = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = viaSecond(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growEither = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = either(t, xs, xs.length > 9);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growOrFresh = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = orFresh(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growGeneric = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = generic(xs);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growMaybe = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = maybe(xs);
  if (y !== null) {
    for (let k = 0; k < 20; k++) {
      y.push(k);
    }
  }
  return t[0];
};

const growDeep = (xs: i32[]): i32 => {
  const t = [1, 2, 3];
  const y = deep(xs, 3);
  for (let k = 0; k < 20; k++) {
    y.push(k);
  }
  return t[0];
};

const growTwice = (xs: i32[], n: i32): i32 => {
  const t = [n, 2];
  const y = same(xs);
  y.push(n);
  return n > 1 ? growTwice(y, n - 1) + t[0] : t[0];
};

const growBytes = (bytes: u8[]): i32 => {
  const t = [1, 2, 3];
  const y = generic(bytes);
  for (let k = 0; k < 100; k++) {
    y.push(3);
  }
  return t[0];
};

const growWords = (words: string[]): i32 => {
  const t = [1, 2, 3];
  const y = generic(words);
  for (let k = 0; k < 20; k++) {
    y.push("later");
  }
  return t[0];
};

export const main = (): i32 => {
  const same = [9, 1];
  growSame(same);
  show("same", same);
  const local = [9, 1];
  growLocal(local);
  show("local", local);
  const second = [9, 1];
  growSecond(second);
  show("second", second);
  const either = [9, 1];
  growEither(either);
  show("either", either);
  const orFresh = [9, 1];
  growOrFresh(orFresh);
  show("orFresh", orFresh);
  const generic = [9, 1];
  growGeneric(generic);
  show("generic", generic);
  const maybe = [9, 1];
  growMaybe(maybe);
  show("maybe", maybe);
  const deep = [9, 1];
  growDeep(deep);
  show("deep", deep);
  const twice = [9, 1];
  growTwice(twice, 20);
  show("twice", twice);
  const bytes: u8[] = [9, 1];
  growBytes(bytes);
  refill();
  console.log(`bytes ${bytes[0]} ${bytes[1]} ${bytes[101]} ${bytes.length}`);
  const words = ["first", "second"];
  growWords(words);
  refill();
  console.log(`words ${words[0]} ${words[1]} ${words[21]} ${words.length}`);
  return 0;
};
