// #2776 review: a `Result` whose value is a `u64` or an `f64` and whose error
// is an `i32` is all-scalar and wide, so between Nish functions it travels by
// value as `{ i1, i64, i64 }` (docs/wp17-result-abi.md). Each route a value
// can take is exercised: a direct call, a parameter, a function value and a
// method, and the f64 bits survive the round trip (a NaN stays a NaN, and -0
// keeps its sign, which `1 / x` shows).

const big = (n: u64): Result<u64, i32> => (n > toU64(1000) ? Ok(n * toU64(3)) : Err(toI32(n)));

const scale = (x: f64): Result<f64, i32> => (x === 99 ? Err(99) : Ok(x * 2));

const showU = (r: Result<u64, i32>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`);

const showF = (r: Result<f64, i32>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`);

const relayF = (r: Result<f64, i32>): Result<f64, i32> => r;

class Meter {
  base: u64;
  constructor(base: u64) {
    this.base = base;
  }
  read(n: u64): Result<u64, i32> {
    return n === toU64(0) ? Err(-1) : Ok(this.base + n);
  }
  half(r: Result<f64, i32>): Result<f64, i32> {
    return r.isOk() ? Ok(r.value / 2) : r;
  }
}

export const main = (): i32 => {
  const huge: u64 = (toU64(1) << toU64(62)) + toU64(7);
  const odd: u64 = (toU64(1) << toU64(53)) + toU64(1);
  const zero: f64 = 0;
  console.log(showU(big(huge)));
  console.log(showU(big(toU64(7))));
  const pick: (n: u64) => Result<u64, i32> = big;
  console.log(showU(pick(toU64(5000))));
  const fs: (x: f64) => Result<f64, i32> = scale;
  console.log(showF(fs(1.25)));
  console.log(showF(fs(99)));
  const m = new Meter(odd);
  console.log(showU(m.read(toU64(1))));
  console.log(showU(m.read(toU64(0))));
  console.log(showF(m.half(scale(3))));
  const nan = relayF(scale(zero / zero));
  console.log(`nan ${nan.isOk() && nan.value !== nan.value}`);
  const negz = relayF(m.half(Ok(-zero)));
  console.log(`negz ${negz.isOk() ? 1 / negz.value : zero}`);
  return 0;
};
