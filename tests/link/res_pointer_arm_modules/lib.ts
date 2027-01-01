// Every `Result` here has one pointer arm, so each call from `main.ts` crosses
// a module boundary as `{ i1, i8*, i64 }` or `{ i1, i64, i8* }`.

export class Box {
  name: string;
  n: i32;
  constructor(name: string, n: i32) {
    this.name = name;
    this.n = n;
  }
}

export class Oops {
  why: string;
  constructor(why: string) {
    this.why = why;
  }
}

/** Where a payload handed to this module is kept after the call returns. */
export class Shelf {
  why: string = "none";
  box: Box = new Box("empty", 0);
  last: Result<string, i32> = Err(0);
}

export const label = (n: i32): string => `item-${n}-${n * 7}`;

export const named = (n: i32): Result<string, i32> => {
  if (n < 0) {
    return Err(n);
  }
  return Ok(label(n));
};

export const boxed = (n: i32): Result<Box, i32> => {
  if (n < 0) {
    return Err(n);
  }
  return Ok(new Box(label(n), n));
};

export const thirds = (n: i32): Result<i32, Oops> => {
  if (n % 3 === 0) {
    return Err(new Oops(label(n)));
  }
  return Ok(n);
};

// The parameter goes back out, so what its `value` refers to has to as well.
export const pass = (r: Result<string, i32>): Result<string, i32> => {
  if (r.ok) {
    return r;
  }
  return Err(r.error - 1);
};

export const keep = (r: Result<string, i32>, shelf: Shelf): void => {
  shelf.last = r;
};

export const keepBox = (r: Result<Box, i32>, shelf: Shelf): void => {
  if (r.ok) {
    shelf.box = r.value;
  }
};

export const keepWhy = (r: Result<i32, Oops>, shelf: Shelf): void => {
  if (!r.ok) {
    shelf.why = r.error.why;
  }
};

export const size = (r: Result<Box, i32>): i32 => {
  if (r.ok) {
    return r.value.name.length + r.value.n;
  }
  return r.error;
};

export const nameOf = (n: i32): Result<string, i32> => {
  const box = boxed(n).orReturn();
  return pass(Ok(box.name));
};
