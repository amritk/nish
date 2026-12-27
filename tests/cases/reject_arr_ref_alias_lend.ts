// `lend` answers the array it is given.
import { lend } from "nish:async";
interface P {
  a: i32;
}

export const main = (): i32 => {
  const ps: P[] = [{ a: 1 }];
  const qs = lend(ps);
  const r = ps[0];
  qs.push({ a: 2 });
  return r.a;
};
