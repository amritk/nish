// Under `date`, a `Date` in a template literal is refused: Node writes its
// local-time `toString()` there.
export const main = (): void => {
  const d = new Date(0);
  console.log(`${d}`);
};
