// What a `Result` carries is as new as the `Result`: a loop that assigns the
// payload of this pass to a local declared outside it keeps that memory, so
// the pass may not rewind the arena. `held` reads `.value` itself, `bound`
// reads it through a second local, `found` returns from inside the loop, and
// `helped` gets the payload back from a function it passes the `Result` to.
// `sized` only reads each payload, so its pass still rewinds: the golden `.ll`
// holds its `nish_arena_release`.

import { wrappingAdd } from "nish:unsafe";

const payload = (r: Result<string, i32>): string => (r.isErr() ? "" : r.value);

const held = (path: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      last = r.value;
    }
  }
  return last;
};

const bound = (path: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    const same = r;
    if (same.isOk()) {
      last = same.value;
    }
  }
  return last;
};

const found = (path: string): string => {
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      return r.value;
    }
  }
  return "";
};

const helped = (path: string): string => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    last = payload(readFileSync(path));
  }
  return last;
};

const sized = (path: string): i32 => {
  let total = 0;
  for (let i = 0; i < 3; i++) {
    const r = readFileSync(path);
    if (r.isOk()) {
      total = wrappingAdd(total, r.value.length);
    }
  }
  return total;
};

// Reuse the arena above wherever the payload lives.
const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

export const main = (): void => {
  const path = "build/mem_result_payload_loop.txt";
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  const a = held(path);
  console.log(`${churn()} ${a}`);
  const b = bound(path);
  console.log(`${churn()} ${b}`);
  const c = found(path);
  console.log(`${churn()} ${c}`);
  const d = helped(path);
  console.log(`${churn()} ${d}`);
  console.log(`${sized(path)}`);
};
