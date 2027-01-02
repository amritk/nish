// A constant table is the program's own data, and the analysis does not follow a
// function that reads one, although this one stores only in the graph.
const WIDTHS: readonly i32[] = [4, 8, 16];

class Report {
  lines: string[] = [];

  add(at: i32): void {
    this.lines.push(`${WIDTHS[at & 1]}`);
  }
}

export const main = (): i32 => {
  const n = toI32(process.argv.length);
  {
    using a = arena();
    const report = new Report();
    report.add(n);
  }
  return 0;
};
