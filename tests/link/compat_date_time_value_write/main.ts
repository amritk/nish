// Under `date`, the class's time value is not written by name either: Node's
// `Date` changes its time through `setTime`, which clips it.
export const main = (): void => {
  const d = new Date(0);
  d.timeValue = 1e300;
  console.log(d.getTime());
};
