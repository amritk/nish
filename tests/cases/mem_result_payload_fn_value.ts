// A call through a function value has no body the escape analysis can read, so
// what it answers may be kept anywhere. Each caller here allocates for itself
// and returns or stores what the call gave it, and must not rewind its arena.
// `churn` overwrites whatever a wrong rewind gave back.
interface Ops {
  read: (p: string) => Result<string, i32>;
  text: (p: string) => string;
}

class Box {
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

const readIt = (p: string): Result<string, i32> => readFileSync(p);
const textOf = (p: string): string => `text made of ${p}`;

const paramResult = (p: string, f: (p: string) => Result<string, i32>): string => {
  const key = `${p}!`;
  const t = f(p).unwrapOr("");
  return key.length === 0 ? "" : t;
};

const paramText = (p: string, f: (p: string) => string): string => {
  const key = `${p}!`;
  const t = f(p);
  return key.length === 0 ? "" : t;
};

const fieldResult = (p: string, o: Ops): string => {
  const key = `${p}!`;
  const t = o.read(p).unwrapOr("");
  return key.length === 0 ? "" : t;
};

const fieldText = (p: string, o: Ops): string => {
  const key = `${p}!`;
  const t = o.text(p);
  return key.length === 0 ? "" : t;
};

const storeResult = (b: Box, p: string, o: Ops): i32 => {
  const key = `${p}!`;
  b.s = o.read(p).unwrapOr("");
  return key.length;
};

const storeText = (b: Box, p: string, o: Ops): i32 => {
  const key = `${p}!`;
  b.s = o.text(p);
  return key.length;
};

export const main = (): void => {
  const p = "build/mem_result_payload_fn_value.txt";
  mkdirSync("build").isOk();
  console.log(writeFileSync(p, "the payload of the file").isOk());
  const ops: Ops = { read: readIt, text: textOf };
  const box = new Box("");
  const a = paramResult(p, readIt);
  churn();
  console.log(`param result ${a}`);
  const b = paramText(p, textOf);
  churn();
  console.log(`param text ${b}`);
  const c = fieldResult(p, ops);
  churn();
  console.log(`field result ${c}`);
  const d = fieldText(p, ops);
  churn();
  console.log(`field text ${d}`);
  storeResult(box, p, ops);
  churn();
  console.log(`store result ${box.s}`);
  storeText(box, p, ops);
  churn();
  console.log(`store text ${box.s}`);
};
