// An object literal pushed into an array of nullable atomic arrays: the element
// type, not a declared binding, gives the literal its class.
import { AtomicI64Array } from "nish/threads";
export const main = (): i32 => {
  const xs: (AtomicI64Array | null)[] = [];
  xs.push({ length: 1, values: [0] });
  return xs.length;
};
