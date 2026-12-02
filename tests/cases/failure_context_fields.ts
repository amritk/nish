// WP67 S2: `e.withContext(key, value)` is a new `Failure` with the pair
// appended. A key already there is kept beside the new pair, the original is
// unchanged, and `location` stays the call site that built the first one.
enum AppCode { NotFound = "NOT_FOUND" }

const fields = <C>(f: Failure<C>): string => {
  let text = "";
  for (const field of f.context) {
    text = `${text}${field.key}=${field.value};`;
  }
  return text;
};

export const main = (): i32 => {
  const base = Failure.internal(AppCode.NotFound, "user missing");
  const more = base.withContext("user", "43").withContext("table", "users").withContext("user", "44");
  console.log(`${base.context.length} ${fields(base)}`);
  console.log(`${more.context.length} ${fields(more)}`);
  console.log(`${String(more.code)} ${more.message} ${more.public}`);
  return more.location === base.location ? 0 : 1;
};
