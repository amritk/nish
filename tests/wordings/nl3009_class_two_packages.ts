// NL3009: this module and the package `clash_class` each export a class
// `Shared`. A struct's symbol carries no package prefix, so an exported class
// name is program-wide.
import { shared } from "./nl3_clash/node_modules/clash_class/index";

export class Shared {
  x: i32 = 0;
}

export const main = (): i32 => new Shared().x + shared();
