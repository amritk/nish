// An element read out of an array payload is held like the payload itself. Each
// function gets a `Result` whose value (or error) is an array, and lets one
// element outlive the call: it returns it, keeps it in a local of an outer
// loop, or stores it into the caller's object. The arena must not be rewound
// over the element's text. `churn` overwrites what a wrong rewind would free,
// and `tests/run.js` runs the program under the address sanitizer too.

interface Kept {
  last: string;
}

class Named {
  name: string;
  constructor(name: string) {
    this.name = name;
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const ls = (dir: string): Result<string[], i32> => readdirSync(dir);

const failed = (dir: string): Result<i32, string[]> => {
  const r = readdirSync(dir);
  if (r.isOk()) {
    return Err(r.value);
  }
  return Ok(1);
};

const named = (n: i32): Result<Named[], i32> => {
  if (n < 0) {
    return Err(1);
  }
  const xs: Named[] = [];
  for (let i = 0; i < n; i++) {
    xs.push(new Named(`object ${i}`));
  }
  return Ok(xs);
};

const first = (dir: string): string => {
  const r = ls(dir);
  if (r.isOk()) {
    if (r.value.length > 0) {
      return r.value[0];
    }
  }
  return "";
};

const firstOf = (dir: string): string => {
  const r = ls(dir);
  if (r.isOk()) {
    for (const s of r.value) {
      return s;
    }
  }
  return "";
};

const sliced = (dir: string): string => {
  const r = ls(dir);
  if (r.isErr()) {
    return "";
  }
  const ys = r.value.slice(0, 1);
  return ys.length > 0 ? ys[0] : "";
};

const error = (dir: string): string => {
  const r = failed(dir);
  if (r.isErr()) {
    if (r.error.length > 0) {
      return r.error[0];
    }
  }
  return "";
};

const object = (n: i32): Named => {
  const r = named(n);
  if (r.isOk()) {
    if (r.value.length > 0) {
      return r.value[0];
    }
  }
  return new Named("");
};

const store = (k: Kept, dir: string): void => {
  const r = ls(dir);
  if (r.isOk()) {
    if (r.value.length > 0) {
      k.last = r.value[0];
    }
  }
};

const lastIndexed = (dir: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = ls(dir);
    if (r.isOk()) {
      if (r.value.length > 0) {
        last = r.value[0];
      }
    }
    churn();
  }
  return `${last}!`;
};

const lastWalked = (dir: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = ls(dir);
    if (r.isOk()) {
      for (const s of r.value) {
        last = s;
      }
    }
    churn();
  }
  return `${last}!`;
};

const lastSliced = (dir: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = ls(dir);
    if (r.isOk()) {
      const ys = r.value.slice(0, 1);
      if (ys.length > 0) {
        last = ys[0];
      }
    }
    churn();
  }
  return `${last}!`;
};

const lastChosen = (dir: string): string => {
  let last = "";
  const none: string[] = [];
  for (let i = 0; i < 3; i++) {
    const r = ls(dir);
    if (r.isOk()) {
      const xs = i < 9 ? r.value : none;
      if (xs.length > 0) {
        last = xs[0];
      }
    }
    churn();
  }
  return `${last}!`;
};

const lastError = (dir: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = failed(dir);
    if (r.isErr()) {
      if (r.error.length > 0) {
        last = r.error[0];
      }
    }
    churn();
  }
  return `${last}!`;
};

const show = (text: string): void => {
  churn();
  console.log(text);
};

export const main = (): void => {
  const dir = "build/mem_result_payload_elements";
  mkdirSync("build").isOk();
  mkdirSync(dir).isOk();
  console.log(`${writeFileSync(`${dir}/the_only_entry`, "x").isOk()}`);
  show(first(dir));
  show(firstOf(dir));
  show(sliced(dir));
  show(error(dir));
  const held = object(3);
  churn();
  console.log(held.name);
  const kept: Kept = { last: "" };
  store(kept, dir);
  churn();
  console.log(kept.last);
  show(lastIndexed(dir));
  show(lastWalked(dir));
  show(lastSliced(dir));
  show(lastChosen(dir));
  show(lastError(dir));
};
