// WP67 S2: every `Failure<C>` holds one tag, `@.errname.std.Failure`, whatever
// its code type, so a user class named `Failure` could not collide with it.
enum DbCode {
  Gone = "GONE",
}

export const main = (): i32 => {
  const a = Failure.internal(DbCode.Gone, "table gone");
  const b = Failure.internal("BUSY", "locked");
  const ea: Error = a;
  const eb: Error = b;
  console.log(`${ea.name} ${String(a.code)}: ${ea.message}`);
  console.log(`${eb.name} ${b.code}: ${eb.message}`);
  return 0;
};
