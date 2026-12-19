// Under `date`, the class's time value is not read by name: Node's `Date` has no
// `timeValue` property, so reading it would print what Node does not.
export const main = (): void => {
  const d = new Date(0);
  console.log(d.timeValue);
};
