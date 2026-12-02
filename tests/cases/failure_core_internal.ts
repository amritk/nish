// WP67: `Failure.internal(code, message)` builds a head whose message stays
// inside the program: `public` is false and there is no cause.
enum AppCode { Load = "LOAD" }

export const main = (): i32 => {
  const f = Failure.internal(AppCode.Load, "cannot load");
  console.log(`${f.name} ${String(f.code)} ${f.public} ${f.message}`);
  console.log(f.cause === null ? "no cause" : "cause");
  console.log(`${f.context.length} ${f.timed}`);
  return 0;
};
