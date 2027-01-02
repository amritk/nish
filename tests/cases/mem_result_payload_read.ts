// The other side of `mem_result_payload_forms`: a function that is passed a
// `Result` and only reads its payload keeps none of it, so its caller still
// rewinds the arena over the file it read. `size` reads the length, `same`
// compares it, `total` reads the elements of an array payload, `deep` passes the
// `Result` to another function that only reads, and `half` gets the payload
// back and drops it. The golden `.ll` holds the `nish_arena_release` of each
// caller.

import { wrappingAdd } from "nish:unsafe";

const size = (r: Result<string, i32>): i32 => (r.isErr() ? 0 : r.value.length);

const sizeOf = (path: string): i32 => size(readFileSync(path));

const same = (r: Result<string, i32>, text: string): boolean => r.unwrapOr("") === text;

const sameAs = (path: string, text: string): boolean => same(readFileSync(path), text);

const total = (r: Result<string[], i32>): i32 => {
  let sum = 0;
  if (r.isErr()) {
    return sum;
  }
  for (const name of r.value) {
    sum = wrappingAdd(sum, name.length);
  }
  return sum;
};

const totalOf = (dir: string): i32 => total(readdirSync(dir));

const deep = (r: Result<string, i32>): i32 => size(r);

const deepOf = (path: string): i32 => deep(readFileSync(path));

const text = (r: Result<string, i32>): string => r.unwrapOr("");

const half = (path: string): i32 => text(readFileSync(path)).length;

export const main = (): void => {
  const dir = "build/mem_result_payload_read";
  const path = `${dir}/only_entry`;
  mkdirSync("build").isOk();
  mkdirSync(dir).isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  console.log(`${sizeOf(path)} ${sameAs(path, "the payload of the file")} ${totalOf(dir)}`);
  console.log(`${deepOf(path)} ${half(path)}`);
};
