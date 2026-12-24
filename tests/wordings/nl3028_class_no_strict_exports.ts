// NL3028 under `--no-strict-exports` (this case's `.args`): `Base` is private
// here and exported by `nl3_clash/lib.ts`. By default this one would be
// qualified by its module's path and the program would build (WP57 S3d); the
// flag keeps every class at its bare symbol.
import { anchor } from "./nl3_clash/lib";

class Base {
  y: f64 = 0;
}

export const main = (): i32 => anchor() + toI32(new Base().y);
