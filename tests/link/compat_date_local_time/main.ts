// Under `date`, a method JavaScript's `Date` reads in the local time zone is
// refused: `getHours` would print what `TZ` says, and Nish reads UTC only.
export const main = (): void => {
  const d = new Date(0);
  console.log(d.getHours());
};
