// nish/net/fetch in the default number mode. The checks are in
// `checks.ts`, so that `tests/link/net_http_fetch_f64` runs the same ones
// under `--number-mode f64`; the content codings are in `coding.ts`.
import { httpFetchChecks } from "./checks";
import { codingChecks, codingClient, codingMeasure } from "./coding";

export const main = (): i32 => {
  if (toI32(process.argv.length) > 2 && process.argv[1] === "coding-measure") {
    return codingMeasure(process.argv[2]);
  }
  if (toI32(process.argv.length) > 3 && process.argv[1] === "coding-client") {
    return codingClient(process.argv[2], process.argv[3]);
  }
  const failed: i32 = httpFetchChecks();
  // The client of `checks.ts` is this binary too, and ends here.
  if (toI32(process.argv.length) > 1) {
    return failed;
  }
  return failed + codingChecks();
};
