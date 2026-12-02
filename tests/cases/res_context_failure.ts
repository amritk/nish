// WP67: `r.context` on a `Failure` error stacks a new head over it.
enum LowCode { Busy = "BUSY" }
enum AppCode { Save = "SAVE" }

const write = (): Result<void, Failure<LowCode>> => Err(Failure.internal(LowCode.Busy, "file busy"));

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

const save = (): Result<void, Failure<AppCode>> => {
  write().context(AppCode.Save, "cannot save").orReturn();
  return Ok();
};

export const main = (): i32 => {
  const r = save();
  if (r.ok) {
    return 1;
  }
  console.log(`${String(r.error.code)} ${chain(r.error)}`);
  return 0;
};
