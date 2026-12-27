// An exported function seen only by Nish callers (`CallAbi.Module`: every export
// of a plain native build, every `std/` export and method) takes and returns a
// word-sized `Result` as its arms, `{ i1, i32, i32 }`, as a private one does:
// `probe`'s two `return`s are one `insertvalue` each, with no `shl`, `or` or
// `zext` to pack a word, and `main` reads the tag and the live slot with
// `extractvalue` rather than `trunc` and `lshr`. Only a build that describes
// its exports to a host (`--emit-header`, `--emit-napi`, a wasm module) keeps
// the packed `i64`; `res_export` is compiled that way in the WP17 interop
// block, which checks the sidecar's IR still packs. Each route a value takes
// is exercised: a direct call, a parameter, a function value handed on, a
// private caller that relays the value, and a method. The `false` arm and a
// negative error survive the round trip.

export const probe = (n: i32): Result<boolean, i32> => {
  if (n < 0) {
    return Err(n);
  }
  return Ok(n % 2 === 0);
};

export const show = (r: Result<boolean, i32>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`);

const shifted = (n: i32): Result<boolean, i32> => probe(n - 5);

const apply = (f: (n: i32) => Result<boolean, i32>, n: i32): Result<boolean, i32> => f(n + 1);

export class Gate {
  limit: i32;
  constructor(limit: i32) {
    this.limit = limit;
  }
  admit(n: i32): Result<boolean, i32> {
    return n > this.limit ? Err(n - this.limit) : Ok(n === this.limit);
  }
}

export const main = (): i32 => {
  console.log(show(probe(4)));
  console.log(show(probe(3)));
  console.log(show(probe(-7)));
  const pick: (n: i32) => Result<boolean, i32> = probe;
  console.log(show(pick(10)));
  console.log(show(apply(pick, 12)));
  console.log(show(shifted(2)));
  const gate = new Gate(3);
  console.log(show(gate.admit(3)));
  console.log(show(gate.admit(1)));
  console.log(show(gate.admit(9)));
  return 0;
};
