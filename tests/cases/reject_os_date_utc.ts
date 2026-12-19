// WP34 N3: strict mode refuses `Date.UTC`, like every `Date` member but
// `now`; `--compat=date` (WP28 C-lib) binds it to `std/date.ts`'s `dateUTC`.
export const main = (): void => {
  console.log(Date.UTC(2026, 8, 29));
  console.log(Date.UTC(2024, 1));
};
