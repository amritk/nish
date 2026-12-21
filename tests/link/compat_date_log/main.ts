// Under `date`, a `Date` is not printed whole: Node prints its ISO string, and
// a class is printed by its fields.
export const main = (): void => {
  const d = new Date(0);
  console.log(d);
};
