// Fastest S3 (#3442): `isOk()` and `isErr()` hint Ok as the likely outcome.
// Each test is an `llvm.expect.i1` call: `isOk()` expects true, `isErr()`
// expects false. Without it SimplifyCFG folds the test's diamond into a
// select, and on a loop-carried value that select becomes a cmov chain
// (docs/perf-gaps.md, "result"). The hint only lays code out: the `Err` arm
// still runs when it is taken, as `main`'s second half shows.
const half = (n: u32): Result<u32, string> => {
  if (n % 2 !== 0) {
    return Err("odd");
  }
  return Ok(n / 2);
};

const sumHalves = (limit: u32): u32 => {
  let total: u32 = 0;
  for (let i: u32 = 0; i < limit; i++) {
    const r = half(i);
    if (r.isOk()) {
      total = total + r.value;
    }
  }
  return total;
};

const countOdd = (limit: u32): u32 => {
  let odd: u32 = 0;
  for (let i: u32 = 0; i < limit; i++) {
    if (half(i).isErr()) {
      odd = odd + 1;
    }
  }
  return odd;
};

export const main = (): i32 => {
  console.log(sumHalves(10));
  console.log(countOdd(10));
  return 0;
};
