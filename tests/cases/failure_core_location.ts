// WP67: a head's `location` is the call site of the factory, `wrap` or
// `context` that built it, a constant `file:line:col`. The path is the
// module's from the root package's directory, so it names no machine.
enum AppCode { A = "A" }

const fail = (): Result<i32, string> => Err("x");

const same = (got: string, want: string): boolean => got === want;

export const main = (): i32 => {
  const f = Failure.internal(AppCode.A, "made");
  console.log(f.location);
  let good = same(f.location, "tests/cases/failure_core_location.ts:11:13");
  const w = f.wrap(AppCode.A, "wrapped");
  console.log(w.location);
  good = good && same(w.location, "tests/cases/failure_core_location.ts:14:13");
  const p = Failure.public(AppCode.A, "shown");
  console.log(p.location);
  good = good && same(p.location, "tests/cases/failure_core_location.ts:17:13");
  const m = Failure.from("cause", AppCode.A, "from");
  console.log(m.location);
  good = good && same(m.location, "tests/cases/failure_core_location.ts:20:13");
  const s = f.wrapPublic(AppCode.A, "public wrap");
  console.log(s.location);
  good = good && same(s.location, "tests/cases/failure_core_location.ts:23:13");
  const r = fail().context(AppCode.A, "context");
  if (r.ok) {
    return 1;
  }
  console.log(r.error.location);
  return good && same(r.error.location, "tests/cases/failure_core_location.ts:26:13") ? 0 : 1;
};
