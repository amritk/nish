// WP34 N3: strict mode has no `Date` object, so `new Date()` is refused by
// the rule; `--compat=date` (WP28 C-lib) takes it as `std/date.ts`'s UTC
// class, and `new Date()` reads the wall clock.
export const main = (): void => {
  const now = new Date();
  console.log(now.getTime() > 0);
  const d = new Date(1709210096789);
  console.log(d.getUTCFullYear());
  console.log(d.getUTCMonth());
  console.log(d.getUTCDate());
};
