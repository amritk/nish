// WP28 C-lib, `date`: the global `Date` is `std/date.ts`'s UTC class. A time
// value reads back its UTC fields and its ISO string as Node's `Date` does,
// across a leap day, before the epoch and past year 9999; `Date.UTC` takes
// JavaScript's defaults and carries an out-of-range field into the next one;
// an invalid time reads `NaN` and writes `Invalid Date` where Node throws;
// `new Date()` reads the wall clock.
const fields = (d: Date): string =>
  `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()} ` +
  `${d.getUTCHours()}:${d.getUTCMinutes()}:${d.getUTCSeconds()}.${d.getUTCMilliseconds()} day ${d.getUTCDay()}`;

export const main = (): void => {
  const leap = new Date(1709210096789);
  console.log(leap.toISOString());
  console.log(fields(leap));
  const before = new Date(-1);
  console.log(before.toISOString());
  console.log(fields(before));
  console.log(new Date(Date.UTC(-1, 0, 1)).toISOString());
  console.log(new Date(Date.UTC(10000, 0, 1)).toISOString());
  console.log(Date.UTC(2024, 1, 29, 12, 34, 56, 789));
  console.log(Date.UTC(2024, 1));
  console.log(Date.UTC(2023, 12, 32, 25));
  const invalid = new Date(8.64e15 + 1);
  console.log(invalid.getTime());
  console.log(invalid.getUTCFullYear());
  console.log(invalid.toISOString());
  const moved = new Date(0);
  console.log(moved.setTime(86400000));
  console.log(moved.valueOf());
  console.log(moved.getUTCDay());
  const now = new Date();
  console.log(now.getTime() > 1700000000000);
};
