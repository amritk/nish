// WP67: a head's `location` is the call site of the factory, `wrap` or
// `context` that built it, a constant `file:line:col`. The path is the one a
// panic message names, so this prints it from the file's own name on.
enum AppCode { A = "A" }

const fail = (): Result<i32, string> => Err("x");

const site = (location: string): string => location.slice(location.indexOf("failure_core_location"));

export const main = (): i32 => {
  const f = Failure.internal(AppCode.A, "made");
  console.log(site(f.location));
  const w = f.wrap(AppCode.A, "wrapped");
  console.log(site(w.location));
  const r = fail().context(AppCode.A, "context");
  if (r.ok) {
    return 1;
  }
  console.log(site(r.error.location));
  return 0;
};
