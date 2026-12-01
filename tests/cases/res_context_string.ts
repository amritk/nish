// WP67: `r.context` on a string error keeps its text as a `new Error` link.
enum AppCode { Load = "LOAD" }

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
