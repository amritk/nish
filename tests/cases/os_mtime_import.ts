// WP34 N3: `statMtimeSync` is also an export of `nish:fs`, and an f64 in the
// default number mode, answering a `Result<f64, i32>` (#2981).
import { statMtimeSync as mtimeOf } from "nish:fs";

export const test = (): number => {
  const m = mtimeOf("tests/cases/os_mtime.missing");
  return m.isErr() && m.error === 2 ? 1 : 0;
};
