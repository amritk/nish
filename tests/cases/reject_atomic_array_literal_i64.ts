// The same refusal for `AtomicI64Array`, reached through a return type.
import { AtomicI64Array } from "nish/threads";
const make = (): AtomicI64Array => ({ length: 1, values: [] });
export const main = (): i32 => {
  const a = make();
  return toI32(a.load(0));
};
