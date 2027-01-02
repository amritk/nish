// `--deny-retention` accepts a function that a loop runs on every pass and that
// allocates on every call: it answers a number and stores nothing elsewhere, so
// its scope releases the memory when it returns. The flag still refuses a value
// the program drops: reject_deny_retention_drop.
const relabel = (n: i32): i32 => {
  let s = "none";
  if (n > 2) {
    s = `b${n}`;
  }
  return s.length;
};

export const main = (): void => {
  const names: string[] = [];
  for (let i = 0; i < 1000; i++) {
    names.push(`${relabel(i)}`);
  }
  console.log(names.length);
};
