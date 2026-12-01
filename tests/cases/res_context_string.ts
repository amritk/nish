// WP67: `r.context` on a string error keeps its text as a `new Error` link.
enum AppCode { Load = "LOAD" }

const read = (): Result<i32, string> => Err("disk");

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

const load = (): Result<i32, Failure<AppCode>> => {
  const n = read().context(AppCode.Load, "cannot load").orReturn();
  return Ok(n);
};

export const main = (): i32 => {
  const r = load();
  if (r.ok) {
    return 1;
  }
  console.log(chain(r.error));
  return 0;
};
