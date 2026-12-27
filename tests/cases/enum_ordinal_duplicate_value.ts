// The ordinal counts distinct values: `Warn` and `Alert` share 4, so they
// share the ordinal 1, `Fatal` after them is 2, and the count is 3.
enum Severity {
  Info = 2,
  Warn = 4,
  Alert = 4,
  Fatal = 9,
}

const ordinal = (severity: Severity): i32 => enumOrdinal(severity);

export const main = (): i32 => {
  const all: Severity[] = [Severity.Info, Severity.Warn, Severity.Alert, Severity.Fatal];
  for (const severity of all) {
    console.log(ordinal(severity));
  }
  console.log(enumCount(Severity.Info));
  return 0;
};
