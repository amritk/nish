// `readFileSync` bumps its text out of the arena with the `Result` that
// holds it, so a function that returns the text read out of that `Result`
// (`r.value`, `r.unwrapOr(d)`, a `string | null` local set from `.value`)
// must not get an automatic arena scope (WP6) any more than one returning the
// whole `Result` (`mem_read_scope`): its `nish_arena_release` would rewind past
// the bytes the caller is about to read, and the next allocation would
// overwrite them. The same holds for a function of this program that answers
// the `Result` (`load`), and for text pushed into an array the function
// returns. Each function also allocates a label that does flow locally, and
// `main` churns the arena before printing what each one answered.
const load = (path: string): Result<string, i32> => readFileSync(path);

const viaLocal = (path: string): string => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  const text: string | null = read.isErr() ? null : read.value;
  return label.length > 0 && text !== null ? text : "";
};

const viaTernary = (path: string): string => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  return label.length === 0 || read.isErr() ? "" : read.value;
};

const viaUnwrap = (path: string): string => {
  const label = `read ${path}`;
  return label.length > 0 ? readFileSync(path).unwrapOr("") : "";
};

const viaCallee = (path: string): string => {
  const label = `read ${path}`;
  const read = load(path);
  return label.length === 0 || read.isErr() ? "" : read.value;
};

const viaArray = (path: string): string[] => {
  const label = `read ${path}`;
  const out: string[] = [];
  const read = readFileSync(path);
  if (label.length > 0 && read.isOk()) {
    out.push(read.value);
  }
  return out;
};

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

export const main = (): number => {
  const path = "build/test/mem_read_value_scope.txt";
  if (writeFileSync(path, "kept").isErr()) {
    return 1;
  }
  const a = viaLocal(path);
  churn();
  const b = viaTernary(path);
  churn();
  const c = viaUnwrap(path);
  churn();
  const d = viaCallee(path);
  churn();
  const e = viaArray(path);
  churn();
  console.log(a);
  console.log(b);
  console.log(c);
  console.log(d);
  for (const line of e) {
    console.log(line);
  }
  return 0;
};
