// A callee that answers `Ok` or `Err` of something its caller already had gives
// the caller nothing new: a pass may keep that payload and still release its own
// scratch text, so the golden `.arena` says `pass` for each `scratch`. The
// fact holds through a forward, an unpack and repack, `orReturn`, a recursion, a
// method, and an `Ok` or `Err` built in the pass itself.
// `mem_result_payload_old_kept` has the twins that do allocate.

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

const findIn = (names: string[], i: i32): Result<string, i32> => {
  if (i < 0 || i >= names.length) {
    return Err(1);
  }
  const name = names[i];
  return Ok(name);
};

const forward = (names: string[], i: i32): Result<string, i32> => find(names, i);

const unpack = (names: string[], i: i32): Result<string, i32> => {
  const r = find(names, i);
  return r.isOk() ? Ok(r.value) : Err(2);
};

const pass = (names: string[], i: i32): Result<string, i32> => {
  const name = find(names, i).orReturn();
  return Ok(name);
};

const again = (names: string[], i: i32, d: i32): Result<string, i32> =>
  d > 0 ? again(names, i, d - 1) : find(names, i);

const refusal = (names: string[], i: i32): Result<i32, string> =>
  i < 0 || names.length === 0 ? Ok(1) : Err(names[0]);

const show = (label: string, text: string): void => {
  churn();
  console.log(`${label} ${text}`);
};

export const main = (): void => {
  const z = 3;
  const names = [`alpha ${z}`, "beta"];
  const book = new Book(names);
  let last = "";
  let total = 0;
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = find(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("find", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = findIn(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("findIn", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = forward(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("forward", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = unpack(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("unpack", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = pass(names, 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("pass", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = again(names, 0, 2);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("again", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = book.at(0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("method", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = refusal(names, 0);
    if (r.isErr()) {
      last = r.error;
    }
  }
  show("refusal", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r = i === 1 ? find(names, 0) : book.at(1);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("either", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r: Result<string, i32> = i !== 1 ? find(names, 0) : Err(i);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("or Err", last);
  for (let i = 0; i < 3; i++) {
    const scratch = `the scratch text of pass ${i}`;
    total = scratch.length;
    const r: Result<string, i32> = i === 1 ? find(names, 0) : Ok(names[1]);
    if (r.isOk()) {
      last = r.value;
    }
  }
  show("or Ok", last);
  console.log(total);
};
