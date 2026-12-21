// A dialect without `date` refuses `new Date(ms)`, and the refusal names the
// feature that admits it.
export const main = (): void => {
  const d = new Date(0);
  console.log(d.getTime());
};
