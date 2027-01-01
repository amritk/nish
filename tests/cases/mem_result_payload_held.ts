// What a function may do with a payload and still not have let go of it. Each
// `h` function hands the payload to something that looks like the shapes of
// `mem_result_payload_release` (an object built from it, a method, an array, a
// `let` set in a loop, a recursion), and through it the payload reaches the
// caller's object or the result. Its caller must keep the memory the file was
// read into. `churn` overwrites what a wrong rewind would free, and
// `tests/run.js` runs the program under the address sanitizer too.

class Kept {
  last: string;
  constructor() {
    this.last = "";
  }
}

// Stores its argument in itself and nowhere else.
class Say {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
  give(): string {
    return this.body;
  }
  save(k: Kept): void {
    k.last = this.body;
  }
}

// Also stores its argument in the caller's object.
class Leak {
  size: i32;
  constructor(body: string, k: Kept) {
    this.size = body.length;
    k.last = body;
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const pick = (r: Result<string, i32>): string => (r.isOk() ? r.value : "");

const hField = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const q = new Say(r.value);
  return q.body;
};

const hGive = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const q = new Say(r.value);
  return q.give();
};

const hSave = (r: Result<string, i32>, k: Kept): void => {
  if (r.isOk()) {
    const q = new Say(r.value);
    q.save(k);
  }
};

const hLeak = (r: Result<string, i32>, k: Kept): string => {
  if (r.isOk()) {
    const q = new Leak(r.value, k);
    return `${q.size}`;
  }
  return "";
};

const hArray = (r: Result<string, i32>, k: Kept): void => {
  const parts: string[] = [];
  if (r.isOk()) {
    parts.push(r.value);
  }
  for (const part of parts) {
    k.last = part;
  }
};

const hLoop = (r: Result<string, i32>): string => {
  let last = "";
  for (let i = 0; i < 2; i++) {
    let text = "";
    if (r.isOk()) {
      text = r.value;
    }
    last = text;
  }
  return last;
};

const hMaybe = (r: Result<string, i32>): string => {
  let text: string | null = null;
  if (r.isOk()) {
    text = r.value;
  }
  return text === null ? "" : text;
};

// The one that returns the payload after calling itself.
const hAgain = (r: Result<string, i32>, n: i32): string => {
  let text = "";
  if (n > 0) {
    text = hAgain(r, n - 1);
  } else {
    text = pick(r);
  }
  return text;
};

// Hands each parameter to itself as the other one.
const hSwap = (a: Result<string, i32>, b: Result<string, i32>, n: i32, k: Kept): void => {
  if (n > 0) {
    hSwap(b, a, n - 1, k);
  } else {
    k.last = pick(a);
  }
};

// Each of these reads the file and passes the `Result` on, so each is a place
// where the arena would be rewound if the function it calls kept nothing.
const field = (path: string): string => {
  const text = hField(readFileSync(path));
  return path.length === 0 ? "" : text;
};

const give = (path: string): string => {
  const text = hGive(readFileSync(path));
  return path.length === 0 ? "" : text;
};

const save = (path: string, k: Kept): void => hSave(readFileSync(path), k);

const leak = (path: string, k: Kept): string => {
  const size = hLeak(readFileSync(path), k);
  return path.length === 0 ? "" : size;
};

const array = (path: string, k: Kept): void => hArray(readFileSync(path), k);

const loop = (path: string): string => {
  const text = hLoop(readFileSync(path));
  return path.length === 0 ? "" : text;
};

const maybe = (path: string): string => {
  const text = hMaybe(readFileSync(path));
  return path.length === 0 ? "" : text;
};

const again = (path: string): string => {
  const text = hAgain(readFileSync(path), 2);
  return path.length === 0 ? "" : text;
};

const swap = (path: string, k: Kept): void => hSwap(Ok("unused"), readFileSync(path), 1, k);

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label}: ${text}`);
};

export const main = (): void => {
  const path = "build/mem_result_payload_held.txt";
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  const k = new Kept();
  show("field", field(path));
  show("give", give(path));
  k.last = "";
  save(path, k);
  show("save", k.last);
  k.last = "";
  const size = leak(path, k);
  show("leak", k.last);
  show("size", size);
  k.last = "";
  array(path, k);
  show("array", k.last);
  show("loop", loop(path));
  show("maybe", maybe(path));
  show("again", again(path));
  k.last = "";
  swap(path, k);
  show("swap", k.last);
};
