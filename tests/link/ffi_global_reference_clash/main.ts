// WP99 S8: a private function another module calls through a stored function
// value has a symbol the link can see, so it meets the C variable of its name.
import { level, Rule, use } from "./c";

const limit = (by: i32): i32 => by * 2;

export const main = (): i32 => {
  const rule = new Rule();
  rule.run = limit;
  return use(rule, 3) + level();
};
