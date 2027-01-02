// A function that puts a payload into an array or object of its own, reads it
// back out and drops both keeps none of it: what comes out of a holder that
// nothing else can reach is the payload again, and goes through the same rule as
// the payload itself. Each read of a file in `main` then gives its memory back
// at the end of the pass, and the golden `.arena` says so (`pass`).
// `mem_result_payload_holder_kept` has the twins that must not.
//
// Each function also takes `k`, an object with a field that can hold a string.
// Without it the function could store the payload nowhere that outlives the
// call, which settles the answer before its body is read
// (`mem_result_payload_confined`), and this case would test nothing.

class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
}

class Kept {
  last: string;
  constructor() {
    this.last = "";
  }
}

interface Lit {
  body: string;
}

const pushAt = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  return a[0].length;
};

const pushConst = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  const s = a[0];
  return s.length;
};

const pushForOf = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  let n = 0;
  for (const s of a) {
    n += s.length;
  }
  return n;
};

const pushIndexOf = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  return a.indexOf("x");
};

const pushIncludes = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  return a.includes("x") ? 1 : 2;
};

const pushJoin = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  return a.join(",").length + a[0].length;
};

const joinOnly = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  return a.join(",").length;
};

const pushPop = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  const s = a.pop();
  return s.length;
};

const pushSlice = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a: string[] = [];
  a.push(r.value);
  const b = a.slice(0);
  return b[0].length;
};

const arrayLiteral = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a = [r.value];
  return a[0].length;
};

const elementStore = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const a = [""];
  a[0] = r.value;
  return a[0].length;
};

const objectLiteral = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const o: Lit = { body: r.value };
  return o.body.length;
};

const fieldStore = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  const o: Lit = { body: "" };
  o.body = r.value;
  return o.body.length;
};

const unnamedNew = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return k.last.length;
  }
  return new Req(r.value).body.length;
};

// The payload read before the loop is older than every pass, so a holder that is
// older too may keep it, and each pass still gives back its `pad`.
const olderPayload = (path: string): i32 => {
  const r = readFileSync(path);
  const keep = [""];
  let n = 0;
  if (r.isErr()) {
    return 0;
  }
  for (let i = 0; i < 3; i++) {
    const pad = `the pad of pass ${i}`;
    keep[0] = r.value;
    n += pad.length;
  }
  return n + keep[0].length;
};

export const main = (): void => {
  const path = "build/hx1.txt";
  const k = new Kept();
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  for (let i = 0; i < 3; i++) {
    console.log(`pushAt ${pushAt(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushConst ${pushConst(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushForOf ${pushForOf(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushIndexOf ${pushIndexOf(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushIncludes ${pushIncludes(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushJoin ${pushJoin(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`joinOnly ${joinOnly(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushPop ${pushPop(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`pushSlice ${pushSlice(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`arrayLiteral ${arrayLiteral(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`elementStore ${elementStore(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`objectLiteral ${objectLiteral(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`fieldStore ${fieldStore(readFileSync(path), k)}`);
  }
  for (let i = 0; i < 3; i++) {
    console.log(`unnamedNew ${unnamedNew(readFileSync(path), k)}`);
  }
  console.log(`olderPayload ${olderPayload(path)}`);
};
