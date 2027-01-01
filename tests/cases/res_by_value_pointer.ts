// A `Result` with one arm that refers to memory and one scalar is returned,
// and taken, as its arms: `{ i1, i8*, i64 }` or `{ i1, i64, i8* }`. The pointer
// stays a pointer in its slot, so nothing is cast to an integer and back.
// `handedOn` returns its parameter from inside `if (r.ok)`, where `r` has the
// type of a proved `Result`; it is the same object, and no arena struct is
// built for it. `tests/run.js` runs this under the address sanitizer too.
class Point {
  x: i32;
  constructor(x: i32) {
    this.x = x;
  }
}

const label = (n: i32): Result<string, i32> => (n < 0 ? Err(n) : Ok(`item ${n}`));

const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err(`${n} is odd`);
  }
  return Ok(n >> 1);
};

const point = (n: i32): Result<Point, boolean> => (n < 0 ? Err(true) : Ok(new Point(n)));

const pair = (n: i32): Result<i32[], f64> => (n < 0 ? Err(toF64(n)) : Ok([n, n + 1]));

const handedOn = (r: Result<i32, string>): Result<i32, string> => {
  if (r.ok) {
    return r;
  }
  return Err(r.error);
};

const quarter = (n: i32): Result<i32, string> => {
  const h = half(n).orReturn();
  return half(h);
};

// `orReturn` hands on an error that may be this frame's own memory, so a frame
// that returns a pointer arm does not rewind the arena, although it built no
// `Result` object and `pad` is its own.
const padded = (n: i32, why: string): Result<i32, string> => {
  const r: Result<i32, string> = n > 3 ? Ok(n) : Err(why);
  const pad = `pad ${n}`;
  const v = r.orReturn();
  return Ok(v + pad.length);
};

// The same for a pass of a loop: the `return` inside it hands a pointer out.
const filled = (n: i32, why: string): Result<i32, string> => {
  let total = 0;
  for (let i = 0; i < n; i++) {
    const pad = `pad ${i}`;
    total += pad.length;
    if (total > 20) {
      return Err(why);
    }
  }
  return Ok(total);
};

const show = (r: Result<i32, string>): void => {
  console.log(r.isOk() ? `ok ${r.value}` : `err ${r.error}`);
};

export const main = (): i32 => {
  console.log(label(7).unwrapOr("none"));
  const l = label(-3);
  if (l.isErr()) {
    console.log(l.error);
  }
  show(handedOn(half(10)));
  show(handedOn(half(11)));
  show(quarter(12));
  show(quarter(14));
  show(padded(1, "too few"));
  show(padded(10, "too few"));
  show(filled(9, "full"));
  show(filled(3, "full"));
  const p = point(4);
  const q = point(-4);
  if (p.isOk() && q.isErr()) {
    console.log(p.value.x);
    console.log(q.error);
  }
  const a = pair(8);
  if (a.isOk()) {
    console.log(a.value[1]);
  }
  const b = pair(-8);
  if (b.isErr()) {
    console.log(b.error);
  }
  return 0;
};
