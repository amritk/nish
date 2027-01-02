// The task is handed a member of the block's graph and filed on a scope older
// than the block, so it would read the member after the release. The graph is
// never asked: a `spawn` the first walk refuses stays refused.
import { scope } from "nish/threads";

class Report {
  lines: string[] = [];
}

const size = (report: Report): i32 => toI32(report.lines.length);

export const main = (): i32 => {
  const out: i32[] = [0];
  using s = scope();
  {
    using a = arena();
    s.spawn(size, new Report(), out, 0);
  }
  return out[0];
};
