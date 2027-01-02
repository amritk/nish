// A function that is passed a `Result` and lets go of the payload before it
// returns keeps none of it, however it used it meanwhile: as a field of an
// object it built and dropped, as an element of an array it built and dropped,
// beside an arrow function that does not capture it, or on the way round a
// recursion that only reads. Each read of a file in `main`'s loop then gives its
// memory back at the end of the pass, and the golden `.arena` says so (`pass`).
// `errorOf` and `objectOf` do the same for the error arm and for an object
// payload: each releases at its own return what `text` and `named` made.

import { wrappingAdd } from "nish:unsafe";

class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
}

class Named {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}

class Holder {
  named: Named;
  constructor(named: Named) {
    this.named = named;
  }
}

const built = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const q = new Req(r.value);
  return q.body.length;
};

const gathered = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const parts: string[] = [];
  parts.push(r.value);
  return parts.length;
};

const beside = (r: Result<string, i32>, xs: i32[]): i32 => {
  const ys = xs.map((x: i32): i32 => x % 7);
  return r.isOk() ? ys.length : 0;
};

const again = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  if (r.value.length > 2000000) {
    return again(r);
  }
  return r.value.length;
};

const text = (n: i32): Result<i32, string> => {
  if (n < 0) {
    return Ok(n);
  }
  return Err(`the error of pass ${n}`);
};

const builtError = (r: Result<i32, string>): i32 => {
  if (r.isOk()) {
    return 0;
  }
  const q = new Req(r.error);
  return q.body.length;
};

const named = (n: i32): Result<Named, i32> => {
  if (n < 0) {
    return Err(1);
  }
  return Ok(new Named(`the name of pass ${n}`));
};

const builtObject = (r: Result<Named, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const h = new Holder(r.value);
  return h.named.name.length;
};

const errorOf = (n: i32): i32 => builtError(text(n));

const objectOf = (n: i32): i32 => builtObject(named(n));

export const main = (): void => {
  const path = "build/mem_result_payload_release.txt";
  const xs: i32[] = [9, 8, 7];
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  let total = 0;
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, built(readFileSync(path)));
  }
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, gathered(readFileSync(path)));
  }
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, beside(readFileSync(path), xs));
  }
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, again(readFileSync(path)));
  }
  console.log(`${total}`);
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, errorOf(i));
  }
  for (let i = 0; i < 3; i++) {
    total = wrappingAdd(total, objectOf(i));
  }
  console.log(`${total}`);
};
