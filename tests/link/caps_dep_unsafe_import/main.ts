// NL9032 is for the root package: this module and the dependency it grants
// `unsafe` both import `uncheckedGet`, and only this import warns.
// `tests/suite/cases.js` pins that. It prints 4 and 5.
import { uncheckedGet } from "nish:unsafe";
import { raw } from "pkg_raw";

export const main = (): i32 => {
  const xs: i32[] = [4, 5];
  console.log(raw(xs, 0));
  console.log(uncheckedGet(xs, 1));
  return 0;
};
