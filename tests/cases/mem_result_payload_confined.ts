// A function that can reach no memory with room for a pointer, and that answers
// a number, keeps nothing it allocated or was handed: its parameters are numbers,
// strings, objects of numbers, or a `Result` of those, so there is nowhere to put
// it. Whatever its body does, its own memory goes back when it returns, and a
// caller's payload can go back after the call. Each `readFileSync` below is a
// `function` or a `pass` in the golden `.arena`, never `kept`.
// `mem_result_payload_confined_kept` has the twins that must keep it.

class Job {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
  size(): i32 {
    return this.text.length;
  }
}

class Point {
  x: i32 = 1;
}

// A payload stored in an object whose method is then called.
const handle = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const j = new Job(r.value);
  return j.size();
};

// The read and the call in one function, which has a scope of its own.
const step = (): i32 => handle(readFileSync("package.json"));

// The same behind two more calls.
const inner = (): i32 => step() + 1;
const batch = (): i32 => inner() + 1;

// The path comes from the caller: a string has no slot either.
const pass = (path: string): i32 => handle(readFileSync(path));

// An object of numbers has no slot a pointer fits in.
const passPoint = (p: Point): i32 => handle(readFileSync("package.json")) + p.x;

// The error arm of a `Result` is asked the same question as the value arm.
const failed = (r: Result<i32, string>): i32 => {
  if (r.isOk()) {
    return r.value;
  }
  const j = new Job(r.error);
  return j.size();
};
const check = (n: i32): Result<i32, string> => (n > 0 ? Ok(n) : Err(`no ${n}`));
const passFailed = (n: i32): i32 => failed(check(n));

// An element read out of an array of this function's own and kept in a local.
const lastOf = (n: i32): i32 => {
  const names = [`alpha ${n}`, "beta"];
  let last = "";
  for (let i = 0; i < names.length; i++) {
    last = names[i];
  }
  return last.length;
};

// The same through a function that returns the element.
const pick = (names: string[], i: i32): string => (i >= 0 && i < names.length ? names[i] : "");
const pickedOf = (n: i32): i32 => {
  const names = [`alpha ${n}`, "beta"];
  let last = "";
  for (let i = 0; i < 2; i++) {
    last = pick(names, i);
  }
  return last.length;
};

export const main = (): i32 => {
  const point = new Point();
  const size = handle(readFileSync("package.json"));
  let right = 0;
  for (let i = 0; i < 3; i++) {
    right += handle(readFileSync("package.json")) === size ? 1 : 0;
    right += step() === size ? 1 : 0;
    right += batch() === size + 2 ? 1 : 0;
    right += pass("package.json") === size ? 1 : 0;
    right += passPoint(point) === size + 1 ? 1 : 0;
    right += passFailed(-i) === (i > 0 ? 5 : 4) ? 1 : 0;
    right += lastOf(i);
    right += pickedOf(i);
  }
  console.log(`${right}`);
  return 0;
};
