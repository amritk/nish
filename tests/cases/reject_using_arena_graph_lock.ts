// The guard's disposal runs at the block's end, where the analysis does not
// follow it, so a second resource costs the block its graph.
import { Mutex } from "nish/threads";

class Count {
  n: i32 = 0;
}

class Report {
  lines: string[];

  constructor() {
    this.lines = [];
  }
}

export const main = (): i32 => {
  const count = new Mutex<Count>(new Count());
  {
    using a = arena();
    const report = new Report();
    using guard = count.lock();
    guard.value.n += report.lines.length;
  }
  return 0;
};
