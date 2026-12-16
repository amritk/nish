// WP93 S1: an imported generic alias whose body spells `number` is counted
// where it is used, so a `declare class` field typed `Fn<i32>` is refused as
// one whose width `--number-mode` chooses, as a plain imported alias is.
import { Fn } from "./fn"

declare class S {
  f: Fn<i32>
}

export const main = (): i32 => 0
