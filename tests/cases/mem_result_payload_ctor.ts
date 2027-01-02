// A constructor that puts the payload of a `Result` in a field and then lets it
// out of the new object: it reads the field back, calls a method that does,
// hands `this` to a function, or stores the parameter from an arrow. The caller
// must not release the file it read. `churn` overwrites what a wrong rewind
// would free, and `tests/run.js` runs the program under the address sanitizer
// too.

class Kept {
  last: string = "";
}

class ReadsBack {
  text: string;
  constructor(text: string, k: Kept) {
    this.text = text;
    k.last = this.text;
  }
}

class CallsMethod {
  text: string;
  constructor(text: string, k: Kept) {
    this.text = text;
    this.stash(k);
  }
  stash(k: Kept): void {
    k.last = this.text;
  }
}

class HandsThis {
  text: string;
  constructor(text: string, k: Kept) {
    this.text = text;
    stash(this, k);
  }
}

class FromArrow {
  text: string;
  constructor(text: string, k: Kept) {
    this.text = text;
    [1, 2].forEach((x) => {
      k.last = text;
    });
  }
}

const stash = (own: HandsThis, k: Kept): void => {
  k.last = own.text;
};

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const readsBack = (r: Result<string, i32>, k: Kept): i32 =>
  r.isErr() ? 0 : new ReadsBack(r.value, k).text.length;

const callsMethod = (r: Result<string, i32>, k: Kept): i32 =>
  r.isErr() ? 0 : new CallsMethod(r.value, k).text.length;

const handsThis = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const own = new HandsThis(r.value, k);
  return own.text.length;
};

const fromArrow = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const own = new FromArrow(r.value, k);
  return own.text.length;
};

const viaReadsBack = (path: string, k: Kept): i32 => readsBack(readFileSync(path), k);
const viaCallsMethod = (path: string, k: Kept): i32 => callsMethod(readFileSync(path), k);
const viaHandsThis = (path: string, k: Kept): i32 => handsThis(readFileSync(path), k);
const viaFromArrow = (path: string, k: Kept): i32 => fromArrow(readFileSync(path), k);

export const main = (): i32 => {
  const path = "build/mem_result_payload_ctor.txt";
  mkdirSync("build").isOk();
  writeFileSync(path, "the payload of the file").isOk();
  const a = new Kept();
  const b = new Kept();
  const c = new Kept();
  const d = new Kept();
  let total = viaReadsBack(path, a) + viaCallsMethod(path, b);
  total += viaHandsThis(path, c) + viaFromArrow(path, d);
  console.log(`${churn()} ${total}`);
  console.log(a.last);
  console.log(b.last);
  console.log(c.last);
  console.log(d.last);
  return 0;
};
