// WP99 S8: nothing in C's declaration says which thread owns a variable, so a
// program with threads reads one and never writes it. The write is refused in
// whichever module makes it, though only the entry imports `nish/threads`.
import { Mutex } from "nish/threads";
import { setLevel } from "./c";

export const main = (): i32 => {
  const _m = new Mutex<i32>(1);
  setLevel(2);
  return 0;
};
