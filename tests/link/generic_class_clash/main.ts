// WP57 S3d: two modules each keep a private `Holder<T>`, both instantiated at
// `i32`. An instantiation is named after its template's symbol, so these are
// `%struct.main$.Holder$i32` and `%struct.helper$.Holder$i32`.
//
// Under one name it was a miscompile a reader would never suspect: `make()`
// hands this module a `Holder<i32>` whose first field is `lead`, this module's
// own instantiation registered a one-field `%struct.Holder$i32`, and `.value`
// then read `lead`: 118 instead of 229. So the exit code is the test.
// `tests/link/package_generic_class_clash` is the same pair across two packages.
import { make } from "./helper";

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
