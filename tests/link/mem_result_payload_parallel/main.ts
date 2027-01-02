// The payload of a `Result` inside a `parallelMap` callback. Each worker has an
// arena of its own: a handler whose holder dies with the call gives the payload
// back per pass there too, one that answers the payload does not, and a payload
// older than the pass is kept without holding the scratch text.
import { parallelMap } from "nish/threads";

interface Req {
  body: string;
}

const churn = (n: i32): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${n} ${i}`);
  }
  return junk.length;
};

const pushed = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const a: string[] = [];
  a.push(r.value);
  return a[0].length;
};

const made = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const q: Req = { body: r.value };
  return q.body.length;
};

const body = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const q: Req = { body: r.value };
  return q.body;
};

const first = (r: Result<string, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const a = [r.value];
  return a[0];
};

const load = (n: i32): Result<string, i32> => (n >= 0 ? Ok(`the payload of item ${n}`) : Err(n));

const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1);

const work = (n: i32): i32 => {
  const names = [`name of item ${n}`];
  let total = 0;
  let last = "";
  let element = "";
  let found = "";
  for (let i = 0; i < 4; i++) {
    total += pushed(load(n));
    total += made(load(n));
    last = body(load(n));
    element = first(load(n));
    const scratch = `scratch ${n} ${i}`;
    total += scratch.length;
    const r = find(names, 0);
    if (r.isOk()) {
      found = r.value;
    }
  }
  total += churn(n);
  const whole = last === `the payload of item ${n}` && element === last;
  return whole && found === `name of item ${n}` ? total : -1;
};

export const main = (): void => {
  const items: i32[] = [];
  for (let i = 0; i < 200; i++) {
    items.push(i);
  }
  const totals = parallelMap(items, (n: i32): i32 => work(n));
  let wrong = 0;
  let sum = 0;
  for (const t of totals) {
    sum += t;
    wrong += t < 0 ? 1 : 0;
  }
  console.log(`${sum} ${wrong}`);
};
