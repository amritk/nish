// WP67 S2: `e.withTime()` is a new `Failure` stamped with `Date.now()`; the
// original keeps `timed` false. The clock is read, so the case prints only
// what holds at any time.
export const main = (): i32 => {
  const base = Failure.public("EOF", "short read");
  const stamped = base.withTime();
  console.log(`${base.timed} ${stamped.timed} ${stamped.code} ${stamped.message}`);
  return stamped.time > 1700000000000.0 && base.time === 0.0 ? 0 : 1;
};
