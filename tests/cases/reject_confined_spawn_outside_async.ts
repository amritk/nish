// A task filed from a plain function would hold the payload after the function
// has returned a number.
import { sleep, spawn } from "nish:async";

const late = async (text: string): Promise<void> => {
  await sleep(3);
  console.log(text);
};

const step = (path: string): i32 => {
  const r = readFileSync(path);
  if (r.isErr()) {
    return 0;
  }
  spawn(late(r.value));
  return 1;
};

export const main = async (): Promise<i32> => {
  const n = step("package.json");
  await sleep(10);
  return n;
};
