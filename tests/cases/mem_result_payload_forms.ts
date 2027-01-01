// The other ways a function that is passed a `Result` can keep its payload past
// the call (#2895, whose four readers have a case each:
// `mem_result_payload_value`, `_unwrap_or`, `_expect`, `_or_return`). In each
// the caller allocates, drops what it allocated and holds on to the payload, so
// none of them may rewind the arena over it:
//
// - `storeValue` stores the payload in an older object, `pushValue` in an
//   older array, `storeError` the error arm's payload.
// - `firstName` hands back one element of an array payload, `lastName` the
//   last of a `for...of` over it, `keepName` stores one.
// - `throughTwo` hands it on through a second function.
// - `boxed` hands it back inside an object, which the caller reads it out of.
// - `viaValue` passes it through a function value, whose body is not known.

class Box {
  s: string;

  constructor(s: string) {
    this.s = s;
  }
}

const storeValue = (box: Box, r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 1;
  }
  box.s = r.value;
  return 0;
};

const stored = (box: Box, path: string): i32 => storeValue(box, readFileSync(path));

const pushValue = (out: string[], r: Result<string, i32>): i32 => {
  out.push(r.unwrapOr(""));
  return out.length;
};

const pushed = (out: string[], path: string): i32 => pushValue(out, readFileSync(path));

const describe = (path: string): Result<i32, string> => {
  if (readFileSync(path).isErr()) {
    return Err(`no file at ${path}`);
  }
  return Ok(1);
};

const storeError = (box: Box, r: Result<i32, string>): i32 => {
  if (r.isOk()) {
    return 1;
  }
  box.s = r.error;
  return 0;
};

const erred = (box: Box, path: string): i32 => storeError(box, describe(path));

const firstName = (r: Result<string[], i32>): string => {
  if (r.isErr() || r.value.length === 0) {
    return "";
  }
  return r.value[0];
};

const first = (dir: string): string => {
  const name = firstName(readdirSync(dir));
  return dir.length === 0 ? "" : name;
};

const lastName = (r: Result<string[], i32>): string => {
  let last = "";
  if (r.isErr()) {
    return last;
  }
  for (const name of r.value) {
    last = name;
  }
  return last;
};

const last = (dir: string): string => {
  const name = lastName(readdirSync(dir));
  return dir.length === 0 ? "" : name;
};

const keepName = (box: Box, r: Result<string[], i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  for (const name of r.value) {
    box.s = name;
  }
  return r.value.length;
};

const named = (box: Box, dir: string): i32 => keepName(box, readdirSync(dir));

const inner = (r: Result<string, i32>): string => r.unwrapOr("");

const outer = (r: Result<string, i32>): string => inner(r);

const throughTwo = (path: string): string => {
  const text = outer(readFileSync(path));
  return path.length === 0 ? "" : text;
};

const boxOf = (r: Result<string, i32>): Box => new Box(r.unwrapOr(""));

const boxed = (path: string): string => {
  const box = boxOf(readFileSync(path));
  return path.length === 0 ? "" : box.s;
};

const viaValue = (box: Box, path: string, f: (b: Box, r: Result<string, i32>) => i32): i32 =>
  f(box, readFileSync(path));

// Reuse the arena above wherever the payload lives.
const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

export const main = (): void => {
  const dir = "build/mem_result_payload_forms";
  const path = `${dir}/only_entry`;
  mkdirSync("build").isOk();
  mkdirSync(dir).isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  const box = new Box("");
  const box2 = new Box("");
  const box3 = new Box("");
  const box4 = new Box("");
  const list: string[] = [];
  stored(box, path);
  churn();
  console.log(`stored ${box.s}`);
  pushed(list, path);
  churn();
  console.log(`pushed ${list[0]}`);
  erred(box2, "build/no_such_file");
  churn();
  console.log(`erred ${box2.s}`);
  const a = first(dir);
  churn();
  console.log(`first ${a}`);
  const b = last(dir);
  churn();
  console.log(`last ${b}`);
  named(box3, dir);
  churn();
  console.log(`named ${box3.s}`);
  const c = throughTwo(path);
  churn();
  console.log(`throughTwo ${c}`);
  const d = boxed(path);
  churn();
  console.log(`boxed ${d}`);
  viaValue(box4, path, storeValue);
  churn();
  console.log(`viaValue ${box4.s}`);
};
