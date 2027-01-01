// A payload put in a holder by a loop pass must last as long as what reads it.
// `firstBody` and `firstPart` return from inside the pass what they read out of a
// holder the pass made; `acrossPasses`, `acrossField` and `acrossPush` write
// one pass's payload into a holder made before the loop and read it after a later
// pass. `deep` hands its own result to the caller's object on the way
// back up a recursion, so the payload it returns must count as kept there.
// `churn` overwrites what a wrong rewind would free, and `tests/run.js` runs
// the program under the address sanitizer too.

class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
}

interface Lit {
  body: string;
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

const firstBody = (path: string): string => {
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      const q = new Req(r.value);
      return q.body;
    }
  }
  return "";
};

const firstPart = (path: string): string => {
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      const a = [r.value];
      return a[0];
    }
  }
  return "";
};

const acrossPasses = (path: string): i32 => {
  const a = [""];
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk() && i === 0) {
      a[0] = r.value;
    }
    const pad = `the pad that overwrites pass ${i}`;
    n = pad.length;
    if (i === 2) {
      n += a[0].indexOf("payload");
    }
  }
  return n;
};

const acrossField = (path: string): i32 => {
  const o: Lit = { body: "" };
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk() && i === 0) {
      o.body = r.value;
    }
    const pad = `the pad that overwrites pass ${i}`;
    n = pad.length;
    if (i === 2) {
      n += o.body.indexOf("payload");
    }
  }
  return n;
};

const acrossPush = (path: string): i32 => {
  const a: string[] = [];
  let n = 0;
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      a.push(r.value);
    }
    const pad = `the pad that overwrites pass ${i}`;
    n = pad.length;
    if (i === 2) {
      n += a[0].indexOf("payload");
    }
  }
  return n;
};

const deep = (r: Result<string, i32>, k: Kept, d: i32): string => {
  if (d > 0) {
    k.last = deep(r, k, d - 1);
    return "z";
  }
  return r.isOk() ? r.value : "";
};

const byDeep = (path: string, k: Kept): i32 => deep(readFileSync(path), k, 1).length;

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label} ${text}`);
};

export const main = (): void => {
  const path = "build/mem_result_payload_outlives.txt";
  const k = new Kept();
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  show("firstBody", firstBody(path));
  show("firstPart", firstPart(path));
  console.log(acrossPasses(path));
  console.log(acrossField(path));
  console.log(acrossPush(path));
  console.log(byDeep(path, k));
  show("deep", k.last);
};
