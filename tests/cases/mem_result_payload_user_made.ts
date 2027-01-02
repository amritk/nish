// Payloads only a program's own function can put in a `Result`: a string or an
// array as the error, which `orReturn()` hands on, and a `Result` inside a
// `Result`. Each ends up in a longer-lived object. The wrapper stores memory, so
// its caller releases nothing. `churn` overwrites what a wrong rewind would
// free, and `tests/run.js` runs the program under the address sanitizer too.

class Kept {
  last: string = "";
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const asError = (text: string): Result<i32, string> => (text.length > 0 ? Err(text) : Ok(0));

const swapped = (r: Result<string, i32>): Result<i32, string> => (r.isOk() ? Err(r.value) : Ok(0));

const passError = (r: Result<i32, string>): Result<i32, string> => {
  const n = r.orReturn();
  return Ok(n + 1);
};

const wrapped = (r: Result<string[], i32>): Result<Result<string[], i32>, i32> =>
  r.isOk() ? Ok(r) : Err(1);

const keepFirst = (r: Result<Result<string[], i32>, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const inner = r.value;
  if (inner.isErr()) {
    return 0;
  }
  k.last = inner.value[0];
  return 1;
};

const first = (r: Result<Result<string[], i32>, i32>): string => {
  if (r.isErr()) {
    return "";
  }
  const inner = r.value;
  return inner.isErr() ? "" : inner.value[0];
};

const viaError = (path: string, k: Kept): i32 => {
  const read = readFileSync(path);
  if (read.isErr()) {
    return 0;
  }
  const r = passError(asError(read.value));
  if (r.isErr()) {
    k.last = r.error;
  }
  return 1;
};

const viaSwapped = (path: string, k: Kept): i32 => {
  const r = passError(swapped(readFileSync(path)));
  if (r.isErr()) {
    k.last = r.error;
  }
  return 1;
};

const viaNested = (dir: string, k: Kept): i32 => keepFirst(wrapped(readdirSync(dir)), k);

const viaNestedAnswer = (dir: string, k: Kept): i32 => {
  k.last = first(wrapped(readdirSync(dir)));
  return 1;
};

export const main = (): i32 => {
  const dir = "build/mem_result_payload_user_made";
  const path = `${dir}/a_long_file_name_to_read.txt`;
  mkdirSync("build").isOk();
  mkdirSync(dir).isOk();
  writeFileSync(path, "the payload of the file").isOk();
  const a = new Kept();
  const b = new Kept();
  const c = new Kept();
  const d = new Kept();
  const done = viaError(path, a) + viaSwapped(path, b) + viaNested(dir, c) + viaNestedAnswer(dir, d);
  console.log(`${churn()} ${done}`);
  console.log(a.last);
  console.log(b.last);
  console.log(c.last);
  console.log(d.last);
  return 0;
};
