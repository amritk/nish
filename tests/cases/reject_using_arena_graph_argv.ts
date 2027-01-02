// `process.argv` is an array older than the block, and the analysis does not
// follow a function that reads it, although this one stores only in the graph.
class Report {
  lines: string[] = [];

  add(line: string): void {
    this.lines.push(line);
  }

  program(): void {
    this.add(process.argv[0]);
  }
}

export const main = (): i32 => {
  {
    using a = arena();
    const report = new Report();
    report.program();
  }
  return 0;
};
