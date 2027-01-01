// The handlers of `mem_result_payload_release`, called inside an explicit
// `using a = arena()`. They keep nothing of the `Result` they are passed, so
// the block may release it and the program is accepted. A handler that does
// keep the payload is refused (`reject_using_arena_payload_callee`).

import { wrappingAdd } from "nish:unsafe";

class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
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

export const main = (): void => {
  const path = "build/mem_using_arena_payload.txt";
  const xs: i32[] = [9, 8, 7];
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  let total = 0;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    total = wrappingAdd(total, built(readFileSync(path)));
    total = wrappingAdd(total, gathered(readFileSync(path)));
    total = wrappingAdd(total, beside(readFileSync(path), xs));
    total = wrappingAdd(total, again(readFileSync(path)));
  }
  console.log(`${total}`);
};
