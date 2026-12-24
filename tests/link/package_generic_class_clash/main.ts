// WP57 S3d across two packages: this module and `pkg_a` each keep a private
// `Holder<T>` and each instantiate it at `i32`. A struct type is one name
// across the program, so every package counts and both are qualified.
//
// Under one name it was a miscompile rather than a link error: `make()` hands
// this module a pkg_a `Holder<i32>` whose first field is `lead`, this module's
// own instantiation replaced the layout it was registered under, and `.value`
// then read `lead`. So the exit code is the test.
import { make } from "./node_modules/pkg_a/index";

class Holder<T> {
  value: T;

  constructor(v: T) {
    this.value = v;
  }
}

export const main = (): i32 => {
  const own = new Holder<i32>(7);
  return make().value + own.value;
};
