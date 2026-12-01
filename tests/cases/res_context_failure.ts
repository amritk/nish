// WP67: `r.context` on a `Failure` error stacks a new head over it.
enum LowCode { Busy = "BUSY" }
enum AppCode { Save = "SAVE" }

const write = (): Result<void, Failure<LowCode>> => Err(Failure.internal(LowCode.Busy, "file busy"));

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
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
