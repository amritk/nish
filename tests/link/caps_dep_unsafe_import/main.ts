// NL9032 is for the root package: this module, `last.ts` beside it and the
// dependency it grants `unsafe` all import `uncheckedGet`, and the dependency's
// import is the one that does not warn. `tests/suite/cases.js` pins that. It
// prints 4, 5 and 5.
import { uncheckedGet } from "nish:unsafe";
import { raw } from "pkg_raw";
import { last } from "./last.ts";

export const main = (): i32 => {
  const xs: i32[] = [4, 5];
  console.log(raw(xs, 0));
  console.log(uncheckedGet(xs, 1));
  console.log(last(xs));
  return 0;
};
