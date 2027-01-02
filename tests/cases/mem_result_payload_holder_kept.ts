// The unsafe twins of `mem_result_payload_holder`: the payload goes into an array
// or object the function made, and what it reads back out is returned, stored in
// the caller's object or pushed onto the caller's array. Each caller must keep
// the memory the file was read into. `churn` overwrites what a wrong rewind would
// free, and `tests/run.js` runs the program under the address sanitizer too.
// `captured`, `selfStored`, `selfField` and `listed` return only a number, yet
// stay kept: an arrow reads the holder, its constructor stores `this`, and the
// payload is itself an array. The golden `.arena` says so (`kept`).

class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
}

interface Lit {
  body: string;
}

class Self {
  body: string;
  me: Self | null;
  constructor(body: string) {
    this.body = body;
    this.me = null;
    this.me = this;
  }
}

interface Listing {
  parts: string[];
}

class Kept {
  last: string;
  constructor() {
    this.last = "";
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const pushReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a: string[] = [];
  a.push(r.value);
  return a[0];
};

const pushSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  k.last = a[0];
  return 1;
};

const pushHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  into.push(a[0]);
  return 1;
};

const literalReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a = [r.value];
  return a[0];
};

const literalSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a = [r.value];
  k.last = a[0];
  return 1;
};

const literalHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a = [r.value];
  into.push(a[0]);
  return 1;
};

const storeReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a = [""];
  a[0] = r.value;
  return a[0];
};

const storeSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a = [""];
  a[0] = r.value;
  k.last = a[0];
  return 1;
};

const storeHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a = [""];
  a[0] = r.value;
  into.push(a[0]);
  return 1;
};

const objectReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const o: Lit = { body: r.value };
  return o.body;
};

const objectSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const o: Lit = { body: r.value };
  k.last = o.body;
  return 1;
};

const objectHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const o: Lit = { body: r.value };
  into.push(o.body);
  return 1;
};

const fieldReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const o: Lit = { body: "" };
  o.body = r.value;
  return o.body;
};

const fieldSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const o: Lit = { body: "" };
  o.body = r.value;
  k.last = o.body;
  return 1;
};

const fieldHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const o: Lit = { body: "" };
  o.body = r.value;
  into.push(o.body);
  return 1;
};

const newReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  return new Req(r.value).body;
};

const newSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  k.last = new Req(r.value).body;
  return 1;
};

const newHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  into.push(new Req(r.value).body);
  return 1;
};

const constReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a: string[] = [];
  a.push(r.value);
  const s = a[0];
  return s;
};

const forOfSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  for (const s of a) {
    k.last = s;
  }
  return 1;
};

const popReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a: string[] = [];
  a.push(r.value);
  const s = a.pop();
  return s;
};

const popHand = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  into.push(a.pop());
  return 1;
};

const sliceReturn = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a: string[] = [];
  a.push(r.value);
  const b = a.slice(0);
  return b[0];
};

const sliceSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  k.last = a.slice(0)[0];
  return 1;
};

const wholeReturn = (r: Result<string, i32>): string[] => {
  if (r.isErr()) {
    return [];
  }
  const a: string[] = [];
  a.push(r.value);
  return a;
};

// `to` is the caller's object under another name, so a store into it is not one
// into an object this function made.
const renamedSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const to = k;
  to.last = r.value;
  return 1;
};

const aliasSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  const b = a;
  k.last = b[0];
  return 1;
};

const byPushReturn = (path: string): string => pushReturn(readFileSync(path));

const byPushSave = (path: string, k: Kept): i32 => pushSave(readFileSync(path), k);

const byPushHand = (path: string, into: string[]): i32 => pushHand(readFileSync(path), into);

const byLiteralReturn = (path: string): string => literalReturn(readFileSync(path));

const byLiteralSave = (path: string, k: Kept): i32 => literalSave(readFileSync(path), k);

const byLiteralHand = (path: string, into: string[]): i32 => literalHand(readFileSync(path), into);

const byStoreReturn = (path: string): string => storeReturn(readFileSync(path));

const byStoreSave = (path: string, k: Kept): i32 => storeSave(readFileSync(path), k);

const byStoreHand = (path: string, into: string[]): i32 => storeHand(readFileSync(path), into);

const byObjectReturn = (path: string): string => objectReturn(readFileSync(path));

const byObjectSave = (path: string, k: Kept): i32 => objectSave(readFileSync(path), k);

const byObjectHand = (path: string, into: string[]): i32 => objectHand(readFileSync(path), into);

const byFieldReturn = (path: string): string => fieldReturn(readFileSync(path));

const byFieldSave = (path: string, k: Kept): i32 => fieldSave(readFileSync(path), k);

const byFieldHand = (path: string, into: string[]): i32 => fieldHand(readFileSync(path), into);

const byNewReturn = (path: string): string => newReturn(readFileSync(path));

const byNewSave = (path: string, k: Kept): i32 => newSave(readFileSync(path), k);

const byNewHand = (path: string, into: string[]): i32 => newHand(readFileSync(path), into);

const byConstReturn = (path: string): string => constReturn(readFileSync(path));

const byForOfSave = (path: string, k: Kept): i32 => forOfSave(readFileSync(path), k);

const byPopReturn = (path: string): string => popReturn(readFileSync(path));

const byPopHand = (path: string, into: string[]): i32 => popHand(readFileSync(path), into);

const bySliceReturn = (path: string): string => sliceReturn(readFileSync(path));

const bySliceSave = (path: string, k: Kept): i32 => sliceSave(readFileSync(path), k);

const byWholeReturn = (path: string): string[] => wholeReturn(readFileSync(path));

const byAliasSave = (path: string, k: Kept): i32 => aliasSave(readFileSync(path), k);
const byRenamedSave = (path: string, k: Kept): i32 => renamedSave(readFileSync(path), k);

const popSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  k.last = a.pop();
  return 1;
};

const byPopSave = (path: string, k: Kept): i32 => popSave(readFileSync(path), k);

const stash = (a: string[], k: Kept): string[] => {
  k.last = a[0];
  return a;
};

const passedSave = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  return stash(a, k).length;
};

const byPassedSave = (path: string, k: Kept): i32 => passedSave(readFileSync(path), k);

const wrapped = (r: Result<string, i32>): string[] => {
  const out = [""];
  if (r.isOk()) {
    out[0] = r.value;
  }
  return out;
};

const byWrapped = (path: string, k: Kept): i32 => {
  k.last = wrapped(readFileSync(path))[0];
  return 1;
};

const captured = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  const size = (): i32 => a[0].length;
  return size();
};

const byCaptured = (path: string, k: Kept): i32 => captured(readFileSync(path), k);

const selfStored = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  return new Self(r.value).me === null ? 1 : 2;
};

const bySelfStored = (path: string, k: Kept): i32 => selfStored(readFileSync(path), k);

const selfField = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const q = new Self("");
  q.body = r.value;
  return q.body.length;
};

const bySelfField = (path: string, k: Kept): i32 => selfField(readFileSync(path), k);

const listed = (r: Result<string[], i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const o: Listing = { parts: r.value };
  return o.parts.length;
};

const byListed = (path: string, into: string[]): i32 => listed(readdirSync(path)) + into.length;

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label} ${text}`);
};

export const main = (): void => {
  const path = "build/mem_result_payload_holder_kept.txt";
  const k = new Kept();
  const into: string[] = [];
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  show("pushReturn", byPushReturn(path));
  byPushSave(path, k);
  show("pushSave", k.last);
  byPushHand(path, into);
  show("pushHand", into[into.length - 1]);
  show("literalReturn", byLiteralReturn(path));
  byLiteralSave(path, k);
  show("literalSave", k.last);
  byLiteralHand(path, into);
  show("literalHand", into[into.length - 1]);
  show("storeReturn", byStoreReturn(path));
  byStoreSave(path, k);
  show("storeSave", k.last);
  byStoreHand(path, into);
  show("storeHand", into[into.length - 1]);
  show("objectReturn", byObjectReturn(path));
  byObjectSave(path, k);
  show("objectSave", k.last);
  byObjectHand(path, into);
  show("objectHand", into[into.length - 1]);
  show("fieldReturn", byFieldReturn(path));
  byFieldSave(path, k);
  show("fieldSave", k.last);
  byFieldHand(path, into);
  show("fieldHand", into[into.length - 1]);
  show("newReturn", byNewReturn(path));
  byNewSave(path, k);
  show("newSave", k.last);
  byNewHand(path, into);
  show("newHand", into[into.length - 1]);
  show("constReturn", byConstReturn(path));
  byForOfSave(path, k);
  show("forOfSave", k.last);
  show("popReturn", byPopReturn(path));
  byPopHand(path, into);
  show("popHand", into[into.length - 1]);
  show("sliceReturn", bySliceReturn(path));
  bySliceSave(path, k);
  show("sliceSave", k.last);
  const whole = byWholeReturn(path);
  show("wholeReturn", whole[0]);
  byAliasSave(path, k);
  show("aliasSave", k.last);
  byRenamedSave(path, k);
  show("renamedSave", k.last);
  byPopSave(path, k);
  show("popSave", k.last);
  byPassedSave(path, k);
  show("passedSave", k.last);
  byWrapped(path, k);
  show("wrapped", k.last);
  console.log(`captured ${byCaptured(path, k)}`);
  console.log(`selfStored ${bySelfStored(path, k)}`);
  console.log(`selfField ${bySelfField(path, k)}`);
  mkdirSync("build/mem_result_payload_holder_kept_list").isOk();
  console.log(`listed ${byListed("build/mem_result_payload_holder_kept_list", [])}`);
};
