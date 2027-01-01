// `orReturn` hands the error out of the function, and the error is the report
// the block built.
class Report {
  lines: string[];

  constructor() {
    this.lines = [];
  }
}

const check = (report: Report): Result<i32, Report> => {
  if (report.lines.length > 9) {
    return Err(report);
  }
  return Ok(1);
};

const run = (): Result<i32, Report> => {
  using a = arena();
  const report = new Report();
  const n = check(report).orReturn();
  return Ok(n);
};

export const main = (): i32 => {
  return run().isErr() ? 1 : 0;
};
