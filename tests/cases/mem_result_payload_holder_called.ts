// `filter`, `sort`, `find` and `forEach` over an array that holds the payload hand
// each element to an arrow or to a new array, so the payload leaves the holder that
// way too. Every function here stores what comes out in the caller's object, and
// its caller must keep the file's memory. `churn` overwrites what a wrong rewind
// would free, and `tests/run.js` runs the program under the address sanitizer too.
class Kept {
  last: string = "";
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const filtered = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  k.last = a.filter((s: string): boolean => s.length > 0)[0];
  return 1;
};

const sorted = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  k.last = a.sort((x: string, y: string): i32 => x.length - y.length)[0];
  return 1;
};

const sortedNamed = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  const b = a.sort((x: string, y: string): i32 => x.length - y.length);
  k.last = b[0];
  return 1;
};

const found = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  const x = a.find((s: string): boolean => s.length > 0);
  if (x !== undefined) {
    k.last = x;
  }
  return 1;
};

const each = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  a.forEach((s: string): void => {
    k.last = s;
  });
  return 1;
};

const byFiltered = (path: string, k: Kept): i32 => filtered(readFileSync(path), k);

const bySorted = (path: string, k: Kept): i32 => sorted(readFileSync(path), k);

const bySortedNamed = (path: string, k: Kept): i32 => sortedNamed(readFileSync(path), k);

const byFound = (path: string, k: Kept): i32 => found(readFileSync(path), k);

const byEach = (path: string, k: Kept): i32 => each(readFileSync(path), k);

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label} ${text}`);
};

export const main = (): void => {
  const path = "build/mem_result_payload_holder_called.txt";
  const k = new Kept();
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  byFiltered(path, k);
  show("filtered", k.last);
  bySorted(path, k);
  show("sorted", k.last);
  bySortedNamed(path, k);
  show("sortedNamed", k.last);
  byFound(path, k);
  show("found", k.last);
  byEach(path, k);
  show("each", k.last);
};
