// WP67: every `Failure` field is readonly; a change is a new head.
enum AppCode { A = "A" }

export const main = (): i32 => {
  const f = Failure.internal(AppCode.A, "made");
  f.message = "changed";
  return 0;
};
