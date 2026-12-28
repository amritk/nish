// `process.argv` grown or stored into by a function that is called from one
// with an array of its own, which would release what the call below it left:
// through an arrow that names the local, through the answer of a helper that is
// handed it, and by storing a string into an element.
const same = (words: string[]): string[] => words;

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: string[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(`zzzzzzzz${k}`);
  }
  return z.length;
};

const show = (label: string, before: i32): void => {
  refill();
  const xs = process.argv;
  console.log(`${label} ${xs[xs.length - 1]} ${xs.length - before}`);
};

const growArrow = (word: string): i32 => {
  const all = process.argv;
  const add = (): void => {
    for (let k = 0; k < 40; k++) {
      all.push(word);
    }
  };
  add();
  return 1;
};

const growAnswer = (word: string): i32 => {
  const all = same(process.argv);
  for (let k = 0; k < 160; k++) {
    all.push(word);
  }
  return 1;
};

const storeLast = (word: string): i32 => {
  const all = process.argv;
  const built = [1, 2, 3];
  all[all.length - 1] = `${word}${built.length}`;
  return 1;
};

const wrapArrow = (word: string): i32 => {
  const t: i32[] = [];
  t.push(1);
  return growArrow(word) + t.length;
};

const wrapAnswer = (word: string): i32 => {
  const t: i32[] = [];
  t.push(1);
  return growAnswer(word) + t.length;
};

const wrapStore = (word: string): i32 => {
  const t: i32[] = [];
  t.push(1);
  return storeLast(word) + t.length;
};

export const main = (): i32 => {
  const n = process.argv.length;
  wrapArrow("a");
  show("arrow", n);
  wrapAnswer("b");
  show("answer", n);
  wrapStore("c");
  show("store", n);
  return 0;
};
