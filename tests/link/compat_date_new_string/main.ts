// Under `date`, `new Date("...")` is refused: it parses a string, and a
// string without an offset is read in the local time zone.
export const main = (): void => {
  const d = new Date("2024-02-29");
  console.log(d.getTime());
};
