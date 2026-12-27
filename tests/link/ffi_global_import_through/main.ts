// WP99 S8: a module that imports a C variable does not pass it on. `d` binds
// its imports after `c` has bound `level`, so the name is there to be found.
import { now } from "./c";
import { again } from "./d";

export const main = (): i32 => now() - again();
