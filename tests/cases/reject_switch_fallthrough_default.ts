// Running into a `default` is refused as running into a `case` is, and so is a
// `default` that runs into the clause after it (`reject_switch_fallthrough_from_default`).
const last = (n: number): number => {
  let out = 0;
  switch (n) {
    case 0:
      out = 5;
    default:
      out += 1;
  }
  return out;
};

export const test = (): number => last(0);
