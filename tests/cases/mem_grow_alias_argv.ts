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

class Words {
  items: string[] = [];
}

const keep = (words: Words, word: string): Words => {
  words.items.push(`${word}.`);
  return words;
};

// Only reads the array, so what it builds is still released.
const lastRead = (word: string): i32 => {
  const words = keep(new Words(), word);
  for (const arg of process.argv) {
    words.items.push(arg);
  }
  for (const arg of process.argv.slice(1)) {
    words.items.push(arg);
  }
  return words.items.length - process.argv.length - process.argv.indexOf(word);
};

// Reads it through a local of its own, which is released too.
const lastNamed = (word: string): i32 => {
  const all = process.argv;
  const words = keep(new Words(), word);
  return all[all.length - 1] === word ? words.items.length + all.length : -1;
};

const lastOf = (words: string[]): string => words[words.length - 1];

const pushOnto = (words: string[], word: string): void => {
  for (let k = 0; k < 160; k++) {
    words.push(word);
  }
};

// Hands it to a helper that only reads it, so what this builds is released.
const lastHanded = (word: string): i32 => {
  const words = keep(new Words(), word);
  const all = process.argv;
  return lastOf(process.argv) === lastOf(all) ? words.items.length : -1;
};

const isWord = (arg: string, word: string): boolean => arg === word;

const startsAt = (words: string[], at: i32, word: string): boolean => words[at].startsWith(word);

// Reads an element through a helper and through a method, which leaves the
// array alone as well.
const lastElement = (word: string): i32 => {
  const all = process.argv;
  const at = all.length - 1;
  const words = keep(new Words(), word);
  if (isWord(all[at], word) && all[at].endsWith(word) && startsAt(process.argv, at, word)) {
    return words.items.length;
  }
  return -1;
};

// Hands it to a helper that grows it, two calls down, so the array is kept.
const pushBelow = (words: string[], word: string): void => pushOnto(words, word);

const growHanded = (word: string): i32 => {
  const all = process.argv;
  const words = keep(new Words(), word);
  pushBelow(all, word);
  return words.items.length;
};

const sameWords = (words: string[]): string[] => words;

const pushAnswered = (words: string[], word: string): void => pushOnto(sameWords(words), word);

const pushRenamed = (words: string[], word: string): void => {
  let other = words;
  if (word.length > 9) {
    other = [];
  }
  for (let k = 0; k < 900; k++) {
    other.push(word);
  }
};

// The helper grows it through a second name of its own, so it is kept too.
const growAnswered = (word: string): i32 => {
  const words = keep(new Words(), word);
  for (let k = 0; k < 4; k++) {
    pushAnswered(process.argv, word);
  }
  return words.items.length;
};

const growRenamed = (word: string): i32 => {
  const words = keep(new Words(), word);
  pushRenamed(process.argv, word);
  return words.items.length;
};

class Holder {
  held: string[];
  constructor(words: string[]) {
    this.held = words;
  }
}

class Counted {
  count: i32;
  constructor(words: string[]) {
    this.count = words.length;
  }
}

const pushHeld = (words: string[], word: string): i32 => {
  const holder = new Holder(words);
  for (let k = 0; k < 3000; k++) {
    holder.held.push(word);
  }
  return holder.held.length;
};

// The helper grows it through the field a constructor stored it in.
const growHeld = (word: string): i32 => {
  const words = keep(new Words(), word);
  pushHeld(process.argv, word);
  return words.items.length;
};

const giveTo = (words: string[], word: string, take: (words: string[]) => void): i32 => {
  const own = keep(new Words(), word);
  take(words);
  return own.items.length;
};

const pushCaptured = (words: string[], word: string): i32 => {
  const taken: string[][] = [];
  giveTo(words, word, (given) => {
    taken.push(given);
  });
  for (let k = 0; k < 3000; k++) {
    taken[0].push(word);
  }
  return taken.length;
};

// The helper grows it through an array an arrow captured and put it in.
const growCaptured = (word: string): i32 => {
  const words = keep(new Words(), word);
  pushCaptured(process.argv, word);
  return words.items.length;
};

const countNew = (words: string[], word: string): i32 => {
  const own = keep(new Words(), word);
  return new Counted(words).count + own.items.length;
};

// The constructor only reads it, so what this builds is released.
const lastCounted = (word: string): i32 => {
  const words = keep(new Words(), word);
  return countNew(process.argv, word) + words.items.length - process.argv.length;
};

// Stores into it through the local, so what it stores is kept.
const storeLast = (word: string): i32 => {
  const all = process.argv;
  const built = [1, 2, 3];
  all[all.length - 1] = `${word}${built.length}`;
  return built[0];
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
  console.log(`read ${lastRead("d")}`);
  console.log(`named ${lastNamed("d")}`);
  console.log(`handed ${lastHanded("d")}`);
  console.log(`element ${lastElement("d")}`);
  growHanded("f");
  show("handed", n);
  growAnswered("g");
  show("answered", n);
  growRenamed("h");
  show("renamed", n);
  growHeld("i");
  show("held", n);
  growCaptured("j");
  show("captured", n);
  console.log(`counted ${lastCounted("i")}`);
  storeLast("e");
  show("store", n);
  return 0;
};
