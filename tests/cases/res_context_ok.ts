// WP67: `r.context` on the success arm hands the value through unchanged.
enum AppCode { Load = "LOAD" }

const read = (): Result<i32, string> => Ok(42);

export const main = (): i32 => {
  const r = read().context(AppCode.Load, "cannot load");
  if (!r.ok) {
    return 1;
  }
  console.log(r.value);
  return 0;
};
