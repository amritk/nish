// Under `date`, `new Date(year, month, day)` is refused: JavaScript reads the
// fields in the local time zone. `new Date(Date.UTC(year, month, day))` is the
// UTC form.
export const main = (): void => {
  const d = new Date(2024, 1, 29);
  console.log(d.getTime());
};
