// A by-value `Result` with a pointer arm is two things: the arms, which a call
// copies, and the memory the pointer refers to, which it does not. Each function
// named after a shape allocates, sends the value through by-value results, and
// leaves it in `c` or in the answer, so its frame must keep the memory. `churn`
// overwrites what a wrong rewind would free, and `tests/run.js` runs the
// program under the address sanitizer too.
class Box {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
}

class Cell {
  v: string = "";
  b: Box = new Box("");
  r: Result<string, i32> = Err(0);
}

const churn = (): i32 => {
  let t = 0;
  for (let i = 0; i < 200; i++) {
    t += `overwrite the rewound arena ${i}`.length;
  }
  return t;
};

const okText = (s: string): Result<string, i32> => Ok(s);
const errText = (s: string): Result<i32, string> => Err(s);
const okBox = (b: Box): Result<Box, i32> => Ok(b);
const text = (n: i32): Result<string, i32> => (n < 0 ? Err(n) : Ok(`text ${n}`));
const same = (r: Result<string, i32>): Result<string, i32> => r;

const proved = (r: Result<string, i32>): Result<string, i32> => {
  if (r.ok) {
    return r;
  }
  return Err(r.error - 1);
};

const put = (r: Result<string, i32>, c: Cell): void => {
  if (r.ok) {
    c.v = r.value;
  }
};

const putError = (r: Result<i32, string>, c: Cell): void => {
  if (r.isErr()) {
    c.v = r.error;
  }
};

const putBox = (r: Result<Box, i32>, c: Cell): void => {
  if (r.ok) {
    c.b = r.value;
  }
};

const putWhole = (r: Result<string, i32>, c: Cell): void => {
  c.r = r;
};

// The pointer a by-value call was given comes back in its answer.
const direct = (n: i32, c: Cell): void => put(okText(`direct ${n}`), c);
const directError = (n: i32, c: Cell): void => putError(errText(`direct error ${n}`), c);
const boxed = (n: i32, c: Cell): void => putBox(okBox(new Box(`boxed ${n}`)), c);
const twice = (n: i32, c: Cell): void => put(same(proved(okText(`twice ${n}`))), c);
const whole = (n: i32, c: Cell): void => putWhole(proved(okText(`whole ${n}`)), c);

// The memory is the callee's own, and reaches this frame in the arms.
const answered = (n: i32, c: Cell): i32 => {
  const pad = `pad ${n}`;
  const r = text(n);
  put(r, c);
  return pad.length;
};

// The error that `orReturn()` hands on is this frame's memory.
const madeHere = (n: i32): Result<i32, string> => {
  const r: Result<i32, string> = Err(`made here ${n}`);
  return Ok(r.orReturn());
};

const passedOn = (n: i32): Result<boolean, string> => {
  const v = errText(`passed on ${n}`).orReturn();
  return Ok(v > 0);
};

// The `let` outlives the pass that set it.
const lastOf = (n: i32): i32 => {
  let last = "";
  for (let i = 0; i < n; i++) {
    const r = text(i);
    if (r.ok) {
      last = r.value;
    }
  }
  churn();
  console.log(last);
  return last.length;
};

export const main = (): i32 => {
  const c = new Cell();
  direct(1, c);
  churn();
  console.log(c.v);
  directError(2, c);
  churn();
  console.log(c.v);
  boxed(3, c);
  churn();
  console.log(c.b.s);
  twice(4, c);
  churn();
  console.log(c.v);
  whole(5, c);
  churn();
  const held = c.r;
  console.log(held.unwrapOr("lost"));
  answered(6, c);
  churn();
  console.log(c.v);
  const made = madeHere(7);
  churn();
  if (made.isErr()) {
    console.log(made.error);
  }
  const passed = passedOn(8);
  churn();
  if (passed.isErr()) {
    console.log(passed.error);
  }
  return lastOf(9) === 6 ? 0 : 1;
};
