// WP67: `r.context(message)` with no code: the head's code is
// `FailureCode.Internal`, and a bare `Failure` is `Failure<FailureCode>`.
const read = (): Result<i32, string> => Err("disk");

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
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
