// WP67 S2: `e.withTime()` is a new `Failure` stamped with `Date.now()`; the
// original keeps `timed` false. Everything else is kept: the code, message,
// cause, public flag, context and the location that built the original. The
// clock is read, so the case prints only what holds at any time.
export const main = (): i32 => {
  const inner = Failure.internal("IO", "disk");
  const base = inner.wrapPublic("EOF", "short read").withContext("file", "a.txt");
  const stamped = base.withTime();
  console.log(`${base.timed} ${stamped.timed} ${stamped.code} ${stamped.message} ${stamped.public}`);
  for (const field of stamped.context) {
    console.log(`${field.key}=${field.value}`);
  }
  const cause = stamped.cause;
  const kept =
    cause !== null && cause === inner && stamped.location === base.location && stamped.context.length === 1;
  return kept && stamped.time > 1700000000000.0 && base.time === 0.0 ? 0 : 1;
};
