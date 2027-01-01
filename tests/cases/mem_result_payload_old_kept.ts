// The unsafe twins of `mem_result_payload_old`: somewhere along each call the
// payload is made in the pass, by the callee, by one it forwards to, by a
// recursion, or by the pass itself and handed in as an argument, and a local
// declared outside the loop keeps it. The pass must not release it. `churn`
// overwrites what a wrong rewind would free, and `tests/run.js` runs the
// program under the address sanitizer too.

class Book {
  names: string[];
  constructor(names: string[]) {
    this.names = names;
  }
  at(i: i32): Result<string, i32> {
    return i >= 0 && i < this.names.length ? Ok(this.names[i]) : Err(1);
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1);

const fresh = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(`${names[i]}!`) : Err(1);

const echo = (names: string[], key: string): Result<string, i32> =>
  names.length > 0 ? Ok(key) : Err(1);

const forwardFresh = (names: string[], i: i32): Result<string, i32> => fresh(names, i);

const unpackFresh = (names: string[], i: i32): Result<string, i32> => {
  const r = fresh(names, i);
  return r.isOk() ? Ok(r.value) : Err(2);
};

const passFresh = (names: string[], i: i32): Result<string, i32> => {
  const name = fresh(names, i).orReturn();
  return Ok(name);
};

const ping = (names: string[], i: i32, d: i32): Result<string, i32> =>
  d > 0 ? pong(names, i, d - 1) : fresh(names, i);

const pong = (names: string[], i: i32, d: i32): Result<string, i32> => {
  const r = ping(names, i, d);
  return r.isOk() ? Ok(r.value) : Err(4);
};

const nested = (names: string[], i: i32, d: i32): Result<string, i32> =>
  d > 0 ? nested([`made at depth ${d}`], 0, d - 1) : find(names, i);

const put = (names: string[], i: i32): Result<string, i32> => {
  if (names.length === 0) {
    return Err(1);
  }
  names[0] = `put by pass ${i}`;
  return Ok(names[0]);
};

const made = (i: i32): Result<string, i32> => {
  const own = [`own text of pass ${i}`];
  return own.length > 0 ? Ok(own[0]) : Err(1);
};

const complaint = (names: string[], i: i32): Result<i32, string> =>
  i < 0 || names.length === 0 ? Ok(1) : Err(`bad name ${i}`);

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label} ${text}`);
};

export const main = (): void => {
  const z = 3;
  const names = [`alpha ${z}`, "beta"];
  let last = "";
  let total = 0;
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = fresh(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("fresh", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = echo(names, scratch);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("echo", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = forwardFresh(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("forwardFresh", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = unpackFresh(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("unpackFresh", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = passFresh(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("passFresh", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = ping(names, 0, 2);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("ping", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = nested(names, 0, 2);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("nested", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = made(i);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("made", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = find([scratch], 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("passArray", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = new Book([scratch]).at(0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("passBook", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = complaint(names, i);
    if (r.isErr()) {
      last = r.error;
    }
  }
  show("complaint", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = put(names, i);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("put", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = i === 1 ? find(names, 0) : fresh(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("either fresh", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = i === 2 ? fresh(names, 0) : find(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("fresh either", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r: Result<string, i32> = i === 0 ? find(names, 0) : Ok(`built in pass ${i}`);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("or Ok fresh", last);
  console.log(total);
};
