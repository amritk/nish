// An object literal under a nullable atomic array type: the `| null` does not hide
// the class, so the literal is still refused.
import { AtomicI32Array } from "nish/threads";
export const main = (): i32 => {
  const x: AtomicI32Array | null = { length: 1, values: [0] };
  return x === null ? 0 : x.load(0);
};
