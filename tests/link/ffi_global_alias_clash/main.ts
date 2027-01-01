// WP99 S8: a private function is refused too where its own module reads the C
// variable, here under another name: one module has one symbol of a name.
import { limit as most } from "./c";

const limit = (): i32 => 3;

export const main = (): i32 => limit() + most;
