// A string made in the pass and handed to a call whose payload is not a string
// cannot be that payload, so a pass that keeps the older object the call hands
// back still releases the string and the `Result`. `echo` answers a string and may
// answer the one it was handed, so its pass releases nothing. `tests/run.js`
// runs the program under the address sanitizer too.

class Name {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const pick = (old: Name, label: string): Result<Name, i32> => (label.length > 0 ? Ok(old) : Err(1));

const echo = (old: string, label: string): Result<string, i32> =>
  label.length > old.length ? Ok(label) : Err(1);

const keepsObject = (old: Name): string => {
  let keep = old;
  for (let i = 0; i < 3; i++) {
    const r = pick(old, `label ${i}`);
    if (r.isErr()) {
      return "";
    }
    keep = r.value;
  }
  return keep.s;
};

const keepsString = (old: string): string => {
  let keep = old;
  for (let i = 0; i < 3; i++) {
    const r = echo(old, `a label made in the pass ${i}`);
    if (r.isErr()) {
      return "";
    }
    keep = r.value;
  }
  return keep;
};

export const main = (): i32 => {
  const a = keepsObject(new Name("the older object"));
  const b = keepsString("the older string");
  console.log(`${churn()}`);
  console.log(a);
  console.log(b);
  return 0;
};
