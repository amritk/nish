// WP99 S8: a C variable takes no type arguments, imported or not.
import { limit } from "./c";

export const pass = (x: limit<i32>): limit<i32> => x;

export const main = (): i32 => 0;
