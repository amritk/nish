// WP67: `r.context(message)` with no code: the head's code is
// `FailureCode.Internal`, and a bare `Failure` is `Failure<FailureCode>`.
const read = (): Result<i32, string> => Err("disk");

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

const load = (): Result<i32, Failure> => {
  const n = read().context("cannot load").orReturn();
  return Ok(n);
};

export const main = (): i32 => {
  const r = load();
  if (r.ok) {
    return 1;
  }
  const internal: boolean = r.error.code === FailureCode.Internal;
  console.log(`${String(r.error.code)} ${internal} ${chain(r.error)}`);
  return 0;
};
